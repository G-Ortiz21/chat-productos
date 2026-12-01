import type { ProductDataSource } from '@/features/chat/data/datasources/ProductDataSource';
import type { ProductRow } from '@/features/chat/data/dto/rows';
import { supabase } from '@/shared/supabase/client';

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
