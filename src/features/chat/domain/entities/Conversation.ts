export type Conversation = {
  readonly id: string;
  readonly productId: string;
  readonly productName: string;
  readonly productImageUrl: string;
  readonly customerId: string;
  readonly customerName: string;
  readonly sellerId: string;
  readonly sellerName: string;
  readonly createdAt: Date;
  readonly lastMessage?: string;
};
