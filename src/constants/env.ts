export const ENV = {
  COGNITO_USER_POOL_ID: process.env.EXPO_PUBLIC_COGNITO_USER_POOL_ID || "",
  COGNITO_CLIENT_ID: process.env.EXPO_PUBLIC_COGNITO_CLIENT_ID || "",
  COGNITO_DOMAIN: process.env.EXPO_PUBLIC_COGNITO_DOMAIN || "",
  API_URL: process.env.EXPO_PUBLIC_API_URL || "https://api.example.com",
} as const;
