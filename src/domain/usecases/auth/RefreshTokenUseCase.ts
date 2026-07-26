import { AuthTokens, IAuthRepository } from "../../repositories/IAuthRepository";

export class RefreshTokenUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(forceRefresh: boolean = true): Promise<AuthTokens | null> {
    return this.authRepository.refreshTokens(forceRefresh);
  }
}
