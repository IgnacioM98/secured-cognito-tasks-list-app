import { ISecureStorageRepository } from "../../repositories/ISecureStorageRepository";

export class SetSecureItemUseCase {
  constructor(private storageRepository: ISecureStorageRepository) {}

  async execute(key: string, value: string): Promise<void> {
    return this.storageRepository.setItem(key, value);
  }
}
