import React from "react";
import { View, StyleSheet } from "react-native";
import { Button, Input, Typography, Card } from "@mytest/ui";
import { ForgotPasswordScreenProps } from "../../navigation/types";
import { useForgotPasswordViewModel } from "../../viewmodels/auth/useForgotPasswordViewModel";

export const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({
  route,
  navigation,
}) => {
  const initialEmail = route.params?.email || "";
  const {
    email,
    setEmail,
    code,
    setCode,
    newPassword,
    setNewPassword,
    step,
    loading,
    handleSendCode,
    handleConfirmReset,
    handleBackToLogin,
  } = useForgotPasswordViewModel(navigation, initialEmail);

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Typography variant="h1" align="center" style={styles.title}>
          Recuperar Contraseña
        </Typography>

        {step === "REQUEST" ? (
          <>
            <Typography variant="subtitle" align="center" color="#666" style={styles.subtitle}>
              Ingresa tu correo electrónico para recibir un código de restablecimiento.
            </Typography>

            <Input
              label="Correo Electrónico"
              placeholder="ejemplo@dominio.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Button
              title="Enviar Código"
              onPress={handleSendCode}
              loading={loading}
              style={styles.submitButton}
            />
          </>
        ) : (
          <>
            <Typography variant="subtitle" align="center" color="#666" style={styles.subtitle}>
              Ingresa el código enviado a{"\n"}
              <Typography variant="subtitle" color="#0066CC" bold>
                {email}
              </Typography>{" "}
              y tu nueva contraseña.
            </Typography>

            <Input
              label="Código de Verificación"
              placeholder="123456"
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              inputStyle={styles.codeInput}
            />

            <Input
              label="Nueva Contraseña"
              placeholder="••••••••"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
            />

            <Button
              title="Cambiar Contraseña"
              onPress={handleConfirmReset}
              loading={loading}
              style={styles.submitButton}
            />
          </>
        )}

        <Button
          title="Volver al Inicio de Sesión"
          variant="ghost"
          onPress={handleBackToLogin}
          style={styles.linkButton}
        />
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    backgroundColor: "#F5F5F7",
  },
  card: {
    paddingVertical: 32,
    paddingHorizontal: 24,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 28,
    lineHeight: 22,
  },
  codeInput: {
    textAlign: "center",
    letterSpacing: 4,
    fontSize: 20,
  },
  submitButton: {
    marginTop: 8,
  },
  linkButton: {
    marginTop: 12,
  },
});
