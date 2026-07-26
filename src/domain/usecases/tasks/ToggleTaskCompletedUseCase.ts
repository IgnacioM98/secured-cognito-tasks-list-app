import { Task } from "../../entities/Task";
import { ITaskRepository } from "../../repositories/ITaskRepository";

export class ToggleTaskCompletedUseCase {
  constructor(private taskRepository: ITaskRepository) {}

  async execute(id: string): Promise<Task> {
    return this.taskRepository.toggleTaskCompleted(id);
  }
}
