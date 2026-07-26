import {
  View,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { FlashList } from "@shopify/flash-list";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";
import { ScreenNames } from "../types";
import { useTaskListViewModel } from "../../viewmodels/tasks/useTaskListViewModel";
import { Task } from "../../../domain/entities/Task";
import { Button, Card, Typography, Spinner } from "@mytest/ui";

type Props = NativeStackScreenProps<RootStackParamList, ScreenNames.TaskList>;

export const TaskListScreen = ({ navigation }: Props) => {
  const {
    user,
    tasks,
    isLoading,
    error,
    handleRefresh,
    toggleTaskCompleted,
    deleteTask,
    signOut,
    handleNavigateToProfile,
    handleNavigateToCreateTask,
  } = useTaskListViewModel(navigation);

  const renderTaskItem = ({ item }: { item: Task }) => (
    <Card style={styles.taskCard}>
      <View style={styles.taskContent}>
        <TouchableOpacity
          style={[styles.checkbox, item.completed && styles.checkboxCompleted]}
          onPress={() => toggleTaskCompleted(item.id)}
          activeOpacity={0.7}
        >
          {item.completed && (
            <Typography variant="caption" style={styles.checkmarkText}>
              ✓
            </Typography>
          )}
        </TouchableOpacity>

        <View style={styles.taskDetails}>
          <Typography
            variant="body"
            style={item.completed ? styles.titleCompleted : styles.titleActive}
          >
            {item.title}
          </Typography>

          {!!item.description && (
            <Typography variant="caption" color="#64748B" style={styles.taskDescription}>
              {item.description}
            </Typography>
          )}
        </View>

        <TouchableOpacity
          onPress={() => deleteTask(item.id)}
          style={styles.deleteButton}
          activeOpacity={0.7}
        >
          <Typography variant="caption" style={styles.deleteText}>
            🗑️
          </Typography>
        </TouchableOpacity>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {/* Header Bar */}
        <View style={styles.header}>
          <View>
            <Typography variant="h2">Mis Tareas</Typography>
            <Typography variant="caption" color="#64748B">
              {user?.email || "Usuario autenticado"}
            </Typography>
          </View>
          <View style={styles.headerActions}>
            <Button
              title="Perfil"
              variant="outline"
              onPress={handleNavigateToProfile}
            />
            <Button
              title="Salir"
              variant="secondary"
              onPress={signOut}
              style={{ marginLeft: 8 }}
            />
          </View>
        </View>

        {/* Permission / AuthZ Error Alert Banner */}
        {!!error && (
          <Card style={styles.errorCard}>
            <Typography variant="body" color="#DC2626">
              ⚠️ {error}
            </Typography>
          </Card>
        )}

        {/* Content Section with FlashList */}
        {isLoading && tasks.length === 0 ? (
          <View style={styles.loadingContainer}>
            <Spinner size="large" />
            <Typography variant="body" style={{ marginTop: 12 }}>
              Cargando tareas con FlashList...
            </Typography>
          </View>
        ) : (
          <View style={styles.listContainer}>
            <FlashList
              data={tasks}
              renderItem={renderTaskItem}
              keyExtractor={(item) => item.id}
              onRefresh={handleRefresh}
              refreshing={isLoading}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Typography variant="subtitle" style={{ marginBottom: 8 }}>
                    No tienes tareas pendientes
                  </Typography>
                  <Typography variant="body" color="#64748B" align="center">
                    Toca el botón "+ Nueva Tarea" para crear tu primera tarea.
                  </Typography>
                </View>
              }
            />
          </View>
        )}

        {/* Floating Action Button */}
        <TouchableOpacity
          style={styles.fab}
          onPress={handleNavigateToCreateTask}
          activeOpacity={0.8}
        >
          <Typography variant="h2" style={styles.fabText}>
            +
          </Typography>
        </TouchableOpacity>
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
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  errorCard: {
    marginVertical: 12,
    borderColor: "#EF4444",
    backgroundColor: "#FEF2F2",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContainer: {
    flex: 1,
    paddingTop: 12,
  },
  taskCard: {
    marginBottom: 12,
  },
  taskContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#94A3B8",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  checkboxCompleted: {
    backgroundColor: "#10B981",
    borderColor: "#10B981",
  },
  checkmarkText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  taskDetails: {
    flex: 1,
  },
  titleActive: {
    fontWeight: "600",
    color: "#1E293B",
  },
  titleCompleted: {
    textDecorationLine: "line-through",
    color: "#94A3B8",
  },
  taskDescription: {
    marginTop: 4,
  },
  deleteButton: {
    padding: 8,
  },
  deleteText: {
    fontSize: 18,
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  fabText: {
    color: "#FFFFFF",
    fontSize: 28,
    marginTop: -2,
  },
});
