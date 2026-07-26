import { View, StyleSheet, SafeAreaView } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";
import { ScreenNames } from "../types";
import { useCreateTaskViewModel } from "../../viewmodels/tasks/useCreateTaskViewModel";
import { Button, Input, Card, Typography } from "@mytest/ui";

type Props = NativeStackScreenProps<RootStackParamList, ScreenNames.CreateTask>;

export const CreateTaskScreen = ({ navigation }: Props) => {
  const {
    title,
    setTitle,
    description,
    setDescription,
    isLoading,
    handleCreate,
    handleCancel,
  } = useCreateTaskViewModel(navigation);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Card style={styles.card}>
          <Typography variant="h2" style={styles.heading}>
            Nueva Tarea
          </Typography>
          <Typography variant="body" color="#64748B" style={styles.subheading}>
            Ingresa los datos para registrar una nueva tarea en tu lista.
          </Typography>

          <Input
            label="Título *"
            placeholder="Ej: Revisar integración con Cognito"
            value={title}
            onChangeText={setTitle}
          />

          <View style={{ marginTop: 12 }}>
            <Input
              label="Descripción (Opcional)"
              placeholder="Detalles adicionales de la tarea..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.buttonRow}>
            <Button
              title="Cancelar"
              variant="outline"
              onPress={handleCancel}
              style={{ flex: 1, marginRight: 8 }}
            />
            <Button
              title="Guardar Tarea"
              onPress={handleCreate}
              loading={isLoading}
              style={{ flex: 1, marginLeft: 8 }}
            />
          </View>
        </Card>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    flex: 1,
    padding: 16,
    justifyContent: "center",
  },
  card: {
    padding: 20,
  },
  heading: {
    marginBottom: 4,
  },
  subheading: {
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: "row",
    marginTop: 24,
  },
});
