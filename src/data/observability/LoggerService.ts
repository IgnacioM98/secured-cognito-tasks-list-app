export type LogLevel = "INFO" | "WARN" | "ERROR" | "METRIC";

export interface LogPayload {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, any>;
  error?: any;
}

export class LoggerService {
  private static formatTimestamp(): string {
    return new Date().toISOString();
  }

  private static emit(payload: LogPayload) {
    const formatted = `[${payload.timestamp}] [${payload.level}] ${payload.message}`;

    switch (payload.level) {
      case "ERROR":
        console.error(formatted, payload.context || "", payload.error || "");
        break;
      case "WARN":
        console.warn(formatted, payload.context || "");
        break;
      case "METRIC":
        console.info(`📊 ${formatted}`, payload.context || "");
        break;
      case "INFO":
      default:
        console.log(formatted, payload.context || "");
        break;
    }
  }

  static info(message: string, context?: Record<string, any>) {
    this.emit({
      timestamp: this.formatTimestamp(),
      level: "INFO",
      message,
      context,
    });
  }

  static warn(message: string, context?: Record<string, any>) {
    this.emit({
      timestamp: this.formatTimestamp(),
      level: "WARN",
      message,
      context,
    });
  }

  static error(message: string, error?: any, context?: Record<string, any>) {
    this.emit({
      timestamp: this.formatTimestamp(),
      level: "ERROR",
      message,
      error,
      context,
    });
  }

  static metric(
    metricName: string,
    value: number,
    unit: string = "ms",
    dimensions?: Record<string, any>,
  ) {
    this.emit({
      timestamp: this.formatTimestamp(),
      level: "METRIC",
      message: `Metric: ${metricName} = ${value}${unit}`,
      context: dimensions,
    });
  }

  private static redactPII(username?: string): string {
    if (!username || username === "none") return "none";

    // If it's an email, mask the local part
    if (username.includes("@")) {
      const [localPart, domain] = username.split("@");
      const maskedLocal =
        localPart.length > 2
          ? `${localPart.charAt(0)}***${localPart.charAt(localPart.length - 1)}`
          : "***";
      return `${maskedLocal}@${domain}`;
    }

    // If it's a UUID or normal string
    return username.length > 4
      ? `${username.substring(0, 2)}***${username.substring(username.length - 2)}`
      : "***";
  }

  static logAuthEvent(
    event:
      | "LOGIN_SUCCESS"
      | "LOGIN_FAILURE"
      | "REGISTER_INITIATED"
      | "REGISTER_CONFIRMED"
      | "TOKEN_REFRESH"
      | "LOGOUT",
    username?: string,
    details?: Record<string, any>,
  ) {
    this.info(`Auth Lifecycle Event: ${event}`, {
      username: this.redactPII(username),
      ...details,
    });
  }

  static logAuthZCheck(
    endpoint: string,
    scopes: string[],
    authorized: boolean,
    statusCode: number,
  ) {
    if (authorized) {
      this.info(`AuthZ Verification Succeeded for ${endpoint}`, {
        scopes,
        statusCode,
      });
    } else {
      this.warn(`AuthZ Scope Verification DENIED for ${endpoint}`, {
        scopes,
        statusCode,
      });
    }
  }

  static logApiCall(method: string, url: string, statusCode: number, durationMs: number) {
    this.metric(`API_${method.toUpperCase()}_LATENCY`, durationMs, "ms", {
      url,
      statusCode,
    });
  }
}
