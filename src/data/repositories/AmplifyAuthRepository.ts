import {
  signIn as amplifySignIn,
  confirmSignIn as amplifyConfirmSignIn,
  signUp as amplifySignUp,
  confirmSignUp as amplifyConfirmSignUp,
  resendSignUpCode as amplifyResendSignUpCode,
  resetPassword as amplifyResetPassword,
  confirmResetPassword as amplifyConfirmResetPassword,
  signOut as amplifySignOut,
  getCurrentUser as amplifyGetCurrentUser,
  fetchAuthSession as amplifyFetchAuthSession,
  signInWithRedirect as amplifySignInWithRedirect,
} from "aws-amplify/auth";
import { cognitoUserPoolsTokenProvider } from "aws-amplify/auth/cognito";
import * as SecureStore from "expo-secure-store";
import { expoSecureStoreAdapter } from "../datasources/ExpoSecureStoreAdapter";
import { ENV } from "../../constants";
import { User } from "../../domain/entities/User";
import { toDomainUser } from "../models/UserModel";
import {
  IAuthRepository,
  SignInResult,
  SignUpResult,
  ResetPasswordResult,
  AuthTokens,
  AuthNextStep,
} from "../../domain/repositories/IAuthRepository";

import { LoggerService } from "../observability/LoggerService";

export class AmplifyAuthRepository implements IAuthRepository {
  private mapSignInStep(step: string): AuthNextStep {
    switch (step) {
      case "DONE":
        return "DONE";
      case "CONFIRM_SIGN_IN_WITH_SMS_CODE":
      case "CONFIRM_SIGN_IN_WITH_TOTP":
      case "CONFIRM_SIGN_IN_WITH_EMAIL_CODE":
      case "CONFIRM_SIGN_IN_WITH_CUSTOM_CHALLENGE":
      case "CONTINUE_SIGN_IN_WITH_MFA_SELECTION":
        return "CONFIRM_MFA";
      case "CONFIRM_SIGN_UP":
        return "CONFIRM_SIGN_UP";
      default:
        return "UNKNOWN";
    }
  }

  async signIn(email: string, password: string): Promise<SignInResult> {
    try {
      const output = await amplifySignIn({
        username: email,
        password: password,
      });

      const nextStep = this.mapSignInStep(output.nextStep.signInStep);
      LoggerService.logAuthEvent("LOGIN_SUCCESS", email, { nextStep });
      return {
        isSignedIn: output.isSignedIn,
        nextStep,
        rawNextStep: output.nextStep.signInStep,
      };
    } catch (error: any) {
      LoggerService.logAuthEvent("LOGIN_FAILURE", email, { error: error?.message });
      throw error;
    }
  }

  async confirmSignIn(code: string): Promise<SignInResult> {
    const output = await amplifyConfirmSignIn({
      challengeResponse: code,
    });

    const nextStep = this.mapSignInStep(output.nextStep.signInStep);
    return {
      isSignedIn: output.isSignedIn,
      nextStep,
      rawNextStep: output.nextStep.signInStep,
    };
  }

  async signUp(email: string, password: string): Promise<SignUpResult> {
    const output = await amplifySignUp({
      username: email,
      password: password,
      options: {
        userAttributes: {
          email: email,
        },
      },
    });

    const isComplete = output.isSignUpComplete;
    const nextStep: AuthNextStep = isComplete
      ? "DONE"
      : output.nextStep.signUpStep === "CONFIRM_SIGN_UP"
        ? "CONFIRM_SIGN_UP"
        : "UNKNOWN";

    LoggerService.logAuthEvent("REGISTER_INITIATED", email, { nextStep });
    return {
      isSignUpComplete: isComplete,
      nextStep,
    };
  }

  async confirmSignUp(email: string, code: string): Promise<SignUpResult> {
    const output = await amplifyConfirmSignUp({
      username: email,
      confirmationCode: code,
    });

    LoggerService.logAuthEvent("REGISTER_CONFIRMED", email, {
      isSignUpComplete: output.isSignUpComplete,
    });
    return {
      isSignUpComplete: output.isSignUpComplete,
      nextStep: output.isSignUpComplete ? "DONE" : "CONFIRM_SIGN_UP",
    };
  }

  async resendSignUpCode(email: string): Promise<void> {
    await amplifyResendSignUpCode({
      username: email,
    });
  }

