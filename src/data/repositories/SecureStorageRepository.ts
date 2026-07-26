import * as SecureStore from "expo-secure-store";
import { ISecureStorageRepository } from "../../domain/repositories/ISecureStorageRepository";

export class SecureStorageRepository implements ISecureStorageRepository {
  async getItem(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error(`[SecureStorageRepository] Error getting key "${key}":`, error);
      return null;
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.error(`[SecureStorageRepository] Error setting key "${key}":`, error);
    }
  }

  async deleteItem(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error(`[SecureStorageRepository] Error deleting key "${key}":`, error);
    }
  }
}
