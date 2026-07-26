import { IAuthRepository, SignInResult } from "../../repositories/IAuthRepository";

export class SignInUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(email: string, password: string): Promise<SignInResult> {
    return this.authRepository.signIn(email, password);
  }
}
