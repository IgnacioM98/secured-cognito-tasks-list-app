import { AuthTokens, IAuthRepository } from "../../repositories/IAuthRepository";

export class GetTokensUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(): Promise<AuthTokens | null> {
    return this.authRepository.getTokens();
  }
}
