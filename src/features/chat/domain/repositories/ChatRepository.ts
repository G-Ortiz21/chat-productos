import type { Unsubscribe } from '@/features/auth/domain/repositories/AuthRepository';
import type { Conversation } from '@/features/chat/domain/entities/Conversation';
import type { Message } from '@/features/chat/domain/entities/Message';

export interface ChatRepository {
  getConversations(userId: string): Promise<Conversation[]>;
  startConversation(productId: string, customerId: string): Promise<Conversation>;
  getMessages(conversationId: string): Promise<Message[]>;
  subscribeToMessages(conversationId: string, onNew: (m: Message) => void): Unsubscribe;
  sendMessage(conversationId: string, senderId: string, content: string): Promise<void>;
}
