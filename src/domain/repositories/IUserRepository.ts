import { User } from "../entities/User";

export interface UserProfile extends User {
  displayName?: string;
  createdAt?: string;
}

export interface IUserRepository {
  getUserProfile(userId: string): Promise<UserProfile | null>;
  updateUserProfile(
    userId: string,
    updates: Partial<UserProfile>,
  ): Promise<UserProfile>;
}
