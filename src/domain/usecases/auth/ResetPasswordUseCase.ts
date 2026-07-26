import { IAuthRepository, ResetPasswordResult } from "../../repositories/IAuthRepository";

export class ResetPasswordUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(email: string): Promise<ResetPasswordResult> {
    return this.authRepository.resetPassword(email);
  }
}
