import type { AppUser } from '@/features/auth/domain/entities/AppUser';
import type { AuthRepository } from '@/features/auth/domain/repositories/AuthRepository';

export class SignIn {
  constructor(private repo: AuthRepository) {}

  execute(email: string, password: string): Promise<AppUser> {
    return this.repo.signIn(email, password);
  }
}
