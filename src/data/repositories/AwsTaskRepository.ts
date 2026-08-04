import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task } from "../../domain/entities/Task";
import {
  CreateTaskInput,
  ITaskRepository,
} from "../../domain/repositories/ITaskRepository";
import { TaskModel, toDomainTask } from "../models/TaskModel";
import { IHttpClient } from "../network/types";

const TASKS_CACHE_KEY = "@tasks_cache_v1";

export class AwsTaskRepository implements ITaskRepository {
  private tasks: TaskModel[] = [];
  private isLoadedFromCache = false;

  constructor(private httpClient: IHttpClient) {}

  private async loadFromCache(): Promise<void> {
    if (this.isLoadedFromCache) return;
    try {
      const cached = await AsyncStorage.getItem(TASKS_CACHE_KEY);
      if (cached) {
        const parsed: TaskModel[] = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          this.tasks = parsed;
        }
      }
    } catch {
      // Fallback
    } finally {
      this.isLoadedFromCache = true;
    }
  }

  private async saveToCache(): Promise<void> {
    try {
      await AsyncStorage.setItem(TASKS_CACHE_KEY, JSON.stringify(this.tasks));
    } catch {
      // Ignore cache write errors
    }
  }

  async getTasks(userId: string): Promise<Task[]> {
    await this.loadFromCache();

    try {
      const response = await this.httpClient.get<TaskModel[]>("/tasks");
      if (response.data && Array.isArray(response.data)) {
        this.tasks = response.data;
        await this.saveToCache();
      }
    } catch (error: any) {
      if (error?.statusCode === 403) {
        throw error;
      }
    }

    const effectiveUserId = userId || "demo-user-id";
    const filtered = this.tasks.filter(
      (t) =>
        t.ownerUserId === effectiveUserId ||
        t.ownerUserId === "demo-user-id" ||
        effectiveUserId === "demo-user-id",
    );
    return filtered.map(toDomainTask);
  }

  async getTaskById(id: string): Promise<Task | null> {
    await this.loadFromCache();
    const model = this.tasks.find((t) => t.taskId === id);
    return model ? toDomainTask(model) : null;
  }

  async createTask(input: CreateTaskInput): Promise<Task> {
    await this.loadFromCache();

    const localModel: TaskModel = {
      taskId: `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      titleText: input.title,
      descriptionText: input.description,
      isCompleted: false,
      createdAtIso: new Date().toISOString(),
      ownerUserId: input.userId || "demo-user-id",
    };

    this.tasks.unshift(localModel);
    await this.saveToCache();

    try {
      const response = await this.httpClient.post<TaskModel>("/tasks", {
        titleText: input.title,
        descriptionText: input.description,
        ownerUserId: input.userId,
        taskId: localModel.taskId,
        isCompleted: false,
      });

      if (response.data && response.data.taskId) {
        const index = this.tasks.findIndex((t) => t.taskId === localModel.taskId);
        if (index !== -1) {
          this.tasks[index] = response.data;
          await this.saveToCache();
          return toDomainTask(response.data);
        }
      }
    } catch (error: any) {
      // Rollback en CUALQUIER error de red o servidor (500, 403, etc)
      this.tasks = this.tasks.filter((t) => t.taskId !== localModel.taskId);
      await this.saveToCache();
      throw error;
    }

    return toDomainTask(localModel);
  }

  async toggleTaskCompleted(id: string): Promise<Task> {
    await this.loadFromCache();
    const index = this.tasks.findIndex((t) => t.taskId === id);
    if (index === -1) {
      throw new Error(`Tarea con id ${id} no encontrada`);
    }

    const updatedLocal = {
      ...this.tasks[index],
      isCompleted: !this.tasks[index].isCompleted,
    };
    this.tasks[index] = updatedLocal;
    await this.saveToCache();

    try {
      const response = await this.httpClient.patch<TaskModel>(`/tasks/${id}`, {
        isCompleted: updatedLocal.isCompleted,
      });
      if (response.data) {
        this.tasks[index] = response.data;
        await this.saveToCache();
        return toDomainTask(response.data);
      }
    } catch (error: any) {
      // Rollback
      this.tasks[index].isCompleted = !updatedLocal.isCompleted;
      await this.saveToCache();
      throw error;
    }

    return toDomainTask(updatedLocal);
  }

  async deleteTask(id: string): Promise<void> {
    await this.loadFromCache();
    const previousTasks = [...this.tasks];
    this.tasks = this.tasks.filter((t) => t.taskId !== id);
    await this.saveToCache();

    try {
      await this.httpClient.delete(`/tasks/${id}`);
    } catch (error: any) {
      // Si recibimos 403 o 404 al borrar, puede que la tarea fuera un "fantasma"
      // (nunca existió en AWS). En ese caso, la dejamos borrada localmente.
      if (error?.statusCode !== 403 && error?.statusCode !== 404) {
        this.tasks = previousTasks;
        await this.saveToCache();
      }
      throw error;
    }
  }
}
