import { useCallback, useMemo, useState } from 'react';
import { CartContext, type CartContextType } from './useCart';
import type { ProductItem } from '../data/folkData';
import type { CartEntry } from '../utils/shopLogic';
import { addItemToCart, getCartTotals, updateCartQuantity } from '../utils/shopLogic';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartEntry[]>([]);

  const addToCart = useCallback(
    (
      product: ProductItem,
      quantity = 1,
      packInfo?: {
        packSize?: number;
        packOption?: string;
        volumeValue?: string;
        volumeLabel?: string;
        volumeMultiplier?: number;
      }
    ) => {
      setCart((prev) => addItemToCart(prev, product, quantity, packInfo));
    },
    []
  );

  const updateQuantity = useCallback(
    (productId: string, nextQty: number) => {
      setCart((prev) => updateCartQuantity(prev, productId, nextQty));
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      setCart((prev) => updateCartQuantity(prev, productId, 0));
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const totals = getCartTotals(cart);
  const itemCount = totals.itemCount;

  const value: CartContextType = useMemo(
    () => ({ cart, itemCount, addToCart, updateQuantity, removeFromCart, clearCart }),
    [cart, itemCount, addToCart, updateQuantity, removeFromCart, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
