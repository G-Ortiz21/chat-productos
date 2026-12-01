import type { Conversation } from '@/features/chat/domain/entities/Conversation';
import type { ChatRepository } from '@/features/chat/domain/repositories/ChatRepository';

export class GetConversations {
  constructor(private repo: ChatRepository) {}

  execute(userId: string): Promise<Conversation[]> {
    return this.repo.getConversations(userId);
  }
}
