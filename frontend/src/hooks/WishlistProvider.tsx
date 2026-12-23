import { useCallback, useMemo, useState } from 'react';
import { WishlistContext, type WishlistContextType } from './useWishlist';
import type { CanVariant } from '../data/folkData';

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlist, setWishlist] = useState<Set<CanVariant>>(new Set());

  const toggleWishlist = useCallback((variant: CanVariant) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      if (next.has(variant)) {
        next.delete(variant);
      } else {
        next.add(variant);
      }
      return next;
    });
  }, []);

  const isInWishlist = useCallback((variant: CanVariant) => wishlist.has(variant), [wishlist]);

  const value: WishlistContextType = useMemo(
    () => ({ wishlist, toggleWishlist, isInWishlist }),
    [wishlist, toggleWishlist, isInWishlist]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
