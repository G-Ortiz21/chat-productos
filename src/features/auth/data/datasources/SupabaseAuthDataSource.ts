import type { AuthDataSource, ProfileRow } from '@/features/auth/data/datasources/AuthDataSource';
import type { UserRole } from '@/features/auth/domain/entities/UserRole';
import { supabase } from '@/shared/supabase/client';

// El trigger de profiles puede tardar: se reintenta hasta 3 veces con 400 ms.
const PROFILE_FETCH_ATTEMPTS = 3;
const PROFILE_FETCH_DELAY_MS = 400;

export class SupabaseAuthDataSource implements AuthDataSource {
  async signIn(email: string, password: string): Promise<ProfileRow> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const userId = data.user?.id;
    if (!userId) throw new Error('No se pudo iniciar sesión.');

    const profile = await this.fetchProfile(userId);
    if (!profile) throw new Error('No se encontró el perfil del usuario.');
    return profile;
  }

  async signUp(email: string, password: string, fullName: string, role: UserRole): Promise<ProfileRow> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role } },
    });
    if (error) throw error;

    const userId = data.user?.id ?? (await this.getSessionUserId());
    if (!userId) throw new Error('No se pudo completar el registro.');

    return this.fetchProfileWithRetry(userId);
  }

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  async getSessionUserId(): Promise<string | null> {
    const { data } = await supabase.auth.getSession();
    return data.session?.user.id ?? null;
  }

  async fetchProfile(userId: string): Promise<ProfileRow | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role')
      .eq('id', userId)
      .maybeSingle();
    if (error) throw error;
    return data as ProfileRow | null;
  }

  onAuthChange(cb: (userId: string | null) => void): () => void {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      cb(session?.user.id ?? null);
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }

  // Espera a que el trigger cree el perfil tras el signUp.
  private async fetchProfileWithRetry(userId: string): Promise<ProfileRow> {
    for (let attempt = 1; attempt <= PROFILE_FETCH_ATTEMPTS; attempt++) {
      const profile = await this.fetchProfile(userId);
      if (profile) return profile;
      if (attempt < PROFILE_FETCH_ATTEMPTS) {
        await new Promise<void>((resolve) => setTimeout(resolve, PROFILE_FETCH_DELAY_MS));
      }
    }
    throw new Error('No se pudo cargar el perfil tras el registro.');
  }
}
