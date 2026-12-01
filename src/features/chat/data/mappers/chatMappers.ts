import type { MessageRow, ProductRow, ConversationRow } from '@/features/chat/data/dto/rows';
import type { Message } from '@/features/chat/domain/entities/Message';
import type { Product } from '@/features/chat/domain/entities/Product';
import type { Conversation } from '@/features/chat/domain/entities/Conversation';

export function toMessage(row: MessageRow): Message {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    senderId: row.sender_id,
    content: row.content,
    createdAt: new Date(row.created_at),
  };
}

export function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    sellerId: row.seller_id,
    name: row.name,
    description: row.description,
    price: row.price,
    imageUrl: row.image_url,
  };
}

// Devuelve el primer elemento cuando la relación llega como arreglo; si llega
// como objeto lo devuelve tal cual; null/undefined si no hay relación.
function first<T>(value: T | T[] | null | undefined): T | null {
  if (value == null) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export function toConversation(row: ConversationRow): Conversation {
  const product = first(row.product);
  const customer = first(row.customer);
  const seller = first(row.seller);
  const lastMessage = first(row.last_message);

  return {
    id: row.id,
    productId: row.product_id ?? '',
    productName: product?.name ?? '',
    productImageUrl: product?.image_url ?? '',
    customerId: row.customer_id ?? '',
    customerName: customer?.full_name ?? '',
    sellerId: row.seller_id ?? '',
    sellerName: seller?.full_name ?? '',
    createdAt: new Date(row.created_at),
    lastMessage: lastMessage?.content,
  };
}
