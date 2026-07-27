import React from "react";
import { View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Input, Typography, Card, Header, colors } from "@mytest/ui";
import { RegisterScreenProps } from "../../navigation/types";
import { useRegisterViewModel } from "../../viewmodels/auth/useRegisterViewModel";

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const {
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    loading,
    handleRegister,
    handleLoginNavigation,
  } = useRegisterViewModel(navigation);

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Registro" onBack={handleLoginNavigation} variant="transparent" />
      <View style={styles.container}>
        <Card style={styles.card}>
          <Typography variant="h1" align="center" style={styles.title}>
            Crear Cuenta
          </Typography>
          <Typography
            variant="subtitle"
            align="center"
            color={colors.textSecondary}
            style={styles.subtitle}
          >
            Regístrate para comenzar
          </Typography>

          <Input
            label="Correo Electrónico"
            placeholder="ejemplo@dominio.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Input
            label="Contraseña"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Input
            label="Confirmar Contraseña"
            placeholder="••••••••"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          <Button
            title="Registrarse"
            onPress={handleRegister}
            loading={loading}
            style={styles.submitButton}
          />

          <Button
            title="¿Ya tienes cuenta? Inicia Sesión"
            variant="ghost"
            onPress={handleLoginNavigation}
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
  },
  submitButton: {
    marginTop: 8,
  },
  linkButton: {
    marginTop: 12,
  },
});
