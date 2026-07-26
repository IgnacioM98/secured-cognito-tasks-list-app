import { Task } from "../../domain/entities/Task";
import {
  CreateTaskInput,
  ITaskRepository,
} from "../../domain/repositories/ITaskRepository";
import { TaskModel, toDomainTask } from "../models/TaskModel";

export class MockTaskRepository implements ITaskRepository {
  private tasks: TaskModel[] = [
    {
      task_id: "1",
      title_text: "Peter Parker",
      description_text:
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit",
      is_completed: true,
      created_at_iso: new Date().toISOString(),
      owner_user_id: "demo-user-id",
    },
    {
      task_id: "2",
      title_text: "Bruce Banner",
      description_text:
        "Nunc tincidunt tristique nibh. Vivamus hendrerit, sapien a scelerisque suscipit, risus ligula aliquam neque, et feugiat nulla ipsum fermentum ante",
      is_completed: false,
      created_at_iso: new Date().toISOString(),
      owner_user_id: "demo-user-id",
    },
  ];

  async getTasks(userId: string): Promise<Task[]> {
    const filtered = this.tasks.filter(
      (t) => t.owner_user_id === userId || userId === "demo-user-id",
    );
    return filtered.map(toDomainTask);
  }

  async getTaskById(id: string): Promise<Task | null> {
    const model = this.tasks.find((t) => t.task_id === id);
    return model ? toDomainTask(model) : null;
  }

  async createTask(input: CreateTaskInput): Promise<Task> {
    const newModel: TaskModel = {
      task_id: Date.now().toString(),
      title_text: input.title,
      description_text: input.description,
      is_completed: false,
      created_at_iso: new Date().toISOString(),
      owner_user_id: input.userId,
    };
    this.tasks.unshift(newModel);
    return toDomainTask(newModel);
  }

  async toggleTaskCompleted(id: string): Promise<Task> {
    const taskIndex = this.tasks.findIndex((t) => t.task_id === id);
    if (taskIndex === -1) {
      throw new Error(`Tarea con id ${id} no encontrada`);
    }

    const updatedModel = {
      ...this.tasks[taskIndex],
      is_completed: !this.tasks[taskIndex].is_completed,
    };
    this.tasks[taskIndex] = updatedModel;
    return toDomainTask(updatedModel);
  }

  async deleteTask(id: string): Promise<void> {
    this.tasks = this.tasks.filter((t) => t.task_id !== id);
  }
}
