import { User } from "../../domain/entities/User";

export interface UserModel {
  user_id: string;
  email_address: string;
  username_handle?: string;
  created_at_timestamp?: string;
}

export function toDomainUser(model: UserModel): User {
  return {
    userId: model.user_id,
    email: model.email_address,
    username: model.username_handle,
  };
}

export function toUserModel(user: User): UserModel {
  return {
    user_id: user.userId,
    email_address: user.email,
    username_handle: user.username,
  };
}
