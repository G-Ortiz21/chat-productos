import type { AuthDataSource } from '@/features/auth/data/datasources/AuthDataSource';
import { toAppUser } from '@/features/auth/data/mappers/userMapper';
import type { AppUser } from '@/features/auth/domain/entities/AppUser';
import type { UserRole } from '@/features/auth/domain/entities/UserRole';
import type { AuthRepository, Unsubscribe } from '@/features/auth/domain/repositories/AuthRepository';
import { AppError } from '@/shared/errors/AppError';

export class AuthRepositoryImpl implements AuthRepository {
  constructor(private datasource: AuthDataSource) {}

  async signIn(email: string, password: string): Promise<AppUser> {
    try {
      const row = await this.datasource.signIn(email, password);
      return toAppUser(row);
    } catch (error) {
      throw this.translate(error);
    }
  }

  async signUp(email: string, password: string, name: string, role: UserRole): Promise<AppUser> {
    try {
      const row = await this.datasource.signUp(email, password, name, role);
      return toAppUser(row);
    } catch (error) {
      throw this.translate(error);
    }
  }

  async signOut(): Promise<void> {
    try {
      await this.datasource.signOut();
    } catch (error) {
      throw this.translate(error);
    }
  }

  async getCurrentUser(): Promise<AppUser | null> {
    try {
      const userId = await this.datasource.getSessionUserId();
      if (!userId) return null;
      const row = await this.datasource.fetchProfile(userId);
      return row ? toAppUser(row) : null;
    } catch (error) {
      throw this.translate(error);
    }
  }

  onAuthStateChange(cb: (user: AppUser | null) => void): Unsubscribe {
    return this.datasource.onAuthChange((userId) => {
      if (!userId) {
        cb(null);
        return;
      }
      this.datasource.fetchProfile(userId).then(
        (row) => cb(row ? toAppUser(row) : null),
        () => cb(null),
      );
    });
  }

  // Traduce los errores del SDK de Supabase a AppError con mensaje en español.
  private translate(error: unknown): AppError {
    if (error instanceof AppError) return error;

    if (error instanceof Error) {
      const code = 'code' in error && typeof error.code === 'string' ? error.code : '';

      if (
        code === 'invalid_credentials' ||
        code === 'wrong_password' ||
        error.message.includes('Invalid login credentials')
      ) {
        return new AppError('AUTH_INVALID_CREDENTIALS', 'Email o contraseña incorrectos.');
      }

      if (
        code === 'user_already_exists' ||
        code === 'email_exists' ||
        error.message.includes('already registered')
      ) {
        return new AppError('AUTH_EMAIL_IN_USE', 'Ese email ya está registrado.');
      }

      if (
        error instanceof TypeError ||
        code === 'fetch_failed' ||
        error.message.includes('Network request failed') ||
        error.message.includes('fetch failed')
      ) {
        return new AppError('NETWORK', 'No se pudo conectar con el servidor. Revisa tu conexión.');
      }
    }

    return new AppError('UNKNOWN', 'Ocurrió un error inesperado.');
  }
}
