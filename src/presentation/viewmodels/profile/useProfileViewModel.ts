import { useState, useEffect } from "react";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";
import { ScreenNames } from "../../screens/types";
import { useAuthStore } from "../../state/stores";
import { AuthTokens } from "../../../domain/repositories/IAuthRepository";

export type ProfileNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  ScreenNames.Profile
>;

export const useProfileViewModel = (navigation: ProfileNavigationProp) => {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const getTokens = useAuthStore((state) => state.getTokens);

  const [tokens, setTokens] = useState<AuthTokens | null>(null);

  useEffect(() => {
    getTokens().then(setTokens).catch(() => {});
  }, [getTokens]);

  const handleBack = () => {
    navigation.goBack();
  };

  return {
    user,
    tokens,
    signOut,
    handleBack,
  };
};
