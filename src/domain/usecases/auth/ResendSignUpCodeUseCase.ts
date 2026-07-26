import { IAuthRepository } from "../../repositories/IAuthRepository";

export class ResendSignUpCodeUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(email: string): Promise<void> {
    return this.authRepository.resendSignUpCode(email);
  }
}
