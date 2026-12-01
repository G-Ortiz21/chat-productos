import { ProductRow } from '@/features/chat/data/dto/rows';
import type { MessageRow } from '@/features/chat/data/dto/rows';
import type { Conversation } from '@/features/chat/domain/entities/Conversation';

export interface ChatDataSource {
  fetchConversations(userId: string): Promise<Conversation[]>;
  findOrCreateConversation(productId: string, customerId: string): Promise<Conversation>;
  fetchMessages(conversationId: string): Promise<MessageRow[]>;
  listenMessages(conversationId: string, onInsert: (row: MessageRow) => void): () => void;
  insertMessage(conversationId: string, senderId: string, content: string): Promise<void>;
}

export interface ProductDataSource {
  fetchProducts(): Promise<ProductRow[]>;
}
