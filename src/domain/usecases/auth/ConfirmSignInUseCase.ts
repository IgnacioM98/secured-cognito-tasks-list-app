import { IAuthRepository, SignInResult } from "../../repositories/IAuthRepository";

export class ConfirmSignInUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(code: string): Promise<SignInResult> {
    return this.authRepository.confirmSignIn(code);
  }
}
