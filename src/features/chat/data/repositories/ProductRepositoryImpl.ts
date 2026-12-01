import { AppError } from '@/shared/errors/AppError';
import type { Product } from '@/features/chat/domain/entities/Product';
import type { ProductRepository } from '@/features/chat/domain/repositories/ProductRepository';
import type { ProductDataSource } from '@/features/chat/data/datasources/ProductDataSource';
import { toProduct } from '@/features/chat/data/mappers/chatMappers';

export class ProductRepositoryImpl implements ProductRepository {
  constructor(private ds: ProductDataSource) {}

  async getProducts(): Promise<Product[]> {
    try {
      const rows = await this.ds.fetchProducts();
      return rows.map(toProduct);
    } catch (error) {
      throw this.translate(error as Error);
    }
  }

  private translate(error: unknown): AppError {
    if (error instanceof AppError) return error;

    if (error instanceof Error) {
      const msg = error.message?.toLowerCase() ?? '';

      if (msg.includes('network') || msg.includes('fetch failed')) {
        return new AppError('NETWORK', 'Error de red. Inténtalo de nuevo.');
      }
    }

    return new AppError('UNKNOWN', 'Ocurrió un error inesperado.');
  }
}
