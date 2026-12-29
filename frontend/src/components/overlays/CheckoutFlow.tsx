import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useCheckout } from '../../hooks/useCheckout';
import { CheckoutDetails } from './CheckoutDetails';
import { OtpModal } from './OtpModal';
import type { CartEntry } from '../../utils/shopLogic';

interface CheckoutFlowProps {
  cart: CartEntry[];
  onClose: () => void;
}

export function CheckoutFlow({ cart, onClose }: CheckoutFlowProps) {
  const razorpayScriptRef = useRef<HTMLScriptElement | null>(null);
  const {
    checkout,
    error: checkoutError,
    reset: resetCheckout,
  } = useCheckout();

  const [stage, setStage] = useState<'idle' | 'details' | 'otp' | 'payment' | 'confirmed' | 'error'>('details');
  const [details, setDetails] = useState<{
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    billingAddress: Record<string, unknown>;
    shippingAddress: Record<string, unknown>;
  } | null>(null);
  const [orderResult, setOrderResult] = useState<{ orderId: string; orderNumber: string; total: number } | null>(null);
  const [razorpayOrder, setRazorpayOrder] = useState<{
    razorpayOrderId: string;
    amount: number; // paise
    currency: string;
    keyId: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submitDetails = useCallback((d: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    billingAddress: Record<string, unknown>;
    shippingAddress: Record<string, unknown>;
  }) => {
    setDetails(d);
    setStage('otp');
    setError(null);
  }, []);

  const handleOtpVerified = useCallback(async () => {
    if (!details) {
      setError('Customer details are required.');
      setStage('idle');
      return;
    }

    setStage('payment');
    setError(null);

    try {
      const result = await checkout(cart, details);
      if (result) {
        setOrderResult({
          orderId: result.result.orderId,
          orderNumber: result.result.orderNumber,
          total: result.result.total,
        });
        setRazorpayOrder(result.razorpay);
        // Stay on 'payment' — Razorpay SDK useEffect will open checkout
      } else if (checkoutError) {
        setError(checkoutError);
        setStage('error');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
      setStage('error');
    }
  }, [cart, checkout, details, checkoutError]);

  const reset = useCallback(() => {
    setStage('idle');
    setDetails(null);
    setOrderResult(null);
    setRazorpayOrder(null);
    setError(null);
    resetCheckout();
  }, [resetCheckout]);

  // Load Razorpay SDK when entering payment stage
  useEffect(() => {
    if (stage !== 'payment' || !razorpayOrder) return;

    if (razorpayScriptRef.current) return; // already loaded

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => {
      const options: any = {
        key: razorpayOrder.keyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        order_id: razorpayOrder.razorpayOrderId,
        name: 'Bloomonade',
        description: 'Flower-crafted lemonade order',
        image: '/src/assets/images/hero_bottles_wordmark_1797085410334.jpg',
        handler: (_response: any) => {
          // Razorpay payment success — backend webhook is source of truth for marking paid
          setStage('confirmed');
          if (orderResult) setOrderResult(orderResult);
        },
        modal: {
          ondismiss: () => {
            // User closed Razorpay without completing payment
            reset();
          },
        },
        prefill: {
          name: details?.customerName ?? '',
          email: details?.customerEmail ?? '',
          contact: details?.customerPhone ?? '',
        },
        theme: { color: '#3D8A9C' },
      };
      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();
    };
    script.onerror = () => {
      setError('Failed to load Razorpay checkout.');
      setStage('error');
    };
    razorpayScriptRef.current = script;
    document.body.appendChild(script);

    return () => {
      razorpayScriptRef.current = null;
    };
  }, [stage, razorpayOrder, details, orderResult, reset]);

  return (
    <>
      {stage === 'details' && (
        <CheckoutDetails
          open
          onClose={() => {
            reset();
            onClose();
          }}
          onSubmit={submitDetails}
        />
      )}

      {stage === 'otp' && (
        <OtpModal
          open
          onClose={() => {
            reset();
            onClose();
          }}
          onVerified={handleOtpVerified}
          initialEmail={details?.customerEmail ?? undefined}
        />
      )}

      {/* Order Confirmation */}
      {stage === 'confirmed' && orderResult && (
        <>
          <div
            onClick={() => {
              reset();
              onClose();
            }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]"
          />
          <div className="fixed inset-0 z-50 flex justify-center items-center" style={{ height: '100svh' }}>
            <div className="w-full max-w-[400px] bg-white text-[#111111] flex flex-col shadow-2xl animate-drawer-in">
              <div className="px-6 py-6 bg-[#3D8A9C] text-white">
                <h2 className="font-bold text-[20px] text-center">Order Confirmed</h2>
              </div>
              <div className="px-6 py-6 text-center space-y-4">
                <div className="w-16 h-16 bg-[#3B8D67]/12 rounded-full flex items-center justify-center mx-auto text-[#235D43]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-[18px]">Thank you for your order!</h3>
                <p className="text-[13px] text-[#111111]/75">
                  Order <span className="font-bold">{orderResult.orderNumber}</span> placed successfully. Total:
                  ₹{(orderResult.total / 100).toFixed(2)}
                </p>
                <p className="text-[12px] text-[#111111]/60">
                  Payment is being processed. Track your order using the order number above.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    onClose();
                  }}
                  className="w-full py-3.5 rounded-full bg-[#3D8A9C] text-white text-[14px] font-semibold hover:bg-[#2E8E99] transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Payment Processing Error */}
      {stage === 'error' && error && (
        <>
          <div
            onClick={() => {
              reset();
            }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]"
          />
          <div className="fixed inset-0 z-50 flex justify-center items-center" style={{ height: '100svh' }}>
            <div className="w-full max-w-[400px] bg-white text-[#111111] flex flex-col shadow-2xl animate-drawer-in">
              <div className="px-6 py-6 bg-[#DC8638]/12 text-[#9A3412]">
                <h2 className="font-bold text-[20px] text-center">Checkout Error</h2>
              </div>
              <div className="px-6 py-6 text-center space-y-4">
                <p className="text-[13px] text-[#111111]/85">{error}</p>
                <button
                  type="button"
                  onClick={() => reset()}
                  className="w-full py-3.5 rounded-full bg-[#111111] text-white text-[14px] font-semibold hover:bg-[#3D8A9C] transition-colors cursor-pointer"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default CheckoutFlow;
