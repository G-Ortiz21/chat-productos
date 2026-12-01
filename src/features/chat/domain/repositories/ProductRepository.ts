import type { Product } from '@/features/chat/domain/entities/Product';

export interface ProductRepository {
  getProducts(): Promise<Product[]>;
}
