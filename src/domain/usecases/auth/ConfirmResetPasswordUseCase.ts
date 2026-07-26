import { IAuthRepository } from "../../repositories/IAuthRepository";

export class ConfirmResetPasswordUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(email: string, code: string, newPassword: string): Promise<void> {
    return this.authRepository.confirmResetPassword(email, code, newPassword);
  }
}
