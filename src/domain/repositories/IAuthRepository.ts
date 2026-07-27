import { User } from "../entities/User";

export type AuthNextStep =
  "DONE" | "CONFIRM_MFA" | "CONFIRM_SIGN_UP" | "CONFIRM_RESET_PASSWORD" | "UNKNOWN";

export interface SignInResult {
  isSignedIn: boolean;
  nextStep: AuthNextStep;
  rawNextStep?: string;
}

export interface SignUpResult {
  isSignUpComplete: boolean;
  nextStep: AuthNextStep;
}

export interface ResetPasswordResult {
  isPasswordReset: boolean;
  nextStep: AuthNextStep;
}

export interface AuthTokens {
  accessToken: string;
  idToken?: string;
  refreshToken?: string;
}

export interface IAuthRepository {
  signIn(email: string, password: string): Promise<SignInResult>;
  confirmSignIn(code: string): Promise<SignInResult>;
  signUp(email: string, password: string): Promise<SignUpResult>;
  confirmSignUp(email: string, code: string): Promise<SignUpResult>;
  resendSignUpCode(email: string): Promise<void>;
  resetPassword(email: string): Promise<ResetPasswordResult>;
  confirmResetPassword(email: string, code: string, newPassword: string): Promise<void>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
  getTokens(): Promise<AuthTokens | null>;
  refreshTokens(forceRefresh?: boolean): Promise<AuthTokens | null>;
  saveRefreshToken(refreshToken: string): Promise<void>;
  signInWithSocialProvider(provider: "Google" | "Apple"): Promise<void>;
}
