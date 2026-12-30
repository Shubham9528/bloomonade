import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface OrderConfirmedProps {
  open: boolean;
  onClose: () => void;
  orderResult: { orderId: string; orderNumber: string; total: number };
}

export function OrderConfirmed({ open, onClose, orderResult }: OrderConfirmedProps) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog) {
      dialog.showModal();
      return;
    }
    if (!open && dialog) dialog.close();
  }, [open]);

  const handleCancel = React.useCallback(
    (event: Event) => {
      const ev = event as Event & { cancelable?: boolean };
      if (ev.cancelable) ev.preventDefault();
      onClose();
    },
    [onClose]
  );

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [handleCancel]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label="Order Confirmed"
      className="fixed inset-0 z-50 m-0 border-0 p-0 bg-transparent overflow-visible w-auto h-auto max-w-none max-h-none [&:modal]:overscroll-contain"
    >
      <div
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]"
      />
      <div className="fixed inset-0 z-50 flex justify-center items-center" style={{ height: '100svh' }}>
        <div className="w-full max-w-[400px] bg-white text-[#111111] flex flex-col shadow-2xl">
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
              onClick={onClose}
              className="w-full py-3.5 rounded-full bg-[#3D8A9C] text-white text-[14px] font-semibold hover:bg-[#2E8E99] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default OrderConfirmed;
