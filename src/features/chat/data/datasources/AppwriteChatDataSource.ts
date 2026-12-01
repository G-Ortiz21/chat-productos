import {
  AppwriteException,
  Channel,
  ID,
  Permission,
  Query,
  Role,
  type Models,
  type RealtimeSubscription,
} from 'react-native-appwrite';
import type { ChatDataSource } from '@/features/chat/data/datasources/ChatDataSource';
import type {
  ConversationRow,
  MessageRow,
} from '@/features/chat/data/dto/rows';
import type { Conversation } from '@/features/chat/domain/entities/Conversation';
import { toConversation } from '@/features/chat/data/mappers/chatMappers';
import { AppError } from '@/shared/errors/AppError';
import {
  APPWRITE_CONVERSATIONS_TABLE_ID,
  APPWRITE_DATABASE_ID,
  APPWRITE_MESSAGES_TABLE_ID,
  APPWRITE_PROFILES_TABLE_ID,
  APPWRITE_PRODUCTS_TABLE_ID,
  realtime,
  tablesDB,
} from '@/shared/appwrite/client';

type ProductRecord = Models.Row & {
  seller_id: string | null;
  name: string | null;
  description: string | null;
  price: number | null;
  image_url: string | null;
};

type ProfileRecord = Models.Row & {
  full_name: string | null;
};

type ConversationRecord = Models.Row & {
  product_id: string | null;
  customer_id: string | null;
  seller_id: string | null;
  product_name: string | null;
  product_description: string | null;
  product_price: number | null;
  product_image_url: string | null;
  customer_name: string | null;
  seller_name: string | null;
};

type MessageRecord = Models.Row & {
  conversation_id: string | null;
  sender_id: string | null;
  content: string | null;
};

function requiredString(value: string | null, field: string, rowId: string): string {
  if (typeof value !== 'string') {
    throw new Error(`La fila Appwrite ${rowId} no tiene un valor válido en ${field}.`);
  }

  return value;
}

function normalizeChatError(error: unknown): Error {
  if (error instanceof AppwriteException && (error.code === 401 || error.code === 403)) {
    return new AppError('PERMISSION', 'No tienes permiso para acceder a estos datos.');
  }

  if (
    error instanceof TypeError ||
    (error instanceof Error && /network|fetch failed/i.test(error.message))
  ) {
    return new AppError('NETWORK', 'Error de red. Inténtalo de nuevo.');
  }

  return error instanceof Error ? error : new Error('Error inesperado de Appwrite.');
}

function toMessageRow(row: MessageRecord): MessageRow {
  return {
    id: row.$id,
    conversation_id: requiredString(row.conversation_id, 'conversation_id', row.$id),
    sender_id: requiredString(row.sender_id, 'sender_id', row.$id),
    content: requiredString(row.content, 'content', row.$id),
    created_at: row.$createdAt,
  };
}

function toConversationRow(
  row: ConversationRecord,
  lastMessage: MessageRecord | null,
): ConversationRow {
  return {
    id: row.$id,
    product_id: row.product_id,
    customer_id: row.customer_id,
    seller_id: row.seller_id,
    created_at: row.$createdAt,
    product: {
      name: row.product_name,
      image_url: row.product_image_url,
    },
    customer: { full_name: row.customer_name },
    seller: { full_name: row.seller_name },
    last_message: lastMessage
      ? {
          content: requiredString(lastMessage.content, 'content', lastMessage.$id),
          created_at: lastMessage.$createdAt,
        }
      : null,
  };
}

// Durante la migración, la lectura de conversaciones y mensajes queda abierta a Users autenticados.
// La app filtra las filas por participantes, pero ese filtro de cliente no es autorización.
// Para producción, mueve estas lecturas a una Function de servidor que valide los participantes.
export class AppwriteChatDataSource implements ChatDataSource {
  async fetchConversations(userId: string): Promise<Conversation[]> {
    try {
      const result = await tablesDB.listRows<ConversationRecord>({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: APPWRITE_CONVERSATIONS_TABLE_ID,
        queries: [
          Query.or([
            Query.equal('customer_id', userId),
            Query.equal('seller_id', userId),
          ]),
          Query.orderDesc('$createdAt'),
          Query.limit(100),
        ],
      });

      return Promise.all(
        result.rows.map(async (row) => {
          const lastMessage = await this.fetchLatestMessage(row.$id);
          return toConversation(toConversationRow(row, lastMessage));
        }),
      );
    } catch (error) {
      throw normalizeChatError(error);
    }
  }

