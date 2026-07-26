import { ISecureStorageRepository } from "../../repositories/ISecureStorageRepository";

export class GetSecureItemUseCase {
  constructor(private storageRepository: ISecureStorageRepository) {}

  async execute(key: string): Promise<string | null> {
    return this.storageRepository.getItem(key);
  }
}
