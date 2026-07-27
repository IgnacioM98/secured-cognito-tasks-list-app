import { CognitoAuthorizerMiddleware } from "../CognitoAuthorizerMiddleware";

function createMockJwt(payloadObj: object): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString(
    "base64",
  );
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString("base64");
  return `${header}.${payload}.signature`;
}

describe("CognitoAuthorizerMiddleware", () => {
  it("should return 401 Unauthorized when Authorization header is missing", () => {
    const response = CognitoAuthorizerMiddleware.handleTasksEndpoint(undefined);
    expect(response.status).toBe(401);
    expect(response.data).toBeNull();
  });

  it("should return 401 Unauthorized when Bearer token format is invalid", () => {
    const response = CognitoAuthorizerMiddleware.handleTasksEndpoint("Basic token123");
    expect(response.status).toBe(401);
    expect(response.data).toBeNull();
  });

  it("should return 200 OK with data when valid Bearer token with required scope is provided", () => {
    const validToken = createMockJwt({
      exp: Math.floor(Date.now() / 1000) + 3600,
      scope: "tasks/read aws.cognito.signin.user.admin",
    });

    const response = CognitoAuthorizerMiddleware.handleTasksEndpoint(
      `Bearer ${validToken}`,
    );
    expect(response.status).toBe(200);
    expect(Array.isArray(response.data)).toBe(true);
    expect(response.data.length).toBeGreaterThan(0);
  });
});
