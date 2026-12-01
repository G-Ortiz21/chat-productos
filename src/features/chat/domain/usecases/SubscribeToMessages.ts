import type { Unsubscribe } from '@/features/auth/domain/repositories/AuthRepository';
import type { Message } from '@/features/chat/domain/entities/Message';
import type { ChatRepository } from '@/features/chat/domain/repositories/ChatRepository';

export class SubscribeToMessages {
  constructor(private repo: ChatRepository) {}

  execute(conversationId: string, onNew: (m: Message) => void): Unsubscribe {
    return this.repo.subscribeToMessages(conversationId, onNew);
  }
}
