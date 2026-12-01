import type { ProfileRow } from '@/features/auth/data/datasources/AuthDataSource';
import type { AppUser } from '@/features/auth/domain/entities/AppUser';

// Convierte la fila snake_case de profiles en la entidad AppUser.
export function toAppUser(row: ProfileRow): AppUser {
  return {
    id: row.id,
    email: row.email,
    name: row.full_name,
    role: row.role,
  };
}
