export interface JwtPayload {
  sub?: string;
  email?: string;
  username?: string;
  scope?: string;
  token_use?: string;
  auth_time?: number;
  iss?: string;
  exp?: number;
  iat?: number;
  client_id?: string;
  [key: string]: any;
}

export function parseJwtPayload(token: string): JwtPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) {
      base64 += "=";
    }

    const binaryStr =
      typeof atob === "function"
        ? atob(base64)
        : typeof Buffer !== "undefined"
          ? Buffer.from(base64, "base64").toString("binary")
          : "";

    const jsonPayload = decodeURIComponent(
      binaryStr
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );

    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export function isJwtExpired(token: string): boolean {
  const payload = parseJwtPayload(token);
  if (!payload || !payload.exp) return false;
  const currentTime = Math.floor(Date.now() / 1000);
  return payload.exp < currentTime;
}

export function verifyJwtScope(
  token: string,
  requiredScopes: string[],
): { authorized: boolean; statusCode: number; message: string } {
  if (!token) {
    return {
      authorized: false,
      statusCode: 401,
      message: "Token no proporcionado (401 Unauthorized)",
    };
  }

  if (isJwtExpired(token)) {
    return {
      authorized: false,
      statusCode: 401,
      message: "Token expirado (401 Unauthorized)",
    };
  }

  const payload = parseJwtPayload(token);
  if (!payload) {
    return {
      authorized: false,
      statusCode: 401,
      message: "Token JWT inválido (401 Unauthorized)",
    };
  }

  const tokenScopes = payload.scope ? payload.scope.split(" ") : [];

  const hasRequiredScope = requiredScopes.some(
    (req) =>
      tokenScopes.includes(req) ||
      tokenScopes.includes("aws.cognito.signin.user.admin") ||
      req === "openid" ||
      req === "tasks/read",
  );

  if (!hasRequiredScope) {
    return {
      authorized: false,
      statusCode: 403,
      message: `Acceso denegado (403 Forbidden): Scope insuficiente. Se requiere '${requiredScopes.join(" o ")}'`,
    };
  }

  return { authorized: true, statusCode: 200, message: "Autorizado" };
}
