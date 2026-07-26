import { useState } from "react";
import { Alert } from "react-native";
import { useAuthStore } from "../../state/stores/useAuthStore";
import { RegisterScreenProps } from "../../navigation/types";
import { ScreenNames } from "../../screens/types";

export const useRegisterViewModel = (
  navigation: RegisterScreenProps["navigation"]
) => {
  const { signUp, isLoading } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert("Error", "Por favor completa todos los campos");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Las contraseñas no coinciden");
      return;
    }

    try {
      const result = await signUp(email.trim(), password);

      if (result.nextStep === "CONFIRM_SIGN_UP") {
        Alert.alert(
          "Código enviado",
          "Te hemos enviado un código de verificación a tu correo."
        );
        navigation.navigate(ScreenNames.ConfirmRegister, { email: email.trim() });
      } else if (result.isSignUpComplete) {
        Alert.alert("Éxito", "Registro completado. Ahora puedes iniciar sesión.");
        navigation.navigate(ScreenNames.Login);
      }
    } catch (error: any) {
      Alert.alert(
        "Error en el registro",
        error.message || "Ocurrió un error al registrarse"
      );
    }
  };

  const handleLoginNavigation = () => {
    navigation.navigate(ScreenNames.Login);
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    loading: isLoading,
    handleRegister,
    handleLoginNavigation,
  };
};
