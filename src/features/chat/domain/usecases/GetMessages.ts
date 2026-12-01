import type { Message } from '@/features/chat/domain/entities/Message';
import type { ChatRepository } from '@/features/chat/domain/repositories/ChatRepository';

export class GetMessages {
  constructor(private repo: ChatRepository) {}

  execute(conversationId: string): Promise<Message[]> {
    return this.repo.getMessages(conversationId);
  }
}
