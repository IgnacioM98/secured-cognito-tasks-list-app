import { parseJwtPayload, isJwtExpired, verifyJwtScope } from "../jwtDecoder";

// Helper function to build a mock JWT token with base64 encoded payload
function createMockJwt(payloadObj: object): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString(
    "base64",
  );
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString("base64");
  const signature = "mock_signature";
  return `${header}.${payload}.${signature}`;
}

describe("jwtDecoder", () => {
  describe("parseJwtPayload", () => {
    it("should correctly parse valid JWT tokens", () => {
      const token = createMockJwt({
        sub: "user-123",
        email: "test@example.com",
        scope: "tasks/read tasks/write",
      });

      const payload = parseJwtPayload(token);
      expect(payload).not.toBeNull();
      expect(payload?.sub).toBe("user-123");
      expect(payload?.email).toBe("test@example.com");
      expect(payload?.scope).toBe("tasks/read tasks/write");
    });

    it("should return null for malformed tokens", () => {
      expect(parseJwtPayload("invalid.token")).toBeNull();
      expect(parseJwtPayload("")).toBeNull();
    });
  });

  describe("isJwtExpired", () => {
    it("should return true for expired tokens", () => {
      const pastTime = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
      const expiredToken = createMockJwt({ exp: pastTime });
      expect(isJwtExpired(expiredToken)).toBe(true);
    });

    it("should return false for valid active tokens", () => {
      const futureTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour in future
      const activeToken = createMockJwt({ exp: futureTime });
      expect(isJwtExpired(activeToken)).toBe(false);
    });
  });

  describe("verifyJwtScope (AuthZ Verification)", () => {
    it("should return 401 when token is missing or empty", () => {
      const result = verifyJwtScope("", ["tasks/read"]);
      expect(result.authorized).toBe(false);
      expect(result.statusCode).toBe(401);
    });

    it("should return 401 when token is expired", () => {
      const pastTime = Math.floor(Date.now() / 1000) - 100;
      const expiredToken = createMockJwt({ exp: pastTime });
      const result = verifyJwtScope(expiredToken, ["tasks/read"]);
      expect(result.authorized).toBe(false);
      expect(result.statusCode).toBe(401);
    });

    it("should authorize requests with valid scopes", () => {
      const futureTime = Math.floor(Date.now() / 1000) + 3600;
      const validToken = createMockJwt({
        exp: futureTime,
        scope: "tasks/read aws.cognito.signin.user.admin",
      });

      const result = verifyJwtScope(validToken, ["tasks/read"]);
      expect(result.authorized).toBe(true);
      expect(result.statusCode).toBe(200);
    });

    it("should return 403 Forbidden when scope is missing", () => {
      const futureTime = Math.floor(Date.now() / 1000) + 3600;
      const tokenWithoutRequiredScope = createMockJwt({
        exp: futureTime,
        scope: "other/scope",
      });

      const result = verifyJwtScope(tokenWithoutRequiredScope, [
        "custom/restricted-scope",
      ]);
      expect(result.authorized).toBe(false);
      expect(result.statusCode).toBe(403);
    });
  });
});