  async resetPassword(email: string): Promise<ResetPasswordResult> {
    const output = await amplifyResetPassword({
      username: email,
    });

    const isComplete = output.isPasswordReset;
    const nextStep: AuthNextStep = isComplete
      ? "DONE"
      : output.nextStep.resetPasswordStep === "CONFIRM_RESET_PASSWORD_WITH_CODE"
        ? "CONFIRM_RESET_PASSWORD"
        : "UNKNOWN";

    return {
      isPasswordReset: isComplete,
      nextStep,
    };
  }

  async confirmResetPassword(
    email: string,
    code: string,
    newPassword: string,
  ): Promise<void> {
    await amplifyConfirmResetPassword({
      username: email,
      confirmationCode: code,
      newPassword: newPassword,
    });
  }

  async saveRefreshToken(refreshToken: string): Promise<void> {
    await SecureStore.setItemAsync("refresh_token", refreshToken);
  }

  async signOut(): Promise<void> {
    try {
      // Purge Amplify's internal token provider session
      await amplifySignOut({ global: false }).catch(() => {});
    } catch {
      // ignore web browser popup if any
    }

    try {
      const lastUser = await SecureStore.getItemAsync(
        `CognitoIdentityServiceProvider.${ENV.COGNITO_CLIENT_ID}.LastAuthUser`,
      );
      if (lastUser) {
        await SecureStore.deleteItemAsync(
          `CognitoIdentityServiceProvider.${ENV.COGNITO_CLIENT_ID}.${lastUser}.idToken`,
        ).catch(() => {});
        await SecureStore.deleteItemAsync(
          `CognitoIdentityServiceProvider.${ENV.COGNITO_CLIENT_ID}.${lastUser}.accessToken`,
        ).catch(() => {});
        await SecureStore.deleteItemAsync(
          `CognitoIdentityServiceProvider.${ENV.COGNITO_CLIENT_ID}.${lastUser}.refreshToken`,
        ).catch(() => {});
        await SecureStore.deleteItemAsync(
          `CognitoIdentityServiceProvider.${ENV.COGNITO_CLIENT_ID}.${lastUser}.userData`,
        ).catch(() => {});
        await SecureStore.deleteItemAsync(
          `CognitoIdentityServiceProvider.${ENV.COGNITO_CLIENT_ID}.${lastUser}.clockDrift`,
        ).catch(() => {});
        await SecureStore.deleteItemAsync(
          `CognitoIdentityServiceProvider.${ENV.COGNITO_CLIENT_ID}.LastAuthUser`,
        ).catch(() => {});
      }
      await SecureStore.deleteItemAsync("refresh_token").catch(() => {});
      let email = "unknown";
      try {
        const user = await this.getCurrentUser();
        if (user?.email) email = user.email;
      } catch {
        // ignore
      }

      LoggerService.logAuthEvent("LOGOUT", email);
    } catch {
      // ignore
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const session = await amplifyFetchAuthSession();
      if (!session.tokens?.accessToken) {
        return null;
      }
      const user = await amplifyGetCurrentUser();
      return toDomainUser({
        userId: user.userId,
        emailAddress: user.signInDetails?.loginId || user.username,
        usernameHandle: user.username,
      });
    } catch {
      return null;
    }
  }

  async getTokens(): Promise<AuthTokens | null> {
    try {
      const session = await amplifyFetchAuthSession();
      const refreshToken = await SecureStore.getItemAsync("refresh_token");

      if (!session.tokens) {
        return refreshToken ? { accessToken: "", refreshToken } : null;
      }

      return {
        accessToken: session.tokens.accessToken.toString(),
        idToken: session.tokens.idToken?.toString(),
        refreshToken: refreshToken || undefined,
      };
    } catch {
      return null;
    }
  }

  async refreshTokens(forceRefresh: boolean = true): Promise<AuthTokens | null> {
    try {
      const session = await amplifyFetchAuthSession({ forceRefresh });
      const storedRefreshToken = await SecureStore.getItemAsync("refresh_token");

      if (!session.tokens) {
        return null;
      }

      const email = session.tokens.idToken?.payload?.email?.toString() || "unknown";
      LoggerService.logAuthEvent("TOKEN_REFRESH", email);
      return {
        accessToken: session.tokens.accessToken.toString(),
        idToken: session.tokens.idToken?.toString(),
        refreshToken: storedRefreshToken || undefined,
      };
    } catch (error) {
      console.warn("[AmplifyAuthRepository] Background token refresh failed:", error);
      return null;
    }
  }

  async signInWithSocialProvider(provider: "Google" | "Apple"): Promise<void> {
    LoggerService.logAuthEvent("LOGIN_SUCCESS", "OIDC_User", { provider });
    await amplifySignInWithRedirect({
      provider,
    });
  }
}
