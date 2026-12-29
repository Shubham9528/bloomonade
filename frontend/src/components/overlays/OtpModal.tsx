import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useOtp } from '../../hooks/useOtp';

interface OtpModalProps {
  open: boolean;
  onClose: () => void;
  onVerified: (token: string) => void;
  initialEmail?: string;
}

export const OtpModal: React.FC<OtpModalProps> = ({
  open,
  onClose,
  onVerified,
  initialEmail,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { email, setEmail, setOtp, token, step, error, sendOtp: handleSendOtp, verifyOtp: handleVerifyOtp, reset } = useOtp();

  const [localOtp, setLocalOtp] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog) {
      dialog.showModal();
      if (initialEmail) {
        setEmail(initialEmail);
      } else {
        reset();
      }
      return;
    }
    if (!open && dialog) {
      dialog.close();
    }
  }, [open, initialEmail, reset, setEmail]);

  useEffect(() => {
    if (step === 'verified' && token) {
      onVerified(token);
    }
  }, [step, token, onVerified]);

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

  const isSending = step === 'sending' || step === 'verifying';
  const showOtpInput = step === 'sent' || step === 'verifying' || step === 'error';
  const isValidOtp = /^\d{6}$/.test(localOtp);

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label="Email OTP Verification"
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
        <div className="w-full max-w-[400px] bg-white text-[#111111] flex flex-col shadow-2xl animate-drawer-in">
          <div className="px-6 py-4 bg-[#3D8A9C] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Mail className="w-5 h-5" />
              <h2 className="font-bold text-[17px]">Verify Your Email</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close verification"
              className="w-9 h-9 rounded-full border border-white/40 flex items-center justify-center hover:bg-white hover:text-[#3D8A9C] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-6 py-5 space-y-4">
            {!showOtpInput && (
              <>
                <p className="text-[13px] text-[#111111]/85 leading-relaxed">
                  We'll send a 6-digit code to your email to verify your address before placing your order.
                </p>
                <div className="space-y-3">
                  <label htmlFor="otp-email" className="block text-[12px] font-semibold text-[#111111]/80 mb-1">
                    Email address
                  </label>
                  <input
                    id="otp-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    disabled={isSending}
                    className={`w-full px-4 py-3 rounded-full border border-[#111111]/20 text-[#111111] placeholder:text-[#111111]/45 focus:outline-none focus:border-[#3D8A9C] tabular-nums transition-colors ${isSending ? 'opacity-60 cursor-not-allowed' : ''}`}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={isSending || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)}
                  className={`w-full py-3 rounded-full font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isSending
                      ? 'opacity-60 cursor-not-allowed'
                      : 'bg-[#111111] text-white hover:bg-[#3D8A9C]'
                  }`}
                >
                  {isSending ? 'Sending…' : 'Send OTP'}
                </button>
              </>
            )}

            {showOtpInput && (
              <>
                <p className="text-[13px] text-[#111111]/85 leading-relaxed">
                  Enter the 6-digit code sent to{' '}
                  <span className="font-bold text-[#111111]">{email}</span>
                </p>
                <div className="space-y-3">
                  <label htmlFor="otp-code" className="block text-[12px] font-semibold text-[#111111]/80 mb-1">
                    Verification code
                  </label>
                  <input
                    id="otp-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={localOtp}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setLocalOtp(digits);
                      setOtp(digits);
                    }}
                    placeholder="______"
                    disabled={isSending}
                    className={`w-full px-4 py-3 rounded-full border border-[#111111]/20 text-[#111111] placeholder:text-[#111111]/45 tabular-nums text-center focus:outline-none focus:border-[#3D8A9C] transition-colors ${isSending ? 'opacity-60 cursor-not-allowed' : ''}`}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={isSending || !isValidOtp}
                  className={`w-full py-3 rounded-full font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isSending || !isValidOtp
                      ? 'opacity-60 cursor-not-allowed'
                      : 'bg-[#111111] text-white hover:bg-[#3D8A9C]'
                  }`}
                >
                  {isSending ? 'Verifying…' : 'Verify OTP'}
                </button>
                {error && (
                  <div className="flex items-center gap-2 text-[12px] text-[#B91C1C]">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLocalOtp('');
                    setOtp('');
                    reset();
                  }}
                  className="text-[11px] font-semibold underline underline-offset-2 text-[#111111]/60 hover:text-[#111111] cursor-pointer"
                >
                  Enter a different email
                </button>
              </>
            )}

            {step === 'verified' && (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#3B8D67] mx-auto" aria-hidden="true" />
                <h3 className="font-bold text-[20px]">Email Verified</h3>
                <p className="text-[13px] text-[#111111]/75 max-w-[280px] mx-auto">
                  Your email is verified. You can now proceed to checkout.
                </p>
              </div>
            )}
          </div>

          {step !== 'verified' && (
            <div className="px-6 py-4 border-t border-[#111111]/10 bg-[#FAF9F8]">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-full border border-[#111111]/25 text-[#111111] text-[14px] font-semibold hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
};

export default OtpModal;
