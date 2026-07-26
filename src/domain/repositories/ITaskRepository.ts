import { Task } from "../entities/Task";

export interface CreateTaskInput {
  title: string;
  description?: string;
  userId: string;
}

export interface ITaskRepository {
  getTasks(userId: string): Promise<Task[]>;
  getTaskById(id: string): Promise<Task | null>;
  createTask(input: CreateTaskInput): Promise<Task>;
  toggleTaskCompleted(id: string): Promise<Task>;
  deleteTask(id: string): Promise<void>;
}
