import {
  AppwriteException,
  ID,
  Permission,
  Role,
  type Models,
} from 'react-native-appwrite';
import type {
  AuthDataSource,
  ProfileRow,
} from '@/features/auth/data/datasources/AuthDataSource';
import type { UserRole } from '@/features/auth/domain/entities/UserRole';
import { AppError } from '@/shared/errors/AppError';
import {
  account,
  APPWRITE_PROFILES_TABLE_ID,
  APPWRITE_DATABASE_ID,
  tablesDB,
} from '@/shared/appwrite/client';

type ProfileRecord = Models.Row & {
  email: string | null;
  full_name: string | null;
  role: UserRole | null;
};

type AuthOperation = 'signIn' | 'signUp' | 'general';

function normalizeAuthError(error: unknown, operation: AuthOperation): Error {
  if (error instanceof AppwriteException) {
    if (
      operation === 'signIn' &&
      (error.code === 401 || error.type === 'user_invalid_credentials')
    ) {
      return new AppError('AUTH_INVALID_CREDENTIALS', 'Email o contraseña incorrectos.');
    }

    if (
      operation === 'signUp' &&
      (error.code === 409 || error.type === 'user_already_exists')
    ) {
      return new AppError('AUTH_EMAIL_IN_USE', 'Ese email ya está registrado.');
    }

    if (error.code === 401 || error.code === 403) {
      return new AppError('PERMISSION', 'No tienes permiso para realizar esta acción.');
    }
  }

  if (
    error instanceof TypeError ||
    (error instanceof Error && /network|fetch failed/i.test(error.message))
  ) {
    return new AppError('NETWORK', 'No se pudo conectar con Appwrite. Revisa tu conexión.');
  }

  return error instanceof Error ? error : new Error('Error inesperado de Appwrite.');
}

function toProfileRow(row: ProfileRecord): ProfileRow {
  if (
    typeof row.email !== 'string' ||
    typeof row.full_name !== 'string' ||
    (row.role !== 'seller' && row.role !== 'customer')
  ) {
    throw new Error(`El perfil Appwrite ${row.$id} tiene columnas obligatorias inválidas.`);
  }

  return {
    id: row.$id,
    email: row.email,
    full_name: row.full_name,
    role: row.role,
  };
}

export class AppwriteAuthDataSource implements AuthDataSource {
  private readonly authListeners = new Set<(userId: string | null) => void>();
  private authRevision = 0;

  async signUp(
    email: string,
    password: string,
    fullName: string,
    role: UserRole,
  ): Promise<ProfileRow> {
    let user: Models.User;
    try {
      user = await account.create({
        userId: ID.unique(),
        email,
        password,
        name: fullName,
      });
    } catch (error) {
      throw normalizeAuthError(error, 'signUp');
    }

    try {
      await account.createEmailPasswordSession({ email, password });
    } catch (error) {
      throw normalizeAuthError(error, 'general');
    }

    let profile: ProfileRecord;
    try {
      profile = await tablesDB.createRow<ProfileRecord>({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: APPWRITE_PROFILES_TABLE_ID,
        rowId: user.$id,
        data: {
          email: user.email,
          full_name: fullName,
          role,
        },
        permissions: [
          Permission.update(Role.user(user.$id)),
          Permission.delete(Role.user(user.$id)),
        ],
      });
    } catch (error) {
      throw normalizeAuthError(error, 'general');
    }

    this.emitAuthChange(user.$id);
    return toProfileRow(profile);
  }

  async signIn(email: string, password: string): Promise<ProfileRow> {
    try {
      await account.createEmailPasswordSession({ email, password });
    } catch (error) {
      throw normalizeAuthError(error, 'signIn');
    }

    let user: Models.User;
    try {
      user = await account.get();
    } catch (error) {
      throw normalizeAuthError(error, 'general');
    }

    const profile = await this.fetchProfile(user.$id);
    if (!profile) {
      throw new Error('No se encontró el perfil del usuario en Appwrite.');
    }

    this.emitAuthChange(user.$id);
    return profile;
  }

  async signOut(): Promise<void> {
    try {
      await account.deleteSession({ sessionId: 'current' });
    } catch (error) {
      throw normalizeAuthError(error, 'general');
    }

    this.emitAuthChange(null);
  }

  async getSessionUserId(): Promise<string | null> {
    try {
      const user = await account.get();
      return user.$id;
    } catch (error) {
      if (error instanceof AppwriteException && error.code === 401) {
        return null;
      }

      throw normalizeAuthError(error, 'general');
    }
  }

  async fetchProfile(userId: string): Promise<ProfileRow | null> {
    try {
      const row = await tablesDB.getRow<ProfileRecord>({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: APPWRITE_PROFILES_TABLE_ID,
        rowId: userId,
      });
      return toProfileRow(row);
    } catch (error) {
      if (error instanceof AppwriteException && error.code === 404) {
        return null;
      }

      throw normalizeAuthError(error, 'general');
    }
  }

  onAuthChange(cb: (userId: string | null) => void): () => void {
    this.authListeners.add(cb);
    const initialRevision = this.authRevision;

    void this.getSessionUserId().then(
      (userId) => {
        if (initialRevision === this.authRevision && this.authListeners.has(cb)) {
          cb(userId);
        }
      },
      (error: unknown) => {
        if (this.authListeners.has(cb)) {
          console.error('No se pudo leer el estado inicial de autenticación de Appwrite.', error);
        }
      },
    );

    return () => {
      this.authListeners.delete(cb);
    };
  }

  private emitAuthChange(userId: string | null): void {
    this.authRevision += 1;
    for (const listener of this.authListeners) {
      listener(userId);
    }
  }
}
