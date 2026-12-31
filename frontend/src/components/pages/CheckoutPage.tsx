import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, User } from 'lucide-react';
import { useCheckout } from '../../hooks/useCheckout';
import { useOtp } from '../../hooks/useOtp';
import { useCart } from '../../hooks/useCart';
import { getCartTotals } from '../../utils/shopLogic';
import { OtpVerification } from '../overlays/OtpVerification';
import { OrderConfirmed } from '../overlays/OrderConfirmed';
import type { CartEntry } from '../../utils/shopLogic';

interface CheckoutPageProps {
  cart: CartEntry[];
  onBackToBag: () => void;
  onBackHome: () => void;
}

const EMPTY_ADDRESS: Record<string, unknown> = {
  fullName: '',
  street: '',
  area: '',
  city: '',
  state: '',
  pincode: '',
};

export function CheckoutPage({ cart, onBackToBag, onBackHome }: CheckoutPageProps) {
  const { checkout, error: checkoutError, reset: resetCheckout } = useCheckout();
  const { clearCart } = useCart();
  const { setEmail, reset: resetOtp } = useOtp();

  const razorpayScriptRef = useRef<HTMLScriptElement | null>(null);

  const [details, setDetails] = useState<{
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    billingAddress: Record<string, unknown>;
    shippingAddress: Record<string, unknown>;
  } | null>(null);
  const [orderResult, setOrderResult] = useState<{
    orderId: string;
    orderNumber: string;
    total: number;
  } | null>(null);
  const [razorpayOrder, setRazorpayOrder] = useState<{
    razorpayOrderId: string;
    amount: number; // paise
    currency: string;
    keyId: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const [confirmedOpen, setConfirmedOpen] = useState(false);

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    billingAddress: { ...EMPTY_ADDRESS },
    shippingAddress: { ...EMPTY_ADDRESS },
    sameAsBilling: true,
  });

  const totals = getCartTotals(cart);

  const isDetailsValid =
    formData.customerName.length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail) &&
    /^\d{10}$/.test(formData.customerPhone.replace(/\s/g, '')) &&
    String(formData.billingAddress.pincode || '').length === 6 &&
    (formData.sameAsBilling ||
      String(formData.shippingAddress.pincode || '').length === 6);

  const reset = useCallback(() => {
    setDetails(null);
    setOrderResult(null);
    setRazorpayOrder(null);
    setError(null);
    setSubmitting(false);
    setOtpOpen(false);
    setConfirmedOpen(false);
    setFormData({
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      billingAddress: { ...EMPTY_ADDRESS },
      shippingAddress: { ...EMPTY_ADDRESS },
      sameAsBilling: true,
    });
    resetCheckout();
    resetOtp(); // clear OTP state so the next checkout starts fresh
  }, [resetCheckout, resetOtp]);

  const handleInputChange = useCallback(
    (key: string, value: string, nested?: 'billingAddress' | 'shippingAddress') => {
      setFormData((prev) => {
        if (nested) {
          return { ...prev, [nested]: { ...prev[nested], [key]: value } };
        }
        return { ...prev, [key]: value };
      });
    },
    []
  );

  const toggleSameAsBilling = useCallback(() => {
    setFormData((prev) => {
      const next = { ...prev, sameAsBilling: !prev.sameAsBilling };
      if (next.sameAsBilling) {
        next.shippingAddress = { ...prev.billingAddress };
      }
      return next;
    });
  }, []);

  const handleSubmitDetails = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setEmail(formData.customerEmail);
    const shippingAddress = formData.sameAsBilling
      ? { ...formData.billingAddress }
      : formData.shippingAddress;
    setDetails({
      customerName: formData.customerName,
      customerEmail: formData.customerEmail,
      customerPhone: formData.customerPhone,
      billingAddress: formData.billingAddress,
      shippingAddress,
    });
    setOtpOpen(true);
    setError(null);
    setSubmitting(false);
  };

  const handleOtpVerified = useCallback(async () => {
    if (!details) {
      setError('Customer details are required.');
      return;
    }

    setOtpOpen(false);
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
        resetOtp(); // backend consumed the OTP token; clear frontend state too
      } else if (checkoutError) {
        setError(checkoutError);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    }
  }, [cart, checkout, details, checkoutError]);

  // Load Razorpay SDK when razorpayOrder is available
  useEffect(() => {
    if (!razorpayOrder) return;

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
          setConfirmedOpen(true);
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
    };
    razorpayScriptRef.current = script;
    document.body.appendChild(script);

    return () => {
      razorpayScriptRef.current = null;
    };
  }, [razorpayOrder, details, orderResult, reset]);

  return (
    <div className="min-h-screen w-full bg-[#FAF9F8] text-[#111111]">
      {/* Page header */}
      <header className="bg-[#DC8638] text-[#111111] px-4 sm:px-6 py-4">
        <div className="max-w-[1280px] mx-auto">
          <button
            type="button"
            onClick={() => { reset(); onBackToBag(); }}
            className="flex items-center gap-2 text-[14px] font-medium hover:opacity-90 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Bag
          </button>
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-[20px] sm:text-[24px] font-bold mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* ===== LEFT: Customer Details Form ===== */}
          <section className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-[#111111]/10 rounded-xl p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                <User className="w-5 h-5 text-[#3D8A9C]" />
                <h2 className="text-[16px] sm:text-[18px] font-bold">Delivery Details</h2>
              </div>
              {error && (
                <div className="mb-4 p-3 rounded-lg border border-[#B91C1C]/20 bg-[#B91C1C]/5 text-[#B91C1C] text-sm">
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmitDetails} className="space-y-5">
                <div className="space-y-3">
                  <label htmlFor="checkout-name" className="block text-[12px] font-semibold text-[#111111] mb-1">
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    autoComplete="name"
                    value={formData.customerName}
                    onChange={(e) => handleInputChange('customerName', e.target.value)}
                    placeholder=""
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                  />
                </div>

                <div className="space-y-3">
                  <label htmlFor="checkout-email" className="block text-[12px] font-semibold text-[#111111] mb-1">
                    Email Address
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    autoComplete="email"
                    value={formData.customerEmail}
                    onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                    placeholder=""
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                  />
                </div>

                <div className="space-y-3">
                  <label htmlFor="checkout-phone" className="block text-[12px] font-semibold text-[#111111] mb-1">
                    Phone Number
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="numeric"
                    value={formData.customerPhone}
                    onChange={(e) => handleInputChange('customerPhone', e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit number"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] tabular-nums focus:outline-none focus:border-[#3D8A9C]"
                  />
                </div>

                {/* Billing Address */}
                <div className="border-t border-[#111111]/10 pt-5 space-y-2">
                  <h3 className="text-[12px] font-semibold uppercase tracking-wide text-[#111111]">
                    Billing Address
                  </h3>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <label className="block text-[11px] font-semibold text-[#111111] mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={String(formData.billingAddress.fullName || '')}
                        onChange={(e) => handleInputChange('fullName', e.target.value, 'billingAddress')}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-[11px] font-semibold text-[#111111] mb-1">
                        Street &amp; Area
                      </label>
                      <input
                        type="text"
                        value={String(formData.billingAddress.street || '')}
                        onChange={(e) => handleInputChange('street', e.target.value, 'billingAddress')}
                        placeholder="123, MG Road"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                      />
                      <input
                        type="text"
                        value={String(formData.billingAddress.area || '')}
                        onChange={(e) => handleInputChange('area', e.target.value, 'billingAddress')}
                        placeholder=""
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <label className="block text-[11px] font-semibold text-[#111111] mb-1">
                          City
                        </label>
                        <input
                          type="text"
                          value={String(formData.billingAddress.city || '')}
                          onChange={(e) => handleInputChange('city', e.target.value, 'billingAddress')}
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-[11px] font-semibold text-[#111111] mb-1">
                          State
                        </label>
                        <input
                          type="text"
                          value={String(formData.billingAddress.state || '')}
                          onChange={(e) => handleInputChange('state', e.target.value, 'billingAddress')}
                          placeholder=""
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-[11px] font-semibold text-[#111111] mb-1">
                        Pincode
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={String(formData.billingAddress.pincode || '')}
                        onChange={(e) =>
                          handleInputChange('pincode', e.target.value.replace(/\D/g, ''), 'billingAddress')
                        }
                        placeholder=""
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 tabular-nums text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                      />
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="border-t border-[#111111]/10 pt-5 space-y-2">
                  <div className="flex items-center gap-2 cursor-pointer" onClick={toggleSameAsBilling}>
                    <input
                      type="checkbox"
                      checked={formData.sameAsBilling}
                      readOnly
                      className="rounded border-[#111111]/40 text-[#3D8A9C] focus:ring-[#3D8A9C]"
                    />
                    <span className="text-[13px] font-medium text-[#111111]">
                      Shipping same as billing
                    </span>
                  </div>
                  {!formData.sameAsBilling && (
                    <div className="mt-2 space-y-2 border-t border-[#111111]/10 pt-3">
                      <h3 className="text-[12px] font-semibold uppercase tracking-wide text-[#111111]">
                        Shipping Address
                      </h3>
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <label className="block text-[11px] font-semibold text-[#111111] mb-1">
                            Full Name
                          </label>
                          <input
                            type="text"
                            value={String(formData.shippingAddress.fullName || '')}
                            onChange={(e) => handleInputChange('fullName', e.target.value, 'shippingAddress')}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-[11px] font-semibold text-[#111111] mb-1">
                            Street &amp; Area
                          </label>
                          <input
                            type="text"
                            value={String(formData.shippingAddress.street || '')}
                            onChange={(e) => handleInputChange('street', e.target.value, 'shippingAddress')}
                            placeholder="123, MG Road"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                          />
                          <input
                            type="text"
                            value={String(formData.shippingAddress.area || '')}
                            onChange={(e) => handleInputChange('area', e.target.value, 'shippingAddress')}
                            placeholder=""
                            className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <label className="block text-[11px] font-semibold text-[#111111] mb-1">
                              City
                            </label>
                            <input
                              type="text"
                              value={String(formData.shippingAddress.city || '')}
                              onChange={(e) => handleInputChange('city', e.target.value, 'shippingAddress')}
                              className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="block text-[11px] font-semibold text-[#111111] mb-1">
                              State
                            </label>
                            <input
                              type="text"
                              value={String(formData.shippingAddress.state || '')}
                              onChange={(e) => handleInputChange('state', e.target.value, 'shippingAddress')}
                              placeholder=""
                              className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="block text-[11px] font-semibold text-[#111111] mb-1">
                            Pincode
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={String(formData.shippingAddress.pincode || '')}
                            onChange={(e) =>
                              handleInputChange(
                                'pincode',
                                e.target.value.replace(/\D/g, ''),
                                'shippingAddress'
                              )
                            }
                            placeholder=""
                            className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 tabular-nums text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting || !isDetailsValid}
                  className={`w-full py-3.5 rounded-full font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    submitting || !isDetailsValid
                      ? 'opacity-60 cursor-not-allowed'
                      : 'bg-[#111111] text-white hover:bg-[#3D8A9C]'
                  }`}
                >
                  {submitting ? 'Saving…' : 'Continue to OTP Verification'}
                </button>
              </form>
            </div>
          </section>

          {/* ===== RIGHT: Order Summary ===== */}
          <aside className="lg:col-span-5">
            <div className="sticky top-8 bg-white border border-[#111111]/10 rounded-xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-[16px] sm:text-[18px] font-bold mb-6">Order Summary</h2>
              {cart.map((entry) => {
                const vol = entry.volumeValue || entry.product.volume;
                const qty = entry.quantity;
                const lineTotal = entry.product.price * qty;
                return (
                  <div
                    key={entry.product.id}
                    className="flex items-start gap-3 mb-4 pb-4 border-b border-[#111111]/10 last:border-0 last:pb-0 last:mb-0"
                  >
                    <div className="w-12 h-16 bg-[#E7F6F8] flex items-center justify-center shrink-0 overflow-hidden rounded-lg">
                      {entry.product.imageUrl ? (
                        <img
                          src={entry.product.imageUrl}
                          alt={entry.product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] text-[#111111]/50">🥤</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-[13px] truncate">{entry.product.name}</h3>
                      <p className="text-[11px] text-[#111111]">
                        {vol} · qty {qty}
                      </p>
                    </div>
                    <span className="text-[13px] font-bold tabular-nums text-right">
                      ₹{lineTotal}
                    </span>
                  </div>
                );
              })}
              <div className="mt-6 space-y-2">
                <div className="flex justify-between text-[13px] text-[#111111]/75 tabular-nums">
                  <span>Subtotal</span>
                  <span>₹{totals.subtotal}</span>
                </div>
                <div className="flex justify-between text-[13px] text-[#111111]/75 tabular-nums">
                  <span>Delivery</span>
                  <span>{totals.qualifiesFreeDelivery ? 'Free' : '₹79'}</span>
                </div>
                {totals.savings > 0 && (
                  <div className="flex justify-between text-[13px] text-[#111111]/75 tabular-nums">
                    <span>Bundle Savings</span>
                    <span>-₹{totals.savings}</span>
                  </div>
                )}
                <div className="flex justify-between text-[15px] font-bold tabular-nums pt-3 border-t border-[#111111]/10">
                  <span>Total</span>
                  <span>₹{totals.subtotal}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* OTP Verification Modal */}
      <OtpVerification
        open={otpOpen}
        onClose={() => setOtpOpen(false)}
        onVerified={handleOtpVerified}
        initialEmail={formData.customerEmail}
      />

      {/* Order Confirmed Modal */}
      <OrderConfirmed
        open={confirmedOpen}
        onClose={() => {
          setConfirmedOpen(false);
          clearCart();
          onBackHome();
        }}
        orderResult={orderResult ?? { orderId: '', orderNumber: '', total: 0 }}
      />
    </div>
  );
}

export default CheckoutPage;
