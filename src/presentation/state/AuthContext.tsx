import { useEffect, ReactNode } from "react";
import { AppState, AppStateStatus } from "react-native";
import { useAuthStore } from "./stores/useAuthStore";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const checkUserSession = useAuthStore((state) => state.checkUserSession);
  const refreshTokens = useAuthStore((state) => state.refreshTokens);

  useEffect(() => {
    checkUserSession();

    const subscription = AppState.addEventListener(
      "change",
      (nextAppState: AppStateStatus) => {
        if (nextAppState === "active") {
          refreshTokens(true).catch(() => {});
        }
      },
    );

    return () => {
      subscription.remove();
    };
  }, [checkUserSession, refreshTokens]);

  return <>{children}</>;
};

export const useAuth = () => {
  return useAuthStore();
};
