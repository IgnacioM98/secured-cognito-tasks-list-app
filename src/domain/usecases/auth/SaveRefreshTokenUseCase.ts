import { IAuthRepository } from "../../repositories/IAuthRepository";

export class SaveRefreshTokenUseCase {
  // Private to avoid external access to this method
  constructor(private authRepository: IAuthRepository) {}

  async execute(refreshToken: string): Promise<void> {
    return this.authRepository.saveRefreshToken(refreshToken);
  }
}
