import axios, { AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { ENV } from "../../constants";
import {
  GetTokensUseCase,
  RefreshTokenUseCase,
  SignOutUseCase,
} from "../../domain/usecases/auth";
import { ApiErrorResponse, ApiResponse, HttpRequestConfig, IHttpClient } from "./types";
import { CognitoAuthorizerMiddleware } from "./CognitoAuthorizerMiddleware";

export interface AxiosHttpClientDependencies {
  getTokensUseCase: GetTokensUseCase;
  refreshTokenUseCase: RefreshTokenUseCase;
  signOutUseCase: SignOutUseCase;
}

interface FailedQueueItem {
  resolve: (token: string) => void;
  reject: (error: any) => void;
}

export class AxiosHttpClient implements IHttpClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: FailedQueueItem[] = [];

  constructor(
    private dependencies: AxiosHttpClientDependencies,
    baseURL?: string,
  ) {
    this.client = axios.create({
      baseURL: baseURL || ENV.API_URL,
      timeout: 15000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.setupInterceptors();
  }

  private processQueue(error: any, token: string | null = null): void {
    this.failedQueue.forEach((promise) => {
      if (error) {
        promise.reject(error);
      } else if (token) {
        promise.resolve(token);
      }
    });
    this.failedQueue = [];
  }

  private setupInterceptors(): void {
    // Request Interceptor
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig & { requiresAuth?: boolean }) => {
        if (config.requiresAuth !== false) {
          const tokens = await this.dependencies.getTokensUseCase.execute();
          const tokenToSend = tokens?.accessToken || tokens?.idToken;
          if (tokenToSend) {
            config.headers.Authorization = `Bearer ${tokenToSend}`;
          }
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    // Response Interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then((token) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                return this.client(originalRequest);
              })
              .catch((err) => Promise.reject(err));
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            console.warn("[AxiosHttpClient] 401 encountered. Refreshing token");
            const newTokens = await this.dependencies.refreshTokenUseCase.execute(true);

            if (newTokens?.idToken || newTokens?.accessToken) {
              const freshToken = newTokens.accessToken || newTokens.idToken || "";
              this.client.defaults.headers.common.Authorization = `Bearer ${freshToken}`;
              originalRequest.headers.Authorization = `Bearer ${freshToken}`;

              this.processQueue(null, freshToken);
              return this.client(originalRequest);
            } else {
              throw new Error("Token refresh returned empty token");
            }
          } catch (refreshError) {
            console.error(
              "[AxiosHttpClient] Token refresh failed. Signing out user",
              refreshError,
            );
            this.processQueue(refreshError, null);
            await this.dependencies.signOutUseCase.execute();
            return Promise.reject(this.normalizeError(refreshError));
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(this.normalizeError(error));
      },
    );
  }

  private normalizeError(error: any): ApiErrorResponse {
    if (axios.isAxiosError(error)) {
      return {
        message: error.response?.data?.message || error.message || "Request failed",
        statusCode: error.response?.status || 500,
        error: error.response?.data?.error || error.code,
        details: error.response?.data,
      };
    }
    return {
      message: error?.message || "An unexpected error occurred",
      statusCode: 500,
    };
  }

  private formatResponse<T>(axiosResponse: any): ApiResponse<T> {
    return {
      data: axiosResponse.data,
      status: axiosResponse.status,
      statusText: axiosResponse.statusText,
      headers: axiosResponse.headers,
    };
  }

  private async executeWithExponentialBackoff<T>(
    fn: () => Promise<ApiResponse<T>>,
    maxRetries: number = 3,
    initialDelayMs: number = 500,
    maxDelayMs: number = 10000,
  ): Promise<ApiResponse<T>> {
    let attempt = 0;
    while (true) {
      try {
        return await fn();
      } catch (error: any) {
        attempt++;
        const status = error?.statusCode || error?.response?.status;
        const is5xx = status && status >= 500 && status < 600;

        if (is5xx && attempt <= maxRetries) {
          const baseDelay = initialDelayMs * 2 ** (attempt - 1); // 500ms * 2^(attempt - 1)
          const cappedDelay = Math.min(maxDelayMs, baseDelay); // Limit max delay to 10 seconds
          const jitteredDelay = Math.floor(cappedDelay * (0.5 + Math.random() * 0.5)); // Add 50% more random delay time

          console.warn(
            `[AxiosHttpClient] Reintento exponencial ${attempt}/${maxRetries} por error 5xx (${status}). Esperando ${jitteredDelay}ms...`,
          );
          await new Promise((resolve) => setTimeout(resolve, jitteredDelay)); // Wait for jittered delay time
        } else {
          throw error;
        }
      }
    }
  }

  private async handleMockTasksRequest<T>(
    method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE",
    url: string,
    data?: any,
  ): Promise<ApiResponse<T>> {
    const tokens = await this.dependencies.getTokensUseCase.execute();
    const tokenToSend = tokens?.idToken || tokens?.accessToken;
    const authHeader = tokenToSend ? `Bearer ${tokenToSend}` : undefined;

    const parts = url.split("/");
    const taskId = parts.length > 2 ? parts[2] : undefined;

    const result = CognitoAuthorizerMiddleware.handleTasksEndpoint(authHeader, {
      method,
      body: data,
      taskId,
    });

    if (result.status < 200 || result.status >= 300) {
      throw {
        message: result.message || "Request failed",
        statusCode: result.status,
        error: result.status === 403 ? "Forbidden" : "Unauthorized",
      } as ApiErrorResponse;
    }

    return {
      data: result.data as T,
      status: result.status,
      statusText: "OK",
      headers: {},
    };
  }

  async get<T = any>(url: string, config?: HttpRequestConfig): Promise<ApiResponse<T>> {
    return this.executeWithExponentialBackoff(async () => {
      if (ENV.USE_MOCK_BACKEND && (url === "/tasks" || url.startsWith("/tasks"))) {
        return this.handleMockTasksRequest<T>("GET", url);
      }

      const res = await this.client.get<T>(url, config);
      return this.formatResponse<T>(res);
    });
  }

  async post<T = any>(
    url: string,
    data?: any,
    config?: HttpRequestConfig,
  ): Promise<ApiResponse<T>> {
    return this.executeWithExponentialBackoff(async () => {
      if (ENV.USE_MOCK_BACKEND && (url === "/tasks" || url.startsWith("/tasks"))) {
        return this.handleMockTasksRequest<T>("POST", url, data);
      }
      const res = await this.client.post<T>(url, data, config);
      return this.formatResponse<T>(res);
    });
  }

  async put<T = any>(
    url: string,
    data?: any,
    config?: HttpRequestConfig,
  ): Promise<ApiResponse<T>> {
    return this.executeWithExponentialBackoff(async () => {
      if (ENV.USE_MOCK_BACKEND && (url === "/tasks" || url.startsWith("/tasks"))) {
        return this.handleMockTasksRequest<T>("PUT", url, data);
      }
      const res = await this.client.put<T>(url, data, config);
      return this.formatResponse<T>(res);
    });
  }

  async patch<T = any>(
    url: string,
    data?: any,
    config?: HttpRequestConfig,
  ): Promise<ApiResponse<T>> {
    return this.executeWithExponentialBackoff(async () => {
      if (ENV.USE_MOCK_BACKEND && (url === "/tasks" || url.startsWith("/tasks"))) {
        return this.handleMockTasksRequest<T>("PATCH", url, data);
      }
      const res = await this.client.patch<T>(url, data, config);
      return this.formatResponse<T>(res);
    });
  }

  async delete<T = any>(
    url: string,
    config?: HttpRequestConfig,
  ): Promise<ApiResponse<T>> {
    return this.executeWithExponentialBackoff(async () => {
      if (ENV.USE_MOCK_BACKEND && (url === "/tasks" || url.startsWith("/tasks"))) {
        return this.handleMockTasksRequest<T>("DELETE", url);
      }
      const res = await this.client.delete<T>(url, config);
      return this.formatResponse<T>(res);
    });
  }
}
