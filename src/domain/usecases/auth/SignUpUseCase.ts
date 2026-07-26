import { IAuthRepository, SignUpResult } from "../../repositories/IAuthRepository";

export class SignUpUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(email: string, password: string): Promise<SignUpResult> {
    return this.authRepository.signUp(email, password);
  }
}
