import { IAuthRepository, SignUpResult } from "../../repositories/IAuthRepository";

export class ConfirmSignUpUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(email: string, code: string): Promise<SignUpResult> {
    return this.authRepository.confirmSignUp(email, code);
  }
}
