import React, { useCallback, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { PolicyItem } from '../../data/folkData';

interface PolicyModalProps {
  policy: PolicyItem | null;
  onClose: () => void;
}

const PolicyModal: React.FC<PolicyModalProps> = ({ policy, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Prevent body scroll while modal is open
  useEffect(() => {
    if (!policy) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [policy]);

  // Open dialog when policy is provided
  useEffect(() => {
    if (policy && dialogRef.current) {
      dialogRef.current.showModal();
    }
  }, [policy]);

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

  if (!policy) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label={policy.label}
      className="fixed inset-0 z-50 m-0 border-0 p-0 bg-transparent overflow-visible w-auto h-auto max-w-none max-h-none [&:modal]:overscroll-contain"
    >
      {/* Backdrop */}
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
        className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px]"
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6" style={{ height: '100svh' }}>
        <div className="w-full max-w-[540px] max-h-[85dvh] flex flex-col bg-white text-[#111111] rounded-none shadow-2xl overflow-hidden border border-[#111111]/10">
          <div className="px-6 py-5 bg-[#FAF5EC] border-b border-[#111111]/10 flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#3D8A9C]">
                {policy.subtitle}
              </p>
              <h2 className="mt-1 font-bold text-[22px] sm:text-[24px] leading-tight text-[#111111]">
                {policy.label}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${policy.label}`}
              className="w-9 h-9 rounded-full bg-white border border-[#111111]/15 hover:bg-[#111111] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto overscroll-contain space-y-5">
            {policy.sections.map((section) => (
              <div key={section.heading}>
                <h3 className="text-[15px] font-bold text-[#111111]">{section.heading}</h3>
                <p className="mt-1.5 text-[14px] leading-[1.65] text-[#111111]/80">
                  {section.body}
                </p>
              </div>
            ))}
          </div>

          <div className="px-6 py-4 bg-[#FAF5EC] border-t border-[#111111]/10 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-full bg-[#3D8A9C] text-white text-[13px] font-semibold hover:bg-[#2E7282] transition-colors cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default PolicyModal;
