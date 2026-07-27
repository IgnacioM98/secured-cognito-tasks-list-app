import React, { useCallback } from "react";
import { View, StyleSheet, TouchableOpacity, StatusBar, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";
import { ScreenNames } from "../types";
import { useTaskListViewModel } from "../../viewmodels/tasks/useTaskListViewModel";
import { Task } from "../../../domain/entities/Task";
import { Ionicons } from "@expo/vector-icons";
import { Button, Card, Typography, Spinner, Header, colors } from "@mytest/ui";

import { TaskItem } from "../../components/TaskItem";

type Props = NativeStackScreenProps<RootStackParamList, ScreenNames.TaskList>;

export const TaskListScreen = ({ navigation }: Props) => {
  const {
    user,
    tasks,
    isLoading,
    isRefreshing,
    error,
    handleRefresh,
    toggleTaskCompleted,
    deleteTask,
    signOut,
    handleNavigateToCreateTask,
  } = useTaskListViewModel(navigation);

  const renderTaskItem = useCallback(
    ({ item }: { item: Task }) => (
      <TaskItem
        task={item}
        onToggleComplete={toggleTaskCompleted}
        onDelete={deleteTask}
      />
    ),
    [toggleTaskCompleted, deleteTask],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        <Header
          title="Mis Tareas"
          subtitle={user?.email || undefined}
          rightElement={
            <Button
              variant="ghost"
              size="small"
              onPress={signOut}
              icon={<Ionicons name="log-out-outline" size={22} color={colors.danger} />}
            />
          }
        />

        {!!error && (
          <Card style={styles.errorCard}>
            <Typography variant="body" color={colors.danger}>
              ⚠️ {error}
            </Typography>
          </Card>
        )}

        {isLoading && tasks.length === 0 ? (
          <View style={styles.loadingContainer}>
            <Spinner size="large" />
            <Typography variant="body" style={{ marginTop: 12 }}>
              Cargando tareas...
            </Typography>
          </View>
        ) : (
          <View style={styles.listContainer}>
            <FlatList
              data={tasks}
              renderItem={renderTaskItem}
              keyExtractor={(item) => item.id}
              extraData={tasks}
              onRefresh={handleRefresh}
              refreshing={isRefreshing}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Typography variant="subtitle" style={{ marginBottom: 8 }}>
                    No tienes tareas pendientes
                  </Typography>
                  <Typography variant="body" color={colors.textSecondary} align="center">
                    Toca el botón "+" para crear tu tarea.
                  </Typography>
                </View>
              }
            />
          </View>
        )}

        <TouchableOpacity
          testID="create-task-fab"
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
    backgroundColor: colors.background,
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
    borderBottomColor: colors.border,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  errorCard: {
    marginVertical: 12,
    borderColor: colors.danger,
    backgroundColor: colors.primaryLight,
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
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  fabText: {
    color: colors.white,
    fontSize: 28,
    marginTop: -2,
  },
});
