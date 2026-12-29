import { useCallback, useState } from 'react';
import {
  placeOrder,
  createRazorpayOrder,
  type CheckoutInput,
  type CheckoutResult,
  type RazorpayOrderResult,
} from '../lib/api';
import type { CartEntry } from '../utils/shopLogic';
import type { ProductItem } from '../data/folkData';
import { useOtp } from './useOtp';

export interface CheckoutCustomerDetails {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  billingAddress: Record<string, unknown>;
  shippingAddress: Record<string, unknown>;
}

export interface UseCheckoutReturn {
  checkout: (
    cart: CartEntry[],
    customerDetails: CheckoutCustomerDetails,
  ) => Promise<{ result: CheckoutResult; razorpay: RazorpayOrderResult } | null>;
  placingOrder: boolean;
  error: string | null;
  reset: () => void;
}

/**
 * Hook orchestrating the checkout: placeOrder (with otpToken) → createRazorpayOrder.
 *
 * The otpToken comes from useOtp().token (set after successful OTP verification).
 */
export function useCheckout(): UseCheckoutReturn {
  const { token } = useOtp();
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setError(null);
    setPlacingOrder(false);
  }, []);

  const checkout = useCallback(
    async (cart: CartEntry[], customerDetails: CheckoutCustomerDetails) => {
      if (!token) {
        setError('OTP verification is required before checkout.');
        return null;
      }

      setPlacingOrder(true);
      setError(null);

      try {
        // Map cart items to backend CheckoutInput items
        const items = cart.map((entry) => {
          const product = entry.product as ProductItem & { backendProductId?: string };
          const volumeOption =
            product.volumeOptions?.find((v) => v.value === entry.volumeValue) ??
            product.volumeOptions?.[0];
          return {
            productId: product.backendProductId || product.id,
            variant: product.variant,
            packOption: entry.packOption || 'single',
            packSize: entry.packSize || 1,
            volumeValue: entry.volumeValue || volumeOption?.value || product.volume,
            volumeLabel: entry.volumeLabel || volumeOption?.label || product.volume,
            volumeMultiplier:
              entry.volumeMultiplier ?? volumeOption?.priceMultiplier ?? 1,
            quantity: entry.quantity,
          };
        });

        const input: CheckoutInput = {
          ...customerDetails,
          items,
          otpToken: token,
        };

        // 1. Place order with backend (validates otpToken, pincode, stock, computes GST)
        const result = await placeOrder(input);

        // 2. Create Razorpay order for payment
        const razorpay = await createRazorpayOrder(result.orderId, result.total);

        return { result, razorpay };
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Checkout failed');
        return null;
      } finally {
        setPlacingOrder(false);
      }
    },
    [token]
  );

  return { checkout, placingOrder, error, reset };
}
