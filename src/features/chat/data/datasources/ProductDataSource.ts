import type { ProductRow } from '@/features/chat/data/dto/rows';

export interface ProductDataSource {
  fetchProducts(): Promise<ProductRow[]>;
}
