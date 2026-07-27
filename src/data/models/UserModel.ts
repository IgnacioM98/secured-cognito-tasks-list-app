import { User } from "../../domain/entities/User";

export interface UserModel {
  userId: string;
  emailAddress: string;
  usernameHandle?: string;
  createdAtTimestamp?: string;
}

export function toDomainUser(model: UserModel): User {
  return {
    userId: model.userId,
    email: model.emailAddress,
    username: model.usernameHandle,
  };
}

export function toUserModel(user: User): UserModel {
  return {
    userId: user.userId,
    emailAddress: user.email,
    usernameHandle: user.username,
  };
}
