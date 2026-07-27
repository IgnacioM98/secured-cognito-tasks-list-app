import { Task } from "../../domain/entities/Task";

export interface TaskModel {
  taskId: string;
  titleText: string;
  descriptionText?: string;
  isCompleted: boolean;
  createdAtIso: string;
  ownerUserId: string;
}

export function toDomainTask(model: TaskModel): Task {
  return {
    id: model.taskId,
    title: model.titleText,
    description: model.descriptionText,
    completed: model.isCompleted,
    createdAt: model.createdAtIso,
    userId: model.ownerUserId,
  };
}

export function toTaskModel(task: Task): TaskModel {
  return {
    taskId: task.id,
    titleText: task.title,
    descriptionText: task.description,
    isCompleted: task.completed,
    createdAtIso: task.createdAt,
    ownerUserId: task.userId,
  };
}
