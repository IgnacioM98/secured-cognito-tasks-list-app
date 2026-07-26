import { Task } from "../../entities/Task";
import { CreateTaskInput, ITaskRepository } from "../../repositories/ITaskRepository";

export class CreateTaskUseCase {
  constructor(private taskRepository: ITaskRepository) {}

  async execute(input: CreateTaskInput): Promise<Task> {
    if (!input.title || input.title.trim() === "") {
      throw new Error("El título de la tarea es obligatorio");
    }
    return this.taskRepository.createTask(input);
  }
}
