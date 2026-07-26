import { IUserRepository, UserProfile } from "../../repositories/IUserRepository";

export class GetUserProfileUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(userId: string): Promise<UserProfile | null> {
    return this.userRepository.getUserProfile(userId);
  }
}
