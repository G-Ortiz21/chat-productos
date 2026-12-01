import { MessageRow, ProductRow, ConversationRow } from '@/features/chat/data/dto/rows';
import type { ChatDataSource } from '@/features/chat/data/datasources/ChatDataSource';
import type { ProductDataSource } from '@/features/chat/data/datasources/ProductDataSource';
import type { Conversation } from '@/features/chat/domain/entities/Conversation';
import { supabase } from '@/shared/supabase/client';
import { toConversation } from '@/features/chat/data/mappers/chatMappers';

// Select de conversaciones con producto, participantes y último mensaje.
// Nombres de FK tomados de supabase/schema.sql: al crearlas sin nombre explícito,
// PostgreSQL genera conversations_customer_id_fkey / conversations_seller_id_fkey.
const CONVERSATION_SELECT = `
  *,
  product:products(name, image_url),
  customer:profiles!conversations_customer_id_fkey(full_name),
  seller:profiles!conversations_seller_id_fkey(full_name),
  last_message:messages(content, created_at)
`;

export class SupabaseChatDataSource implements ChatDataSource {
  private channelMap = new Map<string, ReturnType<typeof supabase.channel>>();

  async fetchConversations(userId: string): Promise<Conversation[]> {
    const { data, error } = await supabase
      .from('conversations')
      .select(CONVERSATION_SELECT)
      .or(`customer_id.eq.${userId},seller_id.eq.${userId}`)
      .order('created_at', { ascending: false })
      .order('created_at', { referencedTable: 'last_message', ascending: false })
      .limit(1, { referencedTable: 'last_message' });

    // TEMP-DEBUG
    if (error) {
      console.error('TEMP-DEBUG fetchConversations', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
    }

    if (error) throw error;

    const rows: ConversationRow[] = data ?? [];
    return rows.map(toConversation);
  }

  async findOrCreateConversation(productId: string, customerId: string): Promise<Conversation> {
    const { data: existing, error: e1 } = await supabase
      .from('conversations')
      .select(CONVERSATION_SELECT)
      .eq('product_id', productId)
      .eq('customer_id', customerId)
      .maybeSingle();

    if (e1) throw e1;

    if (existing) {
      const row: ConversationRow = existing;
      return toConversation(row);
    }

    const { data: product, error: e2 } = await supabase
      .from('products')
      .select('seller_id')
      .eq('id', productId)
      .maybeSingle();

    if (e2) throw e2;

    if (!product) throw new Error('Producto no encontrado');

    const { data: newConv, error: e3 } = await supabase
      .from('conversations')
      .insert({
        product_id: productId,
        customer_id: customerId,
        seller_id: product.seller_id,
      })
      .select(CONVERSATION_SELECT)
      .single();

    if (e3) throw e3;

    const row: ConversationRow = newConv;
    return toConversation(row);
  }

  async fetchMessages(conversationId: string): Promise<MessageRow[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data as MessageRow[];
  }

  listenMessages(conversationId: string, onInsert: (row: MessageRow) => void): () => void {
    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const row = payload.new as MessageRow;
          onInsert(row);
        },
      )
      .subscribe();

    this.channelMap.set(conversationId, channel);
    return () => {
      supabase.removeChannel(channel);
      this.channelMap.delete(conversationId);
    };
  }

  async insertMessage(conversationId: string, senderId: string, content: string): Promise<void> {
    const { error } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: senderId,
        content,
      });

    if (error) throw error;
  }
}

export class SupabaseProductDataSource implements ProductDataSource {
  async fetchProducts(): Promise<ProductRow[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as ProductRow[];
  }
}
