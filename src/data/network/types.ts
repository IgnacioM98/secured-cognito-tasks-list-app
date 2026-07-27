import { AxiosRequestConfig } from "axios";

export interface HttpRequestConfig extends AxiosRequestConfig {
  requiresAuth?: boolean;
}

export interface ApiResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: Record<string, any>;
}

export interface ApiErrorResponse {
  message: string;
  statusCode: number;
  error?: string;
  details?: any;
}

export interface IHttpClient {
  get<T = any>(url: string, config?: HttpRequestConfig): Promise<ApiResponse<T>>;
  post<T = any>(
    url: string,
    data?: any,
    config?: HttpRequestConfig,
  ): Promise<ApiResponse<T>>;
  put<T = any>(
    url: string,
    data?: any,
    config?: HttpRequestConfig,
  ): Promise<ApiResponse<T>>;
  patch<T = any>(
    url: string,
    data?: any,
    config?: HttpRequestConfig,
  ): Promise<ApiResponse<T>>;
  delete<T = any>(url: string, config?: HttpRequestConfig): Promise<ApiResponse<T>>;
}
