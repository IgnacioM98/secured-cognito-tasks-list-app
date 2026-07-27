import { IAuthRepository } from "../../repositories/IAuthRepository";

export class SignInWithSocialUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(provider: "Google" | "Apple"): Promise<void> {
    return this.authRepository.signInWithSocialProvider(provider);
  }
}
