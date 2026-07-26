import React from "react";
import { View, StyleSheet } from "react-native";
import { Button, Input, Typography, Card } from "@mytest/ui";
import { LoginScreenProps } from "../../navigation/types";
import { useLoginViewModel } from "../../viewmodels/auth/useLoginViewModel";

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    handleLogin,
    handleForgotPassword,
    handleRegisterNavigation,
  } = useLoginViewModel(navigation);

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Typography variant="h1" align="center" style={styles.title}>
          Iniciar Sesión
        </Typography>
        <Typography variant="subtitle" align="center" color="#666" style={styles.subtitle}>
          Gestor de Tareas Seguro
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

        <Button
          title="Entrar"
          onPress={handleLogin}
          loading={loading}
          style={styles.submitButton}
        />

        <Button
          title="¿Olvidaste tu contraseña?"
          variant="ghost"
          onPress={handleForgotPassword}
          style={styles.linkButton}
        />

        <Button
          title="¿No tienes una cuenta? Regístrate"
          variant="ghost"
          onPress={handleRegisterNavigation}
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
  },
  submitButton: {
    marginTop: 8,
  },
  linkButton: {
    marginTop: 8,
  },
});
