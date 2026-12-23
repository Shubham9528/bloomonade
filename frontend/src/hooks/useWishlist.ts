import { createContext, useContext } from 'react';
import type { CanVariant } from '../data/folkData';

export interface WishlistContextType {
  wishlist: Set<CanVariant>;
  toggleWishlist: (variant: CanVariant) => void;
  isInWishlist: (variant: CanVariant) => boolean;
}

export const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return ctx;
}
