import type { AuthRepository } from '@/features/auth/domain/repositories/AuthRepository';

export class SignOut {
  constructor(private repo: AuthRepository) {}

  execute(): Promise<void> {
    return this.repo.signOut();
  }
}
