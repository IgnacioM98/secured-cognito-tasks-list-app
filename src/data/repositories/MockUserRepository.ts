import { IUserRepository, UserProfile } from "../../domain/repositories/IUserRepository";
import { UserModel, toDomainUser } from "../models/UserModel";

export class MockUserRepository implements IUserRepository {
  private profiles: Map<string, UserModel> = new Map();

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    if (!this.profiles.has(userId)) {
      this.profiles.set(userId, {
        userId: userId,
        emailAddress: "usuario@ejemplo.com",
        usernameHandle: "Usuario Demo",
        createdAtTimestamp: new Date().toISOString(),
      });
    }

    const model = this.profiles.get(userId);
    if (!model) return null;

    const baseUser = toDomainUser(model);
    return {
      ...baseUser,
      displayName: model.usernameHandle,
      createdAt: model.createdAtTimestamp,
    };
  }

  async updateUserProfile(
    userId: string,
    updates: Partial<UserProfile>,
  ): Promise<UserProfile> {
    const current = await this.getUserProfile(userId);
    const updatedModel: UserModel = {
      userId: userId,
      emailAddress: updates.email || current?.email || "usuario@ejemplo.com",
      usernameHandle: updates.username || current?.username || "Usuario Demo",
      createdAtTimestamp: current?.createdAt || new Date().toISOString(),
    };
    this.profiles.set(userId, updatedModel);

    const baseUser = toDomainUser(updatedModel);
    return {
      ...baseUser,
      displayName: updates.displayName || baseUser.username,
      createdAt: updatedModel.createdAtTimestamp,
    };
  }
}
