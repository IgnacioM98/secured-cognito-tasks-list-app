import { ISecureStorageRepository } from "../../repositories/ISecureStorageRepository";

export class DeleteSecureItemUseCase {
  constructor(private storageRepository: ISecureStorageRepository) {}

  async execute(key: string): Promise<void> {
    return this.storageRepository.deleteItem(key);
  }
}
