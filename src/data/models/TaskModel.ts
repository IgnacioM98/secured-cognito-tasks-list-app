import { Task } from "../../domain/entities/Task";

export interface TaskModel {
  task_id: string;
  title_text: string;
  description_text?: string;
  is_completed: boolean;
  created_at_iso: string;
  owner_user_id: string;
}

export function toDomainTask(model: TaskModel): Task {
  return {
    id: model.task_id,
    title: model.title_text,
    description: model.description_text,
    completed: model.is_completed,
    createdAt: model.created_at_iso,
    userId: model.owner_user_id,
  };
}

export function toTaskModel(task: Task): TaskModel {
  return {
    task_id: task.id,
    title_text: task.title,
    description_text: task.description,
    is_completed: task.completed,
    created_at_iso: task.createdAt,
    owner_user_id: task.userId,
  };
}
