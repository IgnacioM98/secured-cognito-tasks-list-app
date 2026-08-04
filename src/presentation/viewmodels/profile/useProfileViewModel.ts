import { useState, useEffect } from "react";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";
import { ScreenNames } from "../../screens/types";
import { useAuthStore } from "../../state/stores";
import { AuthTokens } from "../../../domain/repositories/IAuthRepository";
import { parseJwtPayload, JwtPayload } from "../../../data/network/jwtDecoder";
import { Alert } from "react-native";

export type ProfileNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  ScreenNames.Profile
>;

export const useProfileViewModel = (navigation?: any) => {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const getTokens = useAuthStore((state) => state.getTokens);
  const refreshTokens = useAuthStore((state) => state.refreshTokens);

  const [tokens, setTokens] = useState<AuthTokens | null>(null);
  const [idTokenClaims, setIdTokenClaims] = useState<JwtPayload | null>(null);
  const [accessTokenClaims, setAccessTokenClaims] = useState<JwtPayload | null>(null);
  const [showSensitiveData, setShowSensitiveData] = useState(false);
  const [reAuthLoading, setReAuthLoading] = useState(false);

  useEffect(() => {
    getTokens()
      .then((t) => {
        setTokens(t);
        if (t?.idToken) {
          setIdTokenClaims(parseJwtPayload(t.idToken));
        }
        if (t?.accessToken) {
          setAccessTokenClaims(parseJwtPayload(t.accessToken));
        }
      })
      .catch(() => {});
  }, [getTokens]);

  const handleSensitiveReAuth = async () => {
    try {
      setReAuthLoading(true);
      const freshTokens = await refreshTokens(true);
      if (freshTokens) {
        setTokens(freshTokens);
        setShowSensitiveData(true);
        Alert.alert(
          "Re-Autenticación Exitosa",
          "Sesión validada con AWS Cognito. Acceso concedido a datos sensibles.",
        );
      }
    } catch {
      Alert.alert("Error de Autenticación", "No se pudo re-autenticar la sesión.");
    } finally {
      setReAuthLoading(false);
    }
  };

  return {
    user,
    tokens,
    idTokenClaims,
    accessTokenClaims,
    showSensitiveData,
    reAuthLoading,
    handleSensitiveReAuth,
    signOut,
  };
};
