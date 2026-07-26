import { View, StyleSheet, SafeAreaView, ScrollView } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";
import { ScreenNames } from "../types";
import { useProfileViewModel } from "../../viewmodels/profile/useProfileViewModel";
import { Button, Card, Typography } from "@mytest/ui";

type Props = NativeStackScreenProps<RootStackParamList, ScreenNames.Profile>;

export const ProfileScreen = ({ navigation }: Props) => {
  const { user, tokens, signOut, handleBack } = useProfileViewModel(navigation);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* User Card */}
        <Card style={styles.card}>
          <Typography variant="h2" style={{ marginBottom: 4 }}>
            Mi Perfil
          </Typography>
          <Typography variant="body" color="#64748B" style={{ marginBottom: 16 }}>
            Información del usuario autenticado en AWS Cognito.
          </Typography>

          <View style={styles.fieldRow}>
            <Typography variant="caption" color="#64748B">
              CORREO / LOGIN ID:
            </Typography>
            <Typography variant="body" style={styles.fieldValue}>
              {user?.email || "Sin correo"}
            </Typography>
          </View>

          <View style={styles.fieldRow}>
            <Typography variant="caption" color="#64748B">
              USER ID (SUB):
            </Typography>
            <Typography variant="body" style={styles.fieldValue}>
              {user?.userId || "N/A"}
            </Typography>
          </View>

          <View style={styles.fieldRow}>
            <Typography variant="caption" color="#64748B">
              USERNAME:
            </Typography>
            <Typography variant="body" style={styles.fieldValue}>
              {user?.username || "N/A"}
            </Typography>
          </View>
        </Card>

        {/* Tokens Card */}
        <Card style={styles.card}>
          <Typography variant="h2" style={{ marginBottom: 8 }}>
            Tokens de Sesión (JWT)
          </Typography>
          <Typography variant="caption" color="#64748B" style={{ marginBottom: 12 }}>
            Almacenados de forma segura en expo-secure-store.
          </Typography>

          <Typography variant="caption" color="#64748B">
            ACCESS TOKEN:
          </Typography>
          <Card style={styles.tokenBox}>
            <Typography variant="caption" style={styles.tokenText} numberOfLines={3}>
              {tokens?.accessToken || "No disponible"}
            </Typography>
          </Card>

          <Typography variant="caption" color="#64748B" style={{ marginTop: 12 }}>
            REFRESH TOKEN:
          </Typography>
          <Card style={styles.tokenBox}>
            <Typography variant="caption" style={styles.tokenText} numberOfLines={2}>
              {tokens?.refreshToken || "Almacenado de forma segura"}
            </Typography>
          </Card>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title="Volver a Mis Tareas"
            variant="outline"
            onPress={handleBack}
            style={{ marginBottom: 12 }}
          />
          <Button title="Cerrar Sesión" variant="secondary" onPress={signOut} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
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
    color: "#1E293B",
  },
  tokenBox: {
    marginTop: 4,
    padding: 10,
    backgroundColor: "#F1F5F9",
  },
  tokenText: {
    fontFamily: "Platform",
    fontSize: 11,
    color: "#334155",
  },
  actions: {
    marginTop: 8,
  },
});
