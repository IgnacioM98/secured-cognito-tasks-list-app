import { useEffect } from "react";
import { useAuthStore, useTaskStore } from "../../state/stores";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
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

  useEffect(() => {
    if (user?.userId) {
      fetchTasks(user.userId);
    }
  }, [user?.userId, fetchTasks]);

  const handleRefresh = () => {
    if (user?.userId) {
      fetchTasks(user.userId);
    }
  };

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
    error,
    handleRefresh,
    toggleTaskCompleted,
    deleteTask,
    signOut,
    handleNavigateToProfile,
    handleNavigateToCreateTask,
  };
};
