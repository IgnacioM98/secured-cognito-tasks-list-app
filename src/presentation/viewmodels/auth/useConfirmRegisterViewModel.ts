import { useState } from "react";
import { Alert } from "react-native";
import { useAuthStore } from "../../state/stores/useAuthStore";
import { ConfirmRegisterScreenProps } from "../../navigation/types";
import { ScreenNames } from "../../screens/types";

export const useConfirmRegisterViewModel = (
  navigation: ConfirmRegisterScreenProps["navigation"],
  initialEmail: string,
) => {
  const { confirmSignUp, resendSignUpCode, isLoading } = useAuthStore();
  const [email] = useState(initialEmail);
  const [code, setCode] = useState("");

  const handleConfirm = async () => {
    if (!code) {
      Alert.alert("Error", "Ingresa el código de verificación");
      return;
    }

    try {
      const result = await confirmSignUp(email, code.trim());
      if (result.isSignUpComplete) {
        Alert.alert(
          "Cuenta Confirmada",
          "Tu cuenta ha sido verificada exitosamente. Por favor inicia sesión.",
          [
            {
              text: "OK",
              onPress: () => navigation.navigate(ScreenNames.Login),
            },
          ],
        );
      }
    } catch (error: any) {
      Alert.alert(
        "Error de Confirmación",
        error.message || "El código ingresado es incorrecto o ha expirado",
      );
    }
  };

  const handleResendCode = async () => {
    try {
      await resendSignUpCode(email);
      Alert.alert("Código Reenviado", "Revisa tu bandeja de entrada.");
    } catch (error: any) {
      Alert.alert("Error", error.message || "No se pudo reenviar el código");
    }
  };

  return {
    email,
    code,
    setCode,
    loading: isLoading,
    resending: isLoading,
    handleConfirm,
    handleResendCode,
  };
};
