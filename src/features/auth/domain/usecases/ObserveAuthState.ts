import type { AppUser } from '@/features/auth/domain/entities/AppUser';
import type { AuthRepository, Unsubscribe } from '@/features/auth/domain/repositories/AuthRepository';

export class ObserveAuthState {
  constructor(private repo: AuthRepository) {}

  execute(cb: (user: AppUser | null) => void): Unsubscribe {
    return this.repo.onAuthStateChange(cb);
  }
}
