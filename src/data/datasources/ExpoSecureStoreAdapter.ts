import { KeyValueStorageInterface } from "aws-amplify/utils";
import * as SecureStore from "expo-secure-store";
import { ENV } from "../../constants";

export class ExpoSecureStoreAdapter implements KeyValueStorageInterface {
  async getItem(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.error(`[ExpoSecureStoreAdapter] Error saving item key "${key}":`, error);
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error(`[ExpoSecureStoreAdapter] Error removing item key "${key}":`, error);
    }
  }

  async clear(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync("refresh_token");
      await SecureStore.deleteItemAsync(
        `CognitoIdentityServiceProvider.${ENV.COGNITO_CLIENT_ID}.LastAuthUser`,
      );
    } catch {}
  }
}

export const expoSecureStoreAdapter = new ExpoSecureStoreAdapter();
