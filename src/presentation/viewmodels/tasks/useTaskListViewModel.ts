import { useState, useEffect, useCallback } from "react";
import { useAuthStore, useTaskStore } from "../../state/stores";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { RootStackParamList } from "../../navigation/types";
import { ScreenNames } from "../../screens/types";

export type TaskListNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  ScreenNames.TaskList
>;

export const useTaskListViewModel = (navigation: TaskListNavigationProp) => {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);

  const { tasks, isLoading, error, fetchTasks, toggleTaskCompleted, deleteTask } =
    useTaskStore();

  const [isRefreshing, setIsRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const userId = user?.userId || "demo-user-id";
      fetchTasks(userId);
    }, [user?.userId, fetchTasks]),
  );

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    const userId = user?.userId || "demo-user-id";
    await fetchTasks(userId);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 400);
  }, [user?.userId, fetchTasks]);

  const handleNavigateToProfile = () => {
    navigation.navigate(ScreenNames.Profile);
  };

  const handleNavigateToCreateTask = () => {
    navigation.navigate(ScreenNames.CreateTask);
  };

  return {
    user,
    tasks,
    isLoading,
    isRefreshing,
    error,
    handleRefresh,
    toggleTaskCompleted,
    deleteTask,
    signOut,
    handleNavigateToProfile,
    handleNavigateToCreateTask,
  };
};
