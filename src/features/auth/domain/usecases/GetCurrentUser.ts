import type { AppUser } from '@/features/auth/domain/entities/AppUser';
import type { AuthRepository } from '@/features/auth/domain/repositories/AuthRepository';

export class GetCurrentUser {
  constructor(private repo: AuthRepository) {}

  execute(): Promise<AppUser | null> {
    return this.repo.getCurrentUser();
  }
}
