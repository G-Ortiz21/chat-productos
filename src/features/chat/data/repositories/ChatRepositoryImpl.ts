import type { Conversation } from '@/features/chat/domain/entities/Conversation';
import type { Message } from '@/features/chat/domain/entities/Message';
import type { ChatDataSource } from '@/features/chat/data/datasources/ChatDataSource';
import type { ChatRepository } from '@/features/chat/domain/repositories/ChatRepository';
import type { Unsubscribe } from '@/features/auth/domain/repositories/AuthRepository';
import { AppError } from '@/shared/errors/AppError';
import { toMessage } from '@/features/chat/data/mappers/chatMappers';

export class ChatRepositoryImpl implements ChatRepository {
  constructor(private ds: ChatDataSource) {}

  async getConversations(userId: string): Promise<Conversation[]> {
    // El datasource ya devuelve entidades Conversation mapeadas.
    return await this.ds.fetchConversations(userId);
  }

  async startConversation(productId: string, customerId: string): Promise<Conversation> {
    try {
      return await this.ds.findOrCreateConversation(productId, customerId);
    } catch (error) {
      throw this.translate(error);
    }
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    try {
      const rows = await this.ds.fetchMessages(conversationId);
      return rows.map(toMessage);
    } catch (error) {
      throw this.translate(error);
    }
  }

  subscribeToMessages(conversationId: string, onNew: (m: Message) => void): Unsubscribe {
    return this.ds.listenMessages(conversationId, (row) => {
      const msg = toMessage(row);
      onNew(msg);
    });
  }

  async sendMessage(conversationId: string, senderId: string, content: string): Promise<void> {
    try {
      await this.ds.insertMessage(conversationId, senderId, content);
    } catch (error) {
      throw this.translate(error);
    }
  }

  // Traducción de errores del SDK a AppError.
  private translate(error: unknown): AppError {
    if (error instanceof AppError) return error;

    if (error instanceof Error) {
      const msg = error.message?.toLowerCase() ?? '';

      if (msg.includes('permission denied') || msg.includes('rpc: could not execute function')) {
        return new AppError('PERMISSION', 'No tienes permiso para realizar esta acción.');
      }

      if (msg.includes('network') || msg.includes('fetch failed') || error instanceof TypeError) {
        return new AppError('NETWORK', 'Error de red. Inténtalo de nuevo.');
      }
    }

    return new AppError('UNKNOWN', 'Ocurrió un error inesperado.');
  }
}
