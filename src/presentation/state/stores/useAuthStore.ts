import { create } from "zustand";
import { Hub } from "aws-amplify/utils";
import { User } from "../../../domain/entities/User";
import {
  SignInResult,
  SignUpResult,
  ResetPasswordResult,
  AuthTokens,
} from "../../../domain/repositories/IAuthRepository";
import { AmplifyAuthRepository } from "../../../data/repositories/AmplifyAuthRepository";
import {
  SignInUseCase,
  ConfirmSignInUseCase,
  SignUpUseCase,
  ConfirmSignUpUseCase,
  ResendSignUpCodeUseCase,
  ResetPasswordUseCase,
  ConfirmResetPasswordUseCase,
  SignOutUseCase,
  GetCurrentUserUseCase,
  GetTokensUseCase,
  RefreshTokenUseCase,
  SignInWithSocialUseCase,
} from "../../../domain/usecases/auth";

const authRepo = new AmplifyAuthRepository();

const signInUseCase = new SignInUseCase(authRepo);
const confirmSignInUseCase = new ConfirmSignInUseCase(authRepo);
const signUpUseCase = new SignUpUseCase(authRepo);
const confirmSignUpUseCase = new ConfirmSignUpUseCase(authRepo);
const resendSignUpCodeUseCase = new ResendSignUpCodeUseCase(authRepo);
const resetPasswordUseCase = new ResetPasswordUseCase(authRepo);
const confirmResetPasswordUseCase = new ConfirmResetPasswordUseCase(authRepo);
const signOutUseCase = new SignOutUseCase(authRepo);
const getCurrentUserUseCase = new GetCurrentUserUseCase(authRepo);
const getTokensUseCase = new GetTokensUseCase(authRepo);
const refreshTokenUseCase = new RefreshTokenUseCase(authRepo);
const signInWithSocialUseCase = new SignInWithSocialUseCase(authRepo);

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  checkUserSession: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signInWithSocial: (provider: "Google" | "Apple") => Promise<void>;
  confirmSignIn: (code: string) => Promise<SignInResult>;
  signUp: (email: string, password: string) => Promise<SignUpResult>;
  confirmSignUp: (email: string, code: string) => Promise<SignUpResult>;
  resendSignUpCode: (email: string) => Promise<void>;
  resetPassword: (email: string) => Promise<ResetPasswordResult>;
  confirmResetPassword: (
    email: string,
    code: string,
    newPassword: string,
  ) => Promise<void>;
  signOut: () => Promise<void>;
  getTokens: () => Promise<AuthTokens | null>;
  refreshTokens: (forceRefresh?: boolean) => Promise<AuthTokens | null>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  checkUserSession: async () => {
    try {
      set({ isLoading: true, error: null });
      const initialTokens = await getTokensUseCase.execute();
      if (!initialTokens?.accessToken && !initialTokens?.refreshToken) {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
        return;
      }
      await refreshTokenUseCase.execute(true);
      const currentUser = await getCurrentUserUseCase.execute();
      set({
        user: currentUser,
        isAuthenticated: !!currentUser,
        isLoading: false,
      });
    } catch (err: any) {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: err?.message || "Failed to restore session",
      });
    }
  },

  signIn: async (email: string, password: string) => {
    try {
      set({ error: null });
      const result = await signInUseCase.execute(email, password);
      if (result.isSignedIn) {
        await get().checkUserSession();
      }
      return result;
    } catch (err: any) {
      set({ error: err?.message || "Error starting session" });
      throw err;
    }
  },

  confirmSignIn: async (code: string) => {
    try {
      set({ error: null });
      const result = await confirmSignInUseCase.execute(code);
      if (result.isSignedIn) {
        await get().checkUserSession();
      }
      return result;
    } catch (err: any) {
      set({ error: err?.message || "Error confirming sign in" });
      throw err;
    }
  },

  signInWithSocial: async (provider: "Google" | "Apple") => {
    try {
      set({ isLoading: true, error: null });
      await signInWithSocialUseCase.execute(provider);
      // Reset loading if WebBrowser opens or fails without deep link
      setTimeout(() => {
        if (!get().isAuthenticated) {
          set({ isLoading: false });
        }
      }, 5000);
    } catch (err: any) {
      set({
        isLoading: false,
        error: err?.message || `Failed to sign in with ${provider}`,
      });
      throw err;
    }
  },

  signUp: async (email: string, password: string) => {
    try {
      set({ error: null });
      return await signUpUseCase.execute(email, password);
    } catch (err: any) {
      set({ error: err?.message || "Error registering account" });
      throw err;
    }
  },

  confirmSignUp: async (email: string, code: string) => {
    try {
      set({ error: null });
      return await confirmSignUpUseCase.execute(email, code);
    } catch (err: any) {
      set({ error: err?.message || "Error confirming account" });
      throw err;
    }
  },

  resendSignUpCode: async (email: string) => {
    try {
      set({ error: null });
      await resendSignUpCodeUseCase.execute(email);
    } catch (err: any) {
      set({ error: err?.message || "Error resending code" });
      throw err;
    }
  },

  resetPassword: async (email: string) => {
    try {
      set({ error: null });
      return await resetPasswordUseCase.execute(email);
    } catch (err: any) {
      set({ error: err?.message || "Error requesting password reset" });
      throw err;
    }
  },

  confirmResetPassword: async (email: string, code: string, newPassword: string) => {
    try {
      set({ error: null });
      await confirmResetPasswordUseCase.execute(email, code, newPassword);
    } catch (err: any) {
      set({ error: err?.message || "Error resetting password" });
      throw err;
    }
  },

  signOut: async () => {
    try {
      set({ isLoading: true });
      await signOutUseCase.execute();
      set({ user: null, isAuthenticated: false, isLoading: false, error: null });
    } catch (err: any) {
      set({ user: null, isAuthenticated: false, isLoading: false, error: err?.message });
    }
  },

  getTokens: async () => {
    return getTokensUseCase.execute();
  },

  refreshTokens: async (forceRefresh: boolean = true) => {
    return refreshTokenUseCase.execute(forceRefresh);
  },

  clearError: () => set({ error: null }),
}));

Hub.listen("auth", ({ payload }) => {
  switch (payload.event) {
    case "signedIn":
      useAuthStore.getState().checkUserSession();
      break;
    case "signedOut":
      useAuthStore.setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
      break;
    case "signInWithRedirect_failure":
      useAuthStore.setState({
        isLoading: false,
        error: "Autenticación social cancelada o fallida",
      });
      break;
  }
});
