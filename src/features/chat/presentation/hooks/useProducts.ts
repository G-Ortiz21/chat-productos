import { useCallback, useEffect, useState } from 'react';
import type { Product } from '@/features/chat/domain/entities/Product';
import { container } from '@/shared/di/container';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    container.getProducts
      .execute()
      .then((result) => {
        if (!active) return;
        setProducts(result);
        setError(null);
      })
      .catch((e: unknown) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : 'Error al cargar productos.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const result = await container.getProducts.execute();
      setProducts(result);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar productos.');
    } finally {
      setLoading(false);
    }
  }, []);

  return { products, loading, error, reload };
}
