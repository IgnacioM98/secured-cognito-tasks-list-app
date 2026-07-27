import React from "react";
import { View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Input, Typography, Card, Header, colors } from "@mytest/ui";
import { ConfirmRegisterScreenProps } from "../../navigation/types";
import { useConfirmRegisterViewModel } from "../../viewmodels/auth/useConfirmRegisterViewModel";

export const ConfirmRegisterScreen: React.FC<ConfirmRegisterScreenProps> = ({
  route,
  navigation,
}) => {
  const initialEmail = route.params?.email || "";
  const { email, code, setCode, loading, resending, handleConfirm, handleResendCode } =
    useConfirmRegisterViewModel(navigation, initialEmail);

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Verificación"
        onBack={() => navigation.goBack()}
        variant="transparent"
      />
      <View style={styles.container}>
        <Card style={styles.card}>
          <Typography variant="h1" align="center" style={styles.title}>
            Verificar Cuenta
          </Typography>
          <Typography
            variant="subtitle"
            align="center"
            color={colors.textSecondary}
            style={styles.subtitle}
          >
            Ingresa el código enviado a:{"\n"}
            <Typography variant="subtitle" align="center" color={colors.primary} bold>
              {email}
            </Typography>
          </Typography>

          <Input
            label="Código de Verificación"
            placeholder="123456"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
            inputStyle={styles.codeInput}
          />

          <Button
            title="Confirmar"
            onPress={handleConfirm}
            loading={loading}
            style={styles.submitButton}
          />

          <Button
            title={resending ? "Reenviando..." : "¿No recibiste el código? Reenviar"}
            variant="ghost"
            onPress={handleResendCode}
            disabled={resending}
            style={styles.linkButton}
          />
        </Card>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    backgroundColor: colors.background,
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
    lineHeight: 26,
    height: 48,
    paddingVertical: 8,
  },
  submitButton: {
    marginTop: 8,
  },
  linkButton: {
    marginTop: 12,
  },
});
