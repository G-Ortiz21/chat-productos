import type { Conversation } from '@/features/chat/domain/entities/Conversation';
import type { ChatRepository } from '@/features/chat/domain/repositories/ChatRepository';

export class StartConversation {
  constructor(private repo: ChatRepository) {}

  execute(productId: string, customerId: string): Promise<Conversation> {
    return this.repo.startConversation(productId, customerId);
  }
}
