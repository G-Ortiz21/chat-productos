import type { Product } from '@/features/chat/domain/entities/Product';
import type { ProductRepository } from '@/features/chat/domain/repositories/ProductRepository';

export class GetProducts {
  constructor(private repo: ProductRepository) {}

  execute(): Promise<Product[]> {
    return this.repo.getProducts();
  }
}
