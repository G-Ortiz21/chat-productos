import type { ChatRepository } from '@/features/chat/domain/repositories/ChatRepository';

const MAX_MESSAGE_LENGTH = 1000;

export class SendMessage {
  constructor(private repo: ChatRepository) {}

  async execute(conversationId: string, senderId: string, content: string): Promise<void> {
    const trimmed = content.trim();

    // No se envía nada si el contenido queda vacío.
    if (trimmed.length === 0) return;

    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      throw new Error('El mensaje no puede superar los 1000 caracteres.');
    }

    await this.repo.sendMessage(conversationId, senderId, trimmed);
  }
}
