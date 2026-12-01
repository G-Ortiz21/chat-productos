import type { UserRole } from '@/features/auth/domain/entities/UserRole';

export type AppUser = {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: UserRole;
};
