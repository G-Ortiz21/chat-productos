import { AppwriteException, Query, type Models } from 'react-native-appwrite';
import type { ProductDataSource } from '@/features/chat/data/datasources/ProductDataSource';
import type { ProductRow } from '@/features/chat/data/dto/rows';
import { AppError } from '@/shared/errors/AppError';
import {
  APPWRITE_DATABASE_ID,
  APPWRITE_PRODUCTS_TABLE_ID,
  tablesDB,
} from '@/shared/appwrite/client';

type ProductRecord = Models.Row & {
  seller_id: string | null;
  name: string | null;
  description: string | null;
  price: number | null;
  image_url: string | null;
};

function requiredString(value: string | null, field: string, rowId: string): string {
  if (typeof value !== 'string') {
    throw new Error(`El producto Appwrite ${rowId} no tiene un valor válido en ${field}.`);
  }

  return value;
}

function normalizeProductError(error: unknown): Error {
  if (error instanceof AppwriteException && (error.code === 401 || error.code === 403)) {
    return new AppError('PERMISSION', 'No tienes permiso para leer los productos.');
  }

  if (
    error instanceof TypeError ||
    (error instanceof Error && /network|fetch failed/i.test(error.message))
  ) {
    return new AppError('NETWORK', 'Error de red al leer los productos.');
  }

  return error instanceof Error ? error : new Error('Error inesperado de Appwrite.');
}

// ProductRepositoryImpl conserva AppError y reconoce los errores de red por su mensaje.
export class AppwriteProductDataSource implements ProductDataSource {
  async fetchProducts(): Promise<ProductRow[]> {
    try {
      const result = await tablesDB.listRows<ProductRecord>({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: APPWRITE_PRODUCTS_TABLE_ID,
        queries: [Query.orderDesc('$createdAt'), Query.limit(100)],
      });

      return result.rows.map((row) => {
        if (typeof row.price !== 'number' || !Number.isFinite(row.price)) {
          throw new Error(`El producto Appwrite ${row.$id} no tiene un precio válido.`);
        }

        return {
          id: row.$id,
          seller_id: requiredString(row.seller_id, 'seller_id', row.$id),
          name: requiredString(row.name, 'name', row.$id),
          description: requiredString(row.description, 'description', row.$id),
          price: row.price,
          image_url: requiredString(row.image_url, 'image_url', row.$id),
          created_at: row.$createdAt,
        };
      });
    } catch (error) {
      throw normalizeProductError(error);
    }
  }
}
