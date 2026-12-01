import type { UserRole } from '@/features/auth/domain/entities/UserRole';

// Fila de la tabla profiles tal cual la devuelve Supabase (snake_case).
export type ProfileRow = {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
};

export interface AuthDataSource {
  signIn(email: string, password: string): Promise<ProfileRow>;
  signUp(email: string, password: string, fullName: string, role: UserRole): Promise<ProfileRow>;
  signOut(): Promise<void>;
  getSessionUserId(): Promise<string | null>;
  fetchProfile(userId: string): Promise<ProfileRow | null>;
  onAuthChange(cb: (userId: string | null) => void): () => void;
}
