import {
  IUserRepository,
  UserProfile,
} from "../../domain/repositories/IUserRepository";
import { UserModel, toDomainUser } from "../models/UserModel";

export class MockUserRepository implements IUserRepository {
  private profiles: Map<string, UserModel> = new Map();

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    if (!this.profiles.has(userId)) {
      this.profiles.set(userId, {
        user_id: userId,
        email_address: "usuario@ejemplo.com",
        username_handle: "Usuario Demo",
        created_at_timestamp: new Date().toISOString(),
      });
    }

    const model = this.profiles.get(userId);
    if (!model) return null;

    const baseUser = toDomainUser(model);
    return {
      ...baseUser,
      displayName: model.username_handle,
      createdAt: model.created_at_timestamp,
    };
  }

  async updateUserProfile(
    userId: string,
    updates: Partial<UserProfile>,
  ): Promise<UserProfile> {
    const current = await this.getUserProfile(userId);
    const updatedModel: UserModel = {
      user_id: userId,
      email_address: updates.email || current?.email || "usuario@ejemplo.com",
      username_handle: updates.username || current?.username || "Usuario Demo",
      created_at_timestamp: current?.createdAt || new Date().toISOString(),
    };
    this.profiles.set(userId, updatedModel);

    const baseUser = toDomainUser(updatedModel);
    return {
      ...baseUser,
      displayName: updates.displayName || baseUser.username,
      createdAt: updatedModel.created_at_timestamp,
    };
  }
}
