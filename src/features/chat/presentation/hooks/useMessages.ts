import { useCallback, useEffect, useState } from 'react';
import type { Message } from '@/features/chat/domain/entities/Message';
import { useAuth } from '@/features/auth/presentation/hooks/AuthProvider';
import { container } from '@/shared/di/container';

const byCreatedAt = (a: Message, b: Message) =>
  a.createdAt.getTime() - b.createdAt.getTime();

export function useMessages(conversationId: string) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!conversationId) return;
    let active = true;

    // Ambas fuentes (tiempo real e historial) se unen deduplicando por id.
    const merge = (incoming: Message[]) => {
      setMessages((prev) => {
        const unique = new Map<string, Message>();
        prev.forEach((m) => unique.set(m.id, m));
        incoming.forEach((m) => unique.set(m.id, m));
        return Array.from(unique.values()).sort(byCreatedAt);
      });
    };

    // 1. Suscribirse primero.
    const unsubscribe = container.subscribeToMessages.execute(conversationId, (msg) => {
      if (active) merge([msg]);
    });

    // 2. Después cargar el historial.
    container.getMessages
      .execute(conversationId)
      .then((history) => {
        if (!active) return;
        merge(history);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : 'Error al cargar mensajes.');
        setLoading(false);
      });

    // La suscripción se cancela al desmontar.
    return () => {
      active = false;
      unsubscribe();
    };
  }, [conversationId]);

  const send = useCallback(
    async (content: string) => {
      if (!user) return;
      try {
        await container.sendMessage.execute(conversationId, user.id, content);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Error al enviar el mensaje.');
      }
    },
    [conversationId, user],
  );

  return { messages, loading, error, send };
}
