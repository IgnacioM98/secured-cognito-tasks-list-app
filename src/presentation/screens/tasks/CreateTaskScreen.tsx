import { View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";
import { ScreenNames } from "../types";
import { useCreateTaskViewModel } from "../../viewmodels/tasks/useCreateTaskViewModel";
import { Button, Input, Card, Typography, Header, colors } from "@mytest/ui";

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
      <Header title="Nueva Tarea" onBack={handleCancel} />
      <View style={styles.container}>
        <Card style={styles.card}>
          <Typography variant="h2" style={styles.heading}>
            Nueva Tarea
          </Typography>
          <Typography
            variant="body"
            color={colors.textSecondary}
            style={styles.subheading}
          >
            Ingresa la información de la nueva tarea que deseas crear.
          </Typography>

          <Input
            testID="task-title-input"
            label="Título *"
            placeholder="Ej: Comprar pan"
            value={title}
            onChangeText={setTitle}
          />

          <View style={{ marginTop: 12 }}>
            <Input
              testID="task-desc-input"
              label="Descripción (Opcional)"
              placeholder="Panadería, supermercado, etc"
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
              testID="save-task-button"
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
    backgroundColor: colors.background,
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
