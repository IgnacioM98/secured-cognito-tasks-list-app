import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task } from "../../domain/entities/Task";
import {
  CreateTaskInput,
  ITaskRepository,
} from "../../domain/repositories/ITaskRepository";
import { TaskModel, toDomainTask } from "../models/TaskModel";

const TASKS_CACHE_KEY = "@tasks_cache_v1";

export class MockTaskRepository implements ITaskRepository {
  private tasks: TaskModel[] = [
    {
      taskId: "1",
      titleText: "Peter Parker",
      descriptionText: "Lorem ipsum dolor sit amet, consectetur adipiscing elit",
      isCompleted: true,
      createdAtIso: new Date().toISOString(),
      ownerUserId: "demo-user-id",
    },
    {
      taskId: "2",
      titleText: "Bruce Banner",
      descriptionText:
        "Nunc tincidunt tristique nibh. Vivamus hendrerit, sapien a scelerisque suscipit, risus ligula aliquam neque, et feugiat nulla ipsum fermentum ante",
      isCompleted: false,
      createdAtIso: new Date().toISOString(),
      ownerUserId: "demo-user-id",
    },
  ];

  private isLoadedFromCache = false;

  private async loadFromCache(): Promise<void> {
    if (this.isLoadedFromCache) return;
    try {
      const cached = await AsyncStorage.getItem(TASKS_CACHE_KEY);
      if (cached) {
        const parsed: TaskModel[] = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.tasks = parsed;
        }
      }
    } catch {
      // Fallback to initial seed tasks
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
    const newModel: TaskModel = {
      taskId: `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      titleText: input.title,
      descriptionText: input.description,
      isCompleted: false,
      createdAtIso: new Date().toISOString(),
      ownerUserId: input.userId || "demo-user-id",
    };
    this.tasks.unshift(newModel);
    await this.saveToCache();
    return toDomainTask(newModel);
  }

  async toggleTaskCompleted(id: string): Promise<Task> {
    await this.loadFromCache();
    const taskIndex = this.tasks.findIndex((t) => t.taskId === id);
    if (taskIndex === -1) {
      throw new Error(`Tarea con id ${id} no encontrada`);
    }

    const updatedModel = {
      ...this.tasks[taskIndex],
      isCompleted: !this.tasks[taskIndex].isCompleted,
    };
    this.tasks[taskIndex] = updatedModel;
    await this.saveToCache();
    return toDomainTask(updatedModel);
  }

  async deleteTask(id: string): Promise<void> {
    await this.loadFromCache();
    this.tasks = this.tasks.filter((t) => t.taskId !== id);
    await this.saveToCache();
  }
}
