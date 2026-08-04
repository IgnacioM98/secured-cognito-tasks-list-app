export {};

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      EXPO_PUBLIC_COGNITO_USER_POOL_ID: string;
      EXPO_PUBLIC_COGNITO_CLIENT_ID: string;
      EXPO_PUBLIC_COGNITO_DOMAIN: string;
      EXPO_PUBLIC_API_URL?: string;
      EXPO_PUBLIC_USE_MOCK_BACKEND?: boolean;
    }
  }
}
