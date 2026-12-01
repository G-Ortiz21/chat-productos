import { useCallback, useEffect, useState } from 'react';
import type { Conversation } from '@/features/chat/domain/entities/Conversation';
import { useAuth } from '@/features/auth/presentation/hooks/AuthProvider';
import { container } from '@/shared/di/container';

export function useConversations() {
  const { user, loading: authLoading } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;
    container.getConversations
      .execute(user.id)
      .then((result) => {
        if (!active) return;
        setConversations(result);
        setError(null);
      })
      .catch((e: unknown) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : 'Error al cargar conversaciones.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, authLoading]);

  const reload = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const result = await container.getConversations.execute(user.id);
      setConversations(result);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar conversaciones.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  return {
    conversations: user ? conversations : [],
    loading: authLoading || (!user ? false : loading),
    error,
    reload,
  };
}