  async findOrCreateConversation(
    productId: string,
    customerId: string,
  ): Promise<Conversation> {
    try {
      const existing = await this.findExistingConversation(productId, customerId);
      if (existing) {
        return await this.toConversationEntity(existing);
      }

      const product = await this.getProduct(productId);
      const sellerId = requiredString(product.seller_id, 'seller_id', product.$id);
      const [customer, seller] = await Promise.all([
        this.getProfile(customerId),
        this.getProfile(sellerId),
      ]);

      if (typeof product.price !== 'number' || !Number.isFinite(product.price)) {
        throw new Error(`El producto Appwrite ${product.$id} no tiene un precio válido.`);
      }

      const data = {
        product_id: product.$id,
        customer_id: customerId,
        seller_id: sellerId,
        product_name: requiredString(product.name, 'name', product.$id),
        product_description: product.description,
        product_price: product.price,
        product_image_url: product.image_url,
        customer_name: requiredString(customer.full_name, 'full_name', customer.$id),
        seller_name: requiredString(seller.full_name, 'full_name', seller.$id),
      };

      let created: ConversationRecord;
      try {
        created = await tablesDB.createRow<ConversationRecord>({
          databaseId: APPWRITE_DATABASE_ID,
          tableId: APPWRITE_CONVERSATIONS_TABLE_ID,
          rowId: ID.unique(),
          data,
          permissions: [Permission.read(Role.users())],
        });
      } catch (error) {
        if (error instanceof AppwriteException && error.code === 409) {
          const concurrentRow = await this.findExistingConversation(productId, customerId);
          if (concurrentRow) {
            return await this.toConversationEntity(concurrentRow);
          }
        }

        throw normalizeChatError(error);
      }

      return await this.toConversationEntity(created);
    } catch (error) {
      throw normalizeChatError(error);
    }
  }

  async fetchMessages(conversationId: string): Promise<MessageRow[]> {
    try {
      const result = await tablesDB.listRows<MessageRecord>({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: APPWRITE_MESSAGES_TABLE_ID,
        queries: [
          Query.equal('conversation_id', conversationId),
          Query.orderDesc('$createdAt'),
          Query.limit(100),
        ],
      });

      return result.rows.slice().reverse().map(toMessageRow);
    } catch (error) {
      throw normalizeChatError(error);
    }
  }

  listenMessages(conversationId: string, onInsert: (row: MessageRow) => void): () => void {
    let cancelled = false;
    let subscription: RealtimeSubscription | undefined;

    const pendingSubscription = realtime.subscribe<MessageRecord>(
      Channel.tablesdb(APPWRITE_DATABASE_ID)
        .table(APPWRITE_MESSAGES_TABLE_ID)
        .row(),
      (event) => {
        if (
          cancelled ||
          !event.events.some((eventName) => eventName.endsWith('.create')) ||
          event.payload.conversation_id !== conversationId
        ) {
          return;
        }

        onInsert(toMessageRow(event.payload));
      },
    );

    void pendingSubscription
      .then((createdSubscription) => {
        if (cancelled) {
          void createdSubscription.unsubscribe().catch((error: unknown) => {
            console.error('No se pudo cancelar la suscripción Realtime de Appwrite.', error);
          });
          return;
        }

        subscription = createdSubscription;
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          console.error('No se pudo suscribir a los mensajes de Appwrite Realtime.', error);
        }
      });

    return () => {
      cancelled = true;
      if (subscription) {
        void subscription.unsubscribe().catch((error: unknown) => {
          console.error('No se pudo cancelar la suscripción Realtime de Appwrite.', error);
        });
        subscription = undefined;
      }
    };
  }

  async insertMessage(
    conversationId: string,
    senderId: string,
    content: string,
  ): Promise<void> {
    try {
      await tablesDB.createRow<MessageRecord>({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: APPWRITE_MESSAGES_TABLE_ID,
        rowId: ID.unique(),
        data: {
          conversation_id: conversationId,
          sender_id: senderId,
          content,
        },
        permissions: [Permission.read(Role.users())],
      });
    } catch (error) {
      throw normalizeChatError(error);
    }
  }

  private async findExistingConversation(
    productId: string,
    customerId: string,
  ): Promise<ConversationRecord | null> {
    const result = await tablesDB.listRows<ConversationRecord>({
      databaseId: APPWRITE_DATABASE_ID,
      tableId: APPWRITE_CONVERSATIONS_TABLE_ID,
      queries: [
        Query.equal('product_id', productId),
        Query.equal('customer_id', customerId),
        Query.limit(1),
      ],
    });

    return result.rows[0] ?? null;
  }

  private async getProduct(productId: string): Promise<ProductRecord> {
    try {
      return await tablesDB.getRow<ProductRecord>({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: APPWRITE_PRODUCTS_TABLE_ID,
        rowId: productId,
      });
    } catch (error) {
      if (error instanceof AppwriteException && error.code === 404) {
        throw new Error(`No se encontró el producto Appwrite ${productId}.`);
      }

      throw normalizeChatError(error);
    }
  }

  private async getProfile(userId: string): Promise<ProfileRecord> {
    try {
      return await tablesDB.getRow<ProfileRecord>({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: APPWRITE_PROFILES_TABLE_ID,
        rowId: userId,
      });
    } catch (error) {
      if (error instanceof AppwriteException && error.code === 404) {
        throw new Error(`No se encontró el perfil Appwrite ${userId}.`);
      }

      throw normalizeChatError(error);
    }
  }

  private async fetchLatestMessage(conversationId: string): Promise<MessageRecord | null> {
    const result = await tablesDB.listRows<MessageRecord>({
      databaseId: APPWRITE_DATABASE_ID,
      tableId: APPWRITE_MESSAGES_TABLE_ID,
      queries: [
        Query.equal('conversation_id', conversationId),
        Query.orderDesc('$createdAt'),
        Query.limit(1),
      ],
    });

    return result.rows[0] ?? null;
  }

  private async toConversationEntity(row: ConversationRecord): Promise<Conversation> {
    const lastMessage = await this.fetchLatestMessage(row.$id);
    return toConversation(toConversationRow(row, lastMessage));
  }
}
