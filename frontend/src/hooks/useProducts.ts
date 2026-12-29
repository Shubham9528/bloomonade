import { useCallback, useEffect, useState } from 'react';
import { getProducts } from '../lib/api';
import type { ProductItem } from '../data/folkData';
import { TOP_TEN_FLAVOURS, FEATURED_LEMONADES } from '../data/folkData';
import { mergeBackendProducts } from '../lib/productMerge';

export interface UseProductsReturn {
  products: ProductItem[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Fetch the product catalogue from the backend (GET /api/products),
 * merge canonical fields onto folkData presentation items, and fall back
 * to folkData if the backend is unreachable.
 */
export function useProducts(): UseProductsReturn {
  const [products, setProducts] = useState<ProductItem[]>(() =>
    [...TOP_TEN_FLAVOURS, ...FEATURED_LEMONADES]
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const backendProducts = await getProducts();
      const merged = mergeBackendProducts(backendProducts);
      setProducts(merged);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products from backend');
      // products already fall back to folkData (initial state)
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { products, loading, error, refetch: load };
}
