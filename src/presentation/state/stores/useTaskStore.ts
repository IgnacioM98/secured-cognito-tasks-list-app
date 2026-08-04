import { create } from "zustand";
import { Task } from "../../../domain/entities/Task";
import { AwsTaskRepository } from "../../../data/repositories/AwsTaskRepository";
import { AmplifyAuthRepository } from "../../../data/repositories/AmplifyAuthRepository";
import { AxiosHttpClient } from "../../../data/network/AxiosHttpClient";
import {
  GetTokensUseCase,
  RefreshTokenUseCase,
  SignOutUseCase,
} from "../../../domain/usecases/auth";
import {
  GetTasksUseCase,
  CreateTaskUseCase,
  ToggleTaskCompletedUseCase,
  DeleteTaskUseCase,
} from "../../../domain/usecases/tasks";

const authRepo = new AmplifyAuthRepository();
const getTokensUseCaseAuth = new GetTokensUseCase(authRepo);
const refreshTokenUseCaseAuth = new RefreshTokenUseCase(authRepo);
const signOutUseCaseAuth = new SignOutUseCase(authRepo);

const httpClient = new AxiosHttpClient({
  getTokensUseCase: getTokensUseCaseAuth,
  refreshTokenUseCase: refreshTokenUseCaseAuth,
  signOutUseCase: signOutUseCaseAuth,
});

const taskRepo = new AwsTaskRepository(httpClient);

const getTasksUseCase = new GetTasksUseCase(taskRepo);
const createTaskUseCase = new CreateTaskUseCase(taskRepo);
const toggleTaskCompletedUseCase = new ToggleTaskCompletedUseCase(taskRepo);
const deleteTaskUseCase = new DeleteTaskUseCase(taskRepo);

export interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchTasks: (userId: string) => Promise<void>;
  createTask: (title: string, description?: string, userId?: string) => Promise<Task>;
  toggleTaskCompleted: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,

  fetchTasks: async (userId: string) => {
    try {
      set({ isLoading: true, error: null });
      const tasks = await getTasksUseCase.execute(userId);
      set({ tasks, isLoading: false });
    } catch (err: any) {
      const errorMessage =
        err?.statusCode === 403
          ? "Acceso denegado (403 Forbidden): No posees el scope 'tasks/read' requerido."
          : err?.message || "Error al cargar las tareas";
      set({ isLoading: false, error: errorMessage });
    }
  },

  createTask: async (
    title: string,
    description?: string,
    userId: string = "demo-user-id",
  ) => {
    try {
      set({ isLoading: true, error: null });
      const newTask = await createTaskUseCase.execute({ title, description, userId });
      const freshTasks = await getTasksUseCase.execute(userId);
      set({ tasks: [...freshTasks], isLoading: false });
      return newTask;
    } catch (err: any) {
      set({ isLoading: false, error: err?.message || "Failed to create task" });
      throw err;
    }
  },

  toggleTaskCompleted: async (id: string) => {
    try {
      set({ error: null });
      const updatedTask = await toggleTaskCompletedUseCase.execute(id);
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t)),
      }));
    } catch (err: any) {
      set({ error: err?.message || "Failed to update task" });
      throw err;
    }
  },

  deleteTask: async (id: string) => {
    try {
      set({ error: null });
      await deleteTaskUseCase.execute(id);
      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id),
      }));
    } catch (err: any) {
      set({ error: err?.message || "Failed to delete task" });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));
