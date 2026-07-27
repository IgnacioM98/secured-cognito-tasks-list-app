import { useState } from "react";
import { Alert } from "react-native";
import { useAuthStore } from "../../state/stores/useAuthStore";
import { LoginScreenProps } from "../../navigation/types";
import { ScreenNames } from "../../screens/types";

export const useLoginViewModel = (navigation: LoginScreenProps["navigation"]) => {
  const { signIn, signInWithSocial, isLoading } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Por favor ingresa tu email y contraseña");
      return;
    }

    try {
      const result = await signIn(email.trim(), password);

      if (result.isSignedIn) {
        return;
      }

      if (result.nextStep === "CONFIRM_SIGN_UP") {
        navigation.navigate(ScreenNames.ConfirmRegister, { email: email.trim() });
      } else {
        Alert.alert(
          "Atención",
          `Estado de login: ${result.rawNextStep || result.nextStep}`,
        );
      }
    } catch (error: any) {
      Alert.alert("Error de Inicio de Sesión", error.message || "Credenciales inválidas");
    }
  };

  const handleSocialLogin = async (provider: "Google" | "Apple") => {
    try {
      await signInWithSocial(provider);
    } catch (error: any) {
      Alert.alert(
        "Error de Autenticación Social",
        error.message || `No se pudo iniciar sesión con ${provider}`,
      );
    }
  };

  const handleForgotPassword = () => {
    navigation.navigate(ScreenNames.ForgotPassword, { email: email.trim() });
  };

  const handleRegisterNavigation = () => {
    navigation.navigate(ScreenNames.Register);
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    loading: isLoading,
    handleLogin,
    handleSocialLogin,
    handleForgotPassword,
    handleRegisterNavigation,
  };
};
