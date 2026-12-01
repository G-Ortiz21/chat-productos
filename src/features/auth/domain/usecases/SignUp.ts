import type { AppUser } from '@/features/auth/domain/entities/AppUser';
import type { UserRole } from '@/features/auth/domain/entities/UserRole';
import type { AuthRepository } from '@/features/auth/domain/repositories/AuthRepository';

export class SignUp {
  constructor(private repo: AuthRepository) {}

  execute(email: string, password: string, name: string, role: UserRole): Promise<AppUser> {
    // Validaciones antes de delegar en el repositorio.
    if (!email.includes('@')) {
      throw new Error('El email debe incluir una arroba (@).');
    }
    if (password.length < 6) {
      throw new Error('La contraseña debe tener al menos 6 caracteres.');
    }
    if (name.trim().length === 0) {
      throw new Error('El nombre no puede estar vacío.');
    }
    return this.repo.signUp(email, password, name, role);
  }
}
