import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mail, X, Download } from 'lucide-react';
import { trackOrder, downloadInvoiceUrl, type OrderStatus } from '../../lib/api';

interface TrackOrderModalProps {
  open: boolean;
  onClose: () => void;
}

type RequestState = 'idle' | 'loading' | 'success' | 'error';

const TrackOrderModal: React.FC<TrackOrderModalProps> = ({
  open,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [orderNumber, setOrderNumber] = useState('');
  const [requestState, setRequestState] = useState<RequestState>('idle');
  const [order, setOrder] = useState<OrderStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleClose = useCallback(() => {
    setOrderNumber('');
    setRequestState('idle');
    setOrder(null);
    setError(null);
    onClose();
  }, [onClose]);

  const handleCancel = useCallback(
    (event: Event) => {
      const ev = event as Event & { cancelable?: boolean };
      if (ev.cancelable) {
        ev.preventDefault();
      }
      handleClose();
    },
    [handleClose]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [handleCancel]);

  useEffect(() => {
    if (open && dialogRef.current) {
      dialogRef.current.showModal();
    }
  }, [open]);

  const trackOrderValue = useCallback(async (value: string) => {
    setRequestState('loading');
    setError(null);
    setOrder(null);
    try {
      const data: OrderStatus = await trackOrder(value);
      setOrder(data);
      setRequestState('success');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : `Unable to track order ${value}.`
      );
      setRequestState('error');
    }
  }, []);

  const handleDownloadInvoice = () => {
    if (!order?.orderId) return;
    const url = downloadInvoiceUrl(order.orderId);
    window.location.href = url;
  };

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = orderNumber.trim();
    if (!value) {
      setError('Please enter an order number.');
      return;
    }
    trackOrderValue(value);
  };

  const resetSearch = () => {
    setOrderNumber('');
    setRequestState('idle');
    setOrder(null);
    setError(null);
  };

  const statusColor = (status: string): string => {
    const s = status.toLowerCase();
    if (s === 'delivered') return 'text-[#3B8D67]';
    if (s === 'paid' || s === 'confirmed') return 'text-[#39A1AC]';
    if (s === 'pending' || s === 'packed' || s === 'shipped') return 'text-[#E7D84B]';
    if (s === 'out_for_delivery') return 'text-[#DC8638]';
    if (s === 'failed' || s === 'cancelled') return 'text-[#DC374D]';
    return 'text-[#111111]';
  };

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label="Track your Bloomonade order"
      className="fixed inset-0 z-50 m-0 border-0 p-0 bg-transparent overflow-visible w-auto h-auto max-w-none max-h-none [&:modal]:overscroll-contain"
    >
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            handleClose();
          }
        }}
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]"
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" style={{ height: '100svh' }}>
        <div className="relative w-full max-w-xs sm:max-w-[440px] max-h-[90dvh] overflow-y-auto overscroll-contain bg-[#FAF5EC] text-[#111111] rounded-none shadow-2xl border border-[#111111]/10">
          <div className="px-5 py-5 sm:px-8 sm:py-6 border-b border-[#111111]/10 flex items-start justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2E8E99]">
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                Track Order
              </p>
              <h2 className="mt-1 font-bold text-[22px] sm:text-[26px] leading-tight tracking-[-0.02em]">
                Track your order
              </h2>
              <p className="mt-1.5 text-[13px] leading-snug text-[#111111]/75 max-w-[420px]">
                Enter your Bloomonade order ID to check the status of your delivery.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close track order"
              className="w-9 h-9 rounded-full bg-white border border-[#111111]/15 flex items-center justify-center shrink-0 hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 sm:p-8 bg-white">
            {requestState === 'success' && order ? (
              <div data-testid="track-order-success" className="space-y-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#39A1AC]">
                    Order ID
                  </p>
                  <p className="mt-1 font-mono text-[15px] font-semibold text-[#111111]">
                    {order.orderNumber}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#39A1AC]">
                    Order status
                  </p>
                  <p className={`mt-1 inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[12px] font-semibold border-[#111111]/20 ${statusColor(order.status)}`}>
                    {order.status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#39A1AC]">
                      Payment
                    </p>
                    <p className="mt-1 font-semibold text-[13px] text-[#111111]">
                      {order.paymentStatus.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#39A1AC]">
                      Total
                    </p>
                    <p className="mt-1 font-mono font-semibold text-[13px] text-[#111111]">
                      ₹{order.total / 100}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#39A1AC]">
                    Estimated delivery
                  </p>
                  <p className="mt-1 font-semibold text-[13px] text-[#111111]">
                    {order.estimatedDelivery ?? '—'}
                  </p>
                </div>
                {order.paymentStatus === 'paid' && (
                  <button
                    type="button"
                    onClick={handleDownloadInvoice}
                    disabled={!order.orderId}
                    className="w-full px-4 py-2.5 rounded-full border border-[#111111]/25 text-[#111111] text-[13px] font-semibold flex items-center justify-center gap-2 hover:bg-[#FAF5EC] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download Invoice
                  </button>
                )}
                <div className="pt-3 border-t border-[#111111]/10">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#39A1AC]">
                    Placed on
                  </p>
                  <p className="mt-1 text-[13px] text-[#111111]/80">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={resetSearch}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-full border border-[#111111]/25 text-[#111111] text-[13px] font-semibold hover:bg-[#FAF5EC] transition-colors cursor-pointer"
                  >
                    Track another
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full sm:w-auto px-7 py-2.5 rounded-full bg-[#111111] text-white text-[13px] font-semibold hover:bg-[#3D8A9C] transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {error && (
                  <div
                    role="alert"
                    className="px-4 py-3 rounded-xl bg-[#DC374D]/10 border border-[#DC374D]/25 text-[#B82438] text-[13px] font-medium"
                  >
                    {error}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="track-order-number"
                    className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                  >
                    Order number <span className="text-[#DC374D]">*</span>
                  </label>
                  <input
                    id="track-order-number"
                    type="text"
                    required
                    autoComplete="off"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="e.g. BLO-MXDLAHKO5MP8"
                    disabled={requestState === 'loading'}
                    className={`w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#3D8A9C] ${
                      requestState === 'loading' ? 'opacity-70 cursor-not-allowed' : ''
                    }`}
                  />
                  <p className="mt-1 text-[11px] text-[#111111]/80">
                    Find your order ID in your order confirmation email or SMS.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={requestState === 'loading' || !orderNumber.trim()}
                  className={`w-full py-2.5 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                    requestState === 'loading'
                      ? 'bg-[#111111]/40 text-[#111111]/60 cursor-not-allowed'
                      : 'bg-[#111111] text-white hover:bg-[#3D8A9C]'
                  }`}
                >
                  {requestState === 'loading' ? 'Tracking…' : 'Track order'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default TrackOrderModal;
