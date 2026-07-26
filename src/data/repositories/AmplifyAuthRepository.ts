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
} from "aws-amplify/auth";
import * as SecureStore from "expo-secure-store";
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
    const output = await amplifySignIn({
      username: email,
      password: password,
    });

    const nextStep = this.mapSignInStep(output.nextStep.signInStep);
    return {
      isSignedIn: output.isSignedIn,
      nextStep,
      rawNextStep: output.nextStep.signInStep,
    };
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
    await amplifySignOut();
    try {
      await SecureStore.deleteItemAsync("refresh_token");
    } catch {
      // ignore if token was not present
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const user = await amplifyGetCurrentUser();
      return toDomainUser({
        user_id: user.userId,
        email_address: user.signInDetails?.loginId || user.username,
        username_handle: user.username,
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
}

