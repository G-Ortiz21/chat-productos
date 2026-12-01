import type { AppUser } from '@/features/auth/domain/entities/AppUser';
import type { UserRole } from '@/features/auth/domain/entities/UserRole';

export type Unsubscribe = () => void;

export interface AuthRepository {
  signIn(email: string, password: string): Promise<AppUser>;
  signUp(email: string, password: string, name: string, role: UserRole): Promise<AppUser>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<AppUser | null>;
  onAuthStateChange(cb: (user: AppUser | null) => void): Unsubscribe;
}
