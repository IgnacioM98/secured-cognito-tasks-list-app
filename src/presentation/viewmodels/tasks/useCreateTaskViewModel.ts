import { useState } from "react";
import { Alert } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../navigation/types";
import { ScreenNames } from "../../screens/types";
import { useAuthStore, useTaskStore } from "../../state/stores";

export type CreateTaskNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  ScreenNames.CreateTask
>;

export const useCreateTaskViewModel = (navigation: CreateTaskNavigationProp) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const user = useAuthStore((state) => state.user);
  const { createTask, fetchTasks, isLoading } = useTaskStore();

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert("Campo obligatorio", "Por favor ingresa un título para la tarea.");
      return;
    }

    try {
      const userId = user?.userId || "demo-user-id";
      await createTask(title.trim(), description.trim(), userId);
      await fetchTasks(userId);
      navigation.goBack();
    } catch (err: any) {
      Alert.alert("Error", err?.message || "No se pudo crear la tarea.");
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return {
    title,
    setTitle,
    description,
    setDescription,
    isLoading,
    handleCreate,
    handleCancel,
  };
};
