import { View, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";
import { ScreenNames } from "../types";
import { useProfileViewModel } from "../../viewmodels/profile/useProfileViewModel";
import { Button, Card, Typography, Header, colors } from "@mytest/ui";

type Props = NativeStackScreenProps<RootStackParamList, ScreenNames.Profile>;

export const ProfileScreen = ({ navigation }: any) => {
  const {
    user,
    tokens,
    idTokenClaims,
    showSensitiveData,
    reAuthLoading,
    handleSensitiveReAuth,
    signOut,
  } = useProfileViewModel(navigation);

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Mi Perfil" subtitle="Información de la cuenta" />
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* User Card */}
        <Card style={styles.card}>
          <Typography variant="h2" style={{ marginBottom: 4 }}>
            Mi Perfil
          </Typography>
          <Typography
            variant="body"
            color={colors.textSecondary}
            style={{ marginBottom: 16 }}
          >
            Información del usuario autenticado en AWS Cognito.
          </Typography>

          <View style={styles.fieldRow}>
            <Typography variant="caption" color={colors.textSecondary}>
              USERNAME / CORREO:
            </Typography>
            <Typography variant="body" style={styles.fieldValue}>
              {user?.email || "Sin correo"}
            </Typography>
          </View>

          <View style={styles.fieldRow}>
            <Typography variant="caption" color={colors.textSecondary}>
              USER ID (SUB):
            </Typography>
            <Typography variant="body" style={styles.fieldValue}>
              {user?.userId || idTokenClaims?.sub || "N/A"}
            </Typography>
          </View>
        </Card>

        {/* ID Token Claims Card */}
        <Card style={styles.card}>
          <Typography variant="h2" style={{ marginBottom: 4 }}>
            Claims (Cognito)
          </Typography>
          <Typography
            variant="caption"
            color={colors.textSecondary}
            style={{ marginBottom: 12 }}
          >
            Atributos y grupos extraídos directamente del token JWT.
          </Typography>

          <View style={styles.fieldRow}>
            <Typography variant="caption" color={colors.textSecondary}>
              SUB (User ID Claim):
            </Typography>
            <Typography variant="body" style={styles.fieldValue}>
              {idTokenClaims?.sub || "N/A"}
            </Typography>
          </View>

          <View style={styles.fieldRow}>
            <Typography variant="caption" color={colors.textSecondary}>
              EMAIL CLAIM:
            </Typography>
            <Typography variant="body" style={styles.fieldValue}>
              {idTokenClaims?.email || user?.email || "N/A"}
            </Typography>
          </View>

          <View style={styles.fieldRow}>
            <Typography variant="caption" color={colors.textSecondary}>
              COGNITO GROUPS CLAIM:
            </Typography>
            <Typography variant="body" style={styles.fieldValue}>
              {Array.isArray(idTokenClaims?.["cognito:groups"])
                ? idTokenClaims["cognito:groups"].join(", ")
                : "Sin grupos asignados (Default TaskUser)"}
            </Typography>
          </View>

          <View style={styles.fieldRow}>
            <Typography variant="caption" color={colors.textSecondary}>
              SCOPES CLAIM:
            </Typography>
            <Typography variant="body" style={styles.fieldValue}>
              {idTokenClaims?.scope ||
                "openid tasks/read tasks/write aws.cognito.signin.user.admin"}
            </Typography>
          </View>
        </Card>

        {/* Sensitive Data Re-Auth Card */}
        <Card style={styles.card}>
          <Typography variant="h2" style={{ marginBottom: 4 }}>
            Dato Protegido (Sensible)
          </Typography>
          <Typography
            variant="caption"
            color={colors.textSecondary}
            style={{ marginBottom: 12 }}
          >
            Acceso a dato protegido forzando re-autenticación con AWS Cognito.
          </Typography>

          {showSensitiveData ? (
            <Card style={styles.sensitiveBox}>
              <Typography
                variant="body"
                style={{ fontWeight: "700", color: colors.primary }}
              >
                DATO CONFIDENCIAL PROTEGIDO:
              </Typography>
              <Typography
                variant="caption"
                style={{ marginTop: 4, color: colors.textPrimary }}
              >
                {tokens?.accessToken
                  ? `Hash-Secret-${tokens.accessToken.slice(0, 16)}...`
                  : "Sesión Validada"}
              </Typography>
            </Card>
          ) : (
            <Button
              title="Forzar Re-Autenticación (Ver Dato Sensible)"
              variant="outline"
              loading={reAuthLoading}
              onPress={handleSensitiveReAuth}
            />
          )}
        </Card>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            testID="logout-button"
            title="Cerrar Sesión"
            variant="secondary"
            onPress={signOut}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 16,
  },
  card: {
    padding: 20,
    marginBottom: 16,
  },
  fieldRow: {
    marginBottom: 12,
  },
  fieldValue: {
    marginTop: 2,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  tokenBox: {
    marginTop: 4,
    padding: 10,
    backgroundColor: colors.primaryLight,
  },
  tokenText: {
    fontSize: 11,
    color: colors.secondary,
  },
  sensitiveBox: {
    padding: 12,
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
    borderWidth: 1,
  },
  actions: {
    marginTop: 8,
  },
});
