import { useState } from "react";
import { Alert } from "react-native";
import { useAuthStore } from "../../state/stores/useAuthStore";
import { ForgotPasswordScreenProps } from "../../navigation/types";
import { ScreenNames } from "../../screens/types";

export const useForgotPasswordViewModel = (
  navigation: ForgotPasswordScreenProps["navigation"],
  initialEmail: string = "",
) => {
  const { resetPassword, confirmResetPassword, isLoading } = useAuthStore();
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"REQUEST" | "CONFIRM">("REQUEST");

  const handleSendCode = async () => {
    if (!email) {
      Alert.alert("Error", "Ingresa tu correo electrónico");
      return;
    }

    try {
      const result = await resetPassword(email.trim());
      if (result.nextStep === "CONFIRM_RESET_PASSWORD") {
        Alert.alert(
          "Código Enviado",
          "Te enviamos un código de verificación para restablecer tu contraseña.",
        );
        setStep("CONFIRM");
      }
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message || "No se pudo procesar la solicitud de restablecimiento",
      );
    }
  };

  const handleConfirmReset = async () => {
    if (!code || !newPassword) {
      Alert.alert("Error", "Completa el código y la nueva contraseña");
      return;
    }

    try {
      await confirmResetPassword(email.trim(), code.trim(), newPassword);
      Alert.alert(
        "Éxito",
        "Tu contraseña ha sido restablecida correctamente. Inicia sesión con tu nueva contraseña.",
        [
          {
            text: "Ir a Login",
            onPress: () => navigation.navigate(ScreenNames.Login),
          },
        ],
      );
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message || "No se pudo actualizar la contraseña. Revisa el código.",
      );
    }
  };

  const handleBackToLogin = () => {
    navigation.navigate(ScreenNames.Login);
  };

  return {
    email,
    setEmail,
    code,
    setCode,
    newPassword,
    setNewPassword,
    step,
    loading: isLoading,
    handleSendCode,
    handleConfirmReset,
    handleBackToLogin,
  };
};
