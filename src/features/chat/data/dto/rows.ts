export type MessageRow = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
};

export type ProductRow = {
  id: string;
  seller_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  created_at: string;
};

// Una relación to-one puede venir como objeto, como arreglo (según cómo
// PostgREST resuelva el embed) o como null si la FK es nula.
type OneOrMany<T> = T | T[] | null;

// Fila devuelta por la consulta de conversaciones (select con relaciones anidadas).
export type ConversationRow = {
  id: string;
  product_id: string | null;
  customer_id: string | null;
  seller_id: string | null;
  created_at: string;
  product: OneOrMany<{
    name: string | null;
    image_url: string | null;
  }>;
  customer: OneOrMany<{
    full_name: string | null;
  }>;
  seller: OneOrMany<{
    full_name: string | null;
  }>;
  // Último mensaje: to-many limitado a 1 (vacío si la conversación no tiene mensajes).
  last_message: OneOrMany<{
    content: string;
    created_at: string;
  }>;
};
