import { AxiosHttpClient } from "../AxiosHttpClient";
import { CognitoAuthorizerMiddleware } from "../CognitoAuthorizerMiddleware";

describe("AxiosHttpClient & Resiliencia", () => {
  let mockGetTokensUseCase: any;
  let mockRefreshTokenUseCase: any;
  let mockSignOutUseCase: any;
  let httpClient: AxiosHttpClient;

  beforeEach(() => {
    jest.clearAllMocks();

    mockGetTokensUseCase = {
      execute: jest.fn().mockResolvedValue({
        accessToken: "valid-access-token-123",
        idToken: "valid-id-token-456",
      }),
    };

    mockRefreshTokenUseCase = {
      execute: jest.fn().mockResolvedValue({
        accessToken: "refreshed-access-token-789",
      }),
    };

    mockSignOutUseCase = {
      execute: jest.fn().mockResolvedValue(undefined),
    };

    httpClient = new AxiosHttpClient({
      getTokensUseCase: mockGetTokensUseCase,
      refreshTokenUseCase: mockRefreshTokenUseCase,
      signOutUseCase: mockSignOutUseCase,
    });
  });

  it("should successfully handle /tasks endpoint when valid token with scopes is provided", async () => {
    jest.spyOn(CognitoAuthorizerMiddleware, "handleTasksEndpoint").mockReturnValueOnce({
      status: 200,
      data: [
        {
          id: "1",
          title: "Task 1",
          completed: false,
          createdAt: new Date().toISOString(),
        },
      ],
    });

    const response = await httpClient.get("/tasks");
    expect(response.status).toBe(200);
    expect(response.data).toHaveLength(1);
    expect(mockGetTokensUseCase.execute).toHaveBeenCalled();
  });

  it("should throw Forbidden 403 when CognitoAuthorizerMiddleware denies request", async () => {
    jest.spyOn(CognitoAuthorizerMiddleware, "handleTasksEndpoint").mockReturnValueOnce({
      status: 403,
      data: null,
      message: "Forbidden",
    });

    await expect(httpClient.get("/tasks")).rejects.toMatchObject({
      statusCode: 403,
      error: "Forbidden",
    });
  });

  it("should execute exponential backoff retries when 5xx server error occurs", async () => {
    let callCount = 0;
    jest
      .spyOn(CognitoAuthorizerMiddleware, "handleTasksEndpoint")
      .mockImplementation(() => {
        callCount++;
        if (callCount < 3) {
          throw { statusCode: 502, message: "Bad Gateway" };
        }
        return {
          status: 200,
          data: [
            {
              id: "2",
              title: "Task 2",
              completed: true,
              createdAt: new Date().toISOString(),
            },
          ],
        };
      });

    const response = await httpClient.get("/tasks");
    expect(response.status).toBe(200);
    expect(callCount).toBe(3);
  });
});
