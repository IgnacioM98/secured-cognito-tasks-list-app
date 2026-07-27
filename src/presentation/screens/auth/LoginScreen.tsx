import React from "react";
import { View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Input, Typography, Card, colors } from "@mytest/ui";
import { Ionicons } from "@expo/vector-icons";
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
    handleSocialLogin,
    handleForgotPassword,
    handleRegisterNavigation,
  } = useLoginViewModel(navigation);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Card style={styles.card}>
          <Typography variant="h1" align="center" style={styles.title}>
            Iniciar Sesión
          </Typography>
          <Typography
            variant="subtitle"
            align="center"
            color={colors.textSecondary}
            style={styles.subtitle}
          >
            Gestor de Tareas Seguro
          </Typography>

          <Input
            testID="email-input"
            label="Correo electrónico"
            placeholder="ejemplo@dominio.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Input
            testID="password-input"
            label="Contraseña"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Button
            testID="login-submit-button"
            title="Entrar"
            onPress={handleLogin}
            loading={loading}
            style={styles.submitButton}
          />

          {/* Social Auth Section */}
          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Typography
              variant="caption"
              color={colors.textSecondary}
              style={styles.dividerText}
            >
              o continuar con
            </Typography>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.socialButtonsContainer}>
            <Button
              title="Google"
              variant="outline"
              icon={
                <Ionicons
                  name="logo-google"
                  size={18}
                  color={colors.textPrimary}
                  style={{ marginRight: 8 }}
                />
              }
              onPress={() => handleSocialLogin("Google")}
              style={styles.socialButton}
            />
            {/* <Button
              title="Apple"
              variant="outline"
              icon={<Ionicons name="logo-apple" size={18} color={colors.textPrimary} style={{ marginRight: 8 }} />}
              onPress={() => handleSocialLogin("Apple")}
              style={styles.socialButton}
            /> */}
          </View>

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
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 18,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    marginHorizontal: 12,
  },
  socialButtonsContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  socialButton: {
    flex: 1,
  },
  linkButton: {
    marginTop: 8,
  },
});
