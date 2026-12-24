import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X, Plus, Minus, ShoppingBag, CheckCircle2 } from 'lucide-react';
import type { ProductItem } from '../../data/folkData';
import { TOP_TEN_FLAVOURS } from '../../data/folkData';
import type { CartEntry } from '../../utils/shopLogic';
import { getCartTotals } from '../../utils/shopLogic';
import { FolkCanSvg } from '../common/FolkCanSvg';

interface CartDrawerProps {
  open: boolean;
  cart: CartEntry[];
  onClose: () => void;
  onUpdateQty: (productId: string, nextQty: number) => void;
  onQuickAdd: (product: ProductItem) => void;
  onCheckout: () => void;
}

const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  cart,
  onClose,
  onUpdateQty,
  onQuickAdd,
  onCheckout,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [checkedOut, setCheckedOut] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog) {
      dialog.showModal();
      return;
    }
    if (!open && dialog) {
      dialog.close();
    }
  }, [open]);

  const handleCancel = useCallback(
    (event: Event) => {
      const ev = event as Event & { cancelable?: boolean };
      if (ev.cancelable) {
        ev.preventDefault();
      }
      onClose();
    },
    [onClose]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [handleCancel]);

  if (!open) return null;

  const totals = getCartTotals(cart);

  const handleCheckout = () => {
    setCheckedOut(true);
    onCheckout();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 m-0 border-0 p-0 bg-transparent overflow-visible w-auto h-auto max-w-none max-h-none [&:modal]:overscroll-contain"
    >
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]"
      />
      <div className="fixed inset-0 z-50 flex justify-end" style={{ height: '100svh' }}>
        <div className="w-full max-w-[420px] bg-white text-[#111111] h-full flex flex-col shadow-2xl will-change-transform animate-drawer-in">
          <div className="px-6 py-4 bg-[#39A1AC] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5" />
              <h2 className="font-bold text-[17px]">Your Bag ({cart.length})</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shopping bag"
              className="w-9 h-9 rounded-full border border-white/40 flex items-center justify-center hover:bg-white hover:text-[#39A1AC] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-6 py-3 bg-[#F5D8BC] text-[#111111]">
            <p className="text-[12px] font-medium text-center">
              {totals.qualifiesFreeDelivery
                ? 'You unlocked Free Delivery across India!'
                : `Add ₹${totals.amountToFreeDelivery} more for Free Delivery over ₹999`}
            </p>
            <div className="mt-2 h-1.5 w-full bg-white/60 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#39A1AC] transition-all duration-300"
                style={{ width: `${totals.deliveryProgressPct}%` }}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {checkedOut ? (
              <div className="py-12 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#3B8D67] mx-auto" />
                <h3 className="font-bold text-[20px]">Order Confirmed!</h3>
                <p className="text-[13px] text-[#111111]/75 max-w-[280px] mx-auto">
                  Your chilled Bloomonade™ flower-crafted lemonades are being packed with care in India.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-4 px-7 py-2.5 rounded-full bg-[#39A1AC] text-white text-[13px] font-semibold cursor-pointer"
                >
                  Continue Exploring
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="py-6 space-y-5">
                <p className="text-[14px] text-[#111111]/70 text-center">
                  Your bag is empty. Add a flower-crafted lemonade below:
                </p>
                <div className="space-y-3">
                  {TOP_TEN_FLAVOURS.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-3 bg-[#E7F6F8] border border-[#111111]/10"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FolkCanSvg variant={item.variant} size="sm" className="w-10 h-16 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-bold text-[14px] truncate">{item.name}</p>
                          <p className="text-[12px] text-[#111111]/70 tabular-nums">
                            ₹{item.price}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(item)}
                        className="px-4 py-1.5 rounded-full bg-[#111111] text-white text-[12px] font-semibold shrink-0 hover:bg-[#39A1AC] transition-colors cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              cart.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center gap-4 pb-4 border-b border-[#111111]/10"
                >
                  <div className="w-16 h-20 bg-[#E7F6F8] flex items-center justify-center shrink-0 overflow-hidden">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FolkCanSvg variant={product.variant} size="sm" className="w-12 h-18" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[14px] truncate">{product.name}</h3>
                    <p className="text-[11px] uppercase tracking-wide text-[#111111]/60">
                      {product.volume} · Still · 0 Caffeine
                    </p>
                    <div className="mt-2 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, quantity - 1)}
                        aria-label={`Decrease ${product.name} quantity`}
                        className="w-7 h-7 rounded-full border border-[#111111]/25 flex items-center justify-center hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[13px] font-semibold tabular-nums min-w-[20px] text-center">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, quantity + 1)}
                        aria-label={`Increase ${product.name} quantity`}
                        className="w-7 h-7 rounded-full border border-[#111111]/25 flex items-center justify-center hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <p className="font-bold text-[14px]">₹{product.price * quantity}</p>
                    <p className="text-[11px] text-[#111111]/50 line-through">
                      ₹{product.originalPrice * quantity}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && !checkedOut && (
            <div className="p-6 border-t border-[#111111]/10 bg-[#FAF9F8] space-y-3">
              <div className="flex justify-between text-[13px] text-[#111111]/75 tabular-nums">
                <span>Bundle Savings</span>
                <span>-₹{totals.savings}</span>
              </div>
              <div className="flex justify-between text-[16px] font-bold tabular-nums">
                <span>Subtotal</span>
                <span>₹{totals.subtotal}</span>
              </div>
              <button
                type="button"
                onClick={handleCheckout}
                className="w-full py-3 rounded-full bg-[#39A1AC] text-white text-[14px] font-semibold hover:bg-[#2E8E99] transition-colors cursor-pointer"
              >
                Checkout · ₹{totals.subtotal}
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
};

export default CartDrawer;
