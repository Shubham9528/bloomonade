import { createContext, useContext } from 'react';
import type { ProductItem } from '../data/folkData';
import type { CartEntry } from '../utils/shopLogic';

export interface CartContextType {
  cart: CartEntry[];
  itemCount: number;
  addToCart: (
    product: ProductItem,
    quantity?: number,
    packInfo?: {
      packSize?: number;
      packOption?: string;
      volumeValue?: string;
      volumeLabel?: string;
      volumeMultiplier?: number;
    }
  ) => void;
  updateQuantity: (productId: string, nextQty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
