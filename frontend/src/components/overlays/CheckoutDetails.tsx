import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X, User } from 'lucide-react';

interface CheckoutDetailsProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (details: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    billingAddress: Record<string, unknown>;
    shippingAddress: Record<string, unknown>;
  }) => void;
}

const EMPTY_ADDRESS: Record<string, unknown> = {
  fullName: '',
  street: '',
  area: '',
  city: '',
  state: '',
  pincode: '',
};

export const CheckoutDetails: React.FC<CheckoutDetailsProps> = ({
  open,
  onClose,
  onSubmit,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    billingAddress: { ...EMPTY_ADDRESS },
    shippingAddress: { ...EMPTY_ADDRESS },
    sameAsBilling: true,
  });
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const shippingAddress = formData.sameAsBilling
      ? { ...formData.billingAddress }
      : formData.shippingAddress;
    onSubmit({
      customerName: formData.customerName,
      customerEmail: formData.customerEmail,
      customerPhone: formData.customerPhone,
      billingAddress: formData.billingAddress,
      shippingAddress,
    });
  };

  const handleInputChange = (
    key: string,
    value: string,
    nested?: 'billingAddress' | 'shippingAddress'
  ) => {
    setFormData((prev) => {
      if (nested) {
        return {
          ...prev,
          [nested]: { ...prev[nested], [key]: value },
        };
      }
      return { ...prev, [key]: value };
    });
  };

  const toggleSameAsBilling = () => {
    setFormData((prev) => {
      const next = { ...prev, sameAsBilling: !prev.sameAsBilling };
      if (next.sameAsBilling) {
        next.shippingAddress = { ...prev.billingAddress };
      }
      return next;
    });
  };

  const isValid =
    formData.customerName.length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail) &&
    /^\d{10}$/.test(formData.customerPhone.replace(/\s/g, '')) &&
    String(formData.billingAddress.pincode || '').length === 6 &&
    (formData.sameAsBilling ||
      String(formData.shippingAddress.pincode || '').length === 6);

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label="Customer Details"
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
      <div className="fixed inset-0 z-50 flex justify-center items-center" style={{ height: '100svh' }}>
        <div className="w-full max-w-[480px] bg-white text-[#111111] flex flex-col shadow-2xl animate-drawer-in">
          <div className="px-6 py-4 bg-[#3D8A9C] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <User className="w-5 h-5" />
              <h2 className="font-bold text-[17px]">Customer Details</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close customer details"
              className="w-9 h-9 rounded-full border border-white/40 flex items-center justify-center hover:bg-white hover:text-[#3D8A9C] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5 overflow-y-auto max-h-[80svh]">
            <p className="text-[13px] text-[#111111]/85 leading-relaxed">
              Enter your delivery details so we can pack and ship your Bloomonade™ order.
            </p>

            <div className="space-y-3">
              <label htmlFor="checkout-name" className="block text-[12px] font-semibold text-[#111111]/80 mb-1">
                Full Name
              </label>
              <input
                id="checkout-name"
                type="text"
                autoComplete="name"
                value={formData.customerName}
                onChange={(e) => handleInputChange('customerName', e.target.value)}
                placeholder="Priya Sen"
                className="w-full px-4 py-3 rounded-full border border-[#111111]/20 text-[#111111] placeholder:text-[#111111]/45 focus:outline-none focus:border-[#3D8A9C] transition-colors"
              />
            </div>

            <div className="space-y-3">
              <label htmlFor="checkout-email" className="block text-[12px] font-semibold text-[#111111]/80 mb-1">
                Email Address
              </label>
              <input
                id="checkout-email"
                type="email"
                autoComplete="email"
                value={formData.customerEmail}
                onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                placeholder="priya@example.com"
                className="w-full px-4 py-3 rounded-full border border-[#111111]/20 text-[#111111] placeholder:text-[#111111]/45 focus:outline-none focus:border-[#3D8A9C] transition-colors"
              />
            </div>

            <div className="space-y-3">
              <label htmlFor="checkout-phone" className="block text-[12px] font-semibold text-[#111111]/80 mb-1">
                Phone Number
              </label>
              <input
                id="checkout-phone"
                type="tel"
                autoComplete="tel"
                inputMode="numeric"
                value={formData.customerPhone}
                onChange={(e) => handleInputChange('customerPhone', e.target.value.replace(/\D/g, ''))}
                placeholder="9876543210"
                className="w-full px-4 py-3 rounded-full border border-[#111111]/20 text-[#111111] placeholder:text-[#111111]/45 tabular-nums focus:outline-none focus:border-[#3D8A9C] transition-colors"
              />
            </div>

            {/* Billing Address */}
            <div className="space-y-2">
              <h3 className="text-[12px] font-semibold uppercase tracking-wide text-[#111111]/60">
                Billing Address
              </h3>
              <div className="space-y-2">
                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold text-[#111111]/60 mb-1">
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
                  <label className="block text-[11px] font-semibold text-[#111111]/60 mb-1">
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
                    placeholder="Area / Locality"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="block text-[11px] font-semibold text-[#111111]/60 mb-1">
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
                    <label className="block text-[11px] font-semibold text-[#111111]/60 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      value={String(formData.billingAddress.state || '')}
                      onChange={(e) => handleInputChange('state', e.target.value, 'billingAddress')}
                      placeholder="Gujarat"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold text-[#111111]/60 mb-1">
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
                    placeholder="380001"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 tabular-nums text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                  />
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="space-y-2">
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
                <div className="mt-2 space-y-2">
                  <h3 className="text-[12px] font-semibold uppercase tracking-wide text-[#111111]/60">
                    Shipping Address
                  </h3>
                  <div className="space-y-2">
                    <div className="space-y-2">
                      <label className="block text-[11px] font-semibold text-[#111111]/60 mb-1">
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
                      <label className="block text-[11px] font-semibold text-[#111111]/60 mb-1">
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
                        placeholder="Area / Locality"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <label className="block text-[11px] font-semibold text-[#111111]/60 mb-1">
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
                        <label className="block text-[11px] font-semibold text-[#111111]/60 mb-1">
                          State
                        </label>
                        <input
                          type="text"
                          value={String(formData.shippingAddress.state || '')}
                          onChange={(e) => handleInputChange('state', e.target.value, 'shippingAddress')}
                          placeholder="Gujarat"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-[11px] font-semibold text-[#111111]/60 mb-1">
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
                        placeholder="380001"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#111111]/20 tabular-nums text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || !isValid}
              className={`w-full py-3.5 rounded-full font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                submitting || !isValid
                  ? 'opacity-60 cursor-not-allowed'
                  : 'bg-[#111111] text-white hover:bg-[#3D8A9C]'
              }`}
            >
              {submitting ? 'Saving…' : 'Continue to OTP Verification'}
            </button>
          </form>
        </div>
      </div>
    </dialog>
  );
};

export default CheckoutDetails;
