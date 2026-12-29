import React, { useEffect, useId, useState } from 'react';
import { AlertCircle, CheckCircle2, MapPin, Truck } from 'lucide-react';
import { checkPincodeAvailability } from '../../utils/productPageLogic';
import type { PincodeAvailabilityResult } from '../../utils/productPageLogic';
import { usePincode } from '../../hooks/usePincode';
import { toRupees } from '../../lib/api';

const PINCODE_STORAGE_KEY = 'bloomonade_pincode';

interface PincodeCheckerProps {
  compact?: boolean;
}

/** Unified display shape for pincode results from either backend or local fallback. */
interface PincodeCheckDisplay {
  valid: boolean;
  available: boolean;
  pincode: string;
  zone?: string;
  regionLabel?: string;
  deliveryFeeRupees?: number;
  estimatedDelivery?: string;
  message: string;
  source: 'backend' | 'local';
}

function toDisplayResult(
  backend: import('../../lib/api').CheckPincodeResult | null,
  local: PincodeAvailabilityResult | null
): PincodeCheckDisplay | null {
  if (backend) {
    return {
      valid: backend.valid,
      available: backend.available,
      pincode: backend.pincode,
      zone: backend.zone,
      regionLabel: backend.regionLabel,
      deliveryFeeRupees: backend.deliveryFee !== undefined ? toRupees(backend.deliveryFee) : undefined,
      estimatedDelivery: backend.estimatedDelivery,
      message: backend.message,
      source: 'backend',
    };
  }
  if (local) {
    return {
      valid: local.valid,
      available: local.available,
      pincode: local.pincode,
      regionLabel: local.regionLabel,
      estimatedDelivery: local.estimatedDelivery,
      message: local.message,
      source: 'local',
    };
  }
  return null;
}

export const PincodeChecker: React.FC<PincodeCheckerProps> = ({
  compact = false,
}) => {
  const inputId = useId();
  const [pincode, setPincode] = useState('');
  const [localResult, setLocalResult] = useState<PincodeAvailabilityResult | null>(null);
  const { result: backendResult, loading, error, check: checkBackend } = usePincode();

  const result = toDisplayResult(backendResult, localResult);

  // Load saved pincode from localStorage and check via backend
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PINCODE_STORAGE_KEY);
      if (saved && /^\d{6}$/.test(saved)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPincode(saved);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        checkBackend(saved);
      }
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }, [checkBackend]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalResult(null);
    checkBackend(pincode);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPincode(digitsOnly);
  };

  const handleClear = () => {
    setPincode('');
    setLocalResult(null);
    try {
      window.localStorage.removeItem(PINCODE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleBackendFallback = () => {
    // Fall back to local pincode logic when backend is unreachable
    const checked = checkPincodeAvailability(pincode);
    setLocalResult(checked);
    if (checked.valid && checked.available) {
      try {
        window.localStorage.setItem(PINCODE_STORAGE_KEY, checked.pincode);
      } catch {
        // Ignore storage errors
      }
    }
  };

  return (
    <div
      className={
        compact
          ? 'mt-3.5 pt-3 border-t border-[#111111]/10 text-left'
          : 'pb-5 border-b border-[#111111]/10 text-left'
      }
    >
      <label
        htmlFor={inputId}
        className={`flex items-center gap-1.5 font-semibold text-[#111111] ${
          compact ? 'text-[11px] uppercase tracking-wide text-[#111111]/75 mb-2' : 'text-[13px] mb-2.5'
        }`}
      >
        <MapPin className="w-3.5 h-3.5 text-[#3D8A9C] shrink-0" aria-hidden="true" />
        <span>Check Delivery Availability</span>
      </label>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          value={pincode}
          onChange={handleChange}
          placeholder="Enter 6-digit pincode"
          aria-label="Enter 6-digit delivery pincode"
          disabled={loading}
          className={`flex-1 min-w-0 bg-white border border-[#111111]/20 text-[#111111] placeholder:text-[#111111]/45 focus:outline-none focus:border-[#3D8A9C] tabular-nums transition-colors ${
            loading ? 'opacity-60 cursor-not-allowed' : ''
          } ${
            compact
              ? 'h-9 px-3 rounded-lg text-[12.5px]'
              : 'h-10 px-4 rounded-full text-[13.5px]'
          }`}
        />
        <button
          type="submit"
          disabled={loading}
          className={`shrink-0 font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            loading
              ? 'opacity-60 cursor-not-allowed'
              : ''
          } ${
            compact
              ? 'h-9 px-3.5 rounded-lg bg-[#111111] text-white text-[12px] hover:bg-[#3D8A9C]'
              : 'h-10 px-5 rounded-full bg-[#111111] text-white text-[13px] hover:bg-[#3D8A9C]'
          }`}
        >
          {loading ? 'Checking…' : 'Check'}
        </button>
      </form>

      {result && (
        <div
          role="status"
          aria-live="polite"
          className={`mt-2 flex items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-[12px] leading-[1.45] ${
            !result.valid
              ? 'bg-[#DC8638]/12 text-[#9A3412]'
              : result.available
              ? 'bg-[#3B8D67]/12 text-[#235D43]'
              : 'bg-[#DC8638]/14 text-[#9A3412]'
          }`}
        >
          <div className="flex items-start gap-1.5 min-w-0">
            {!result.valid || !result.available ? (
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#3B8D67]" aria-hidden="true" />
            )}
            <span>
              {result.message}
              {result.valid && result.available && (
                <>
                  <span className="inline-flex items-center gap-1 ml-1 text-[#235D43]/85 font-medium">
                    <Truck className="w-3 h-3 inline shrink-0" aria-hidden="true" />
                    {result.deliveryFeeRupees === 0
                      ? 'Free delivery'
                      : `Free delivery over ₹${result.deliveryFeeRupees}`}
                  </span>
                  {result.estimatedDelivery && (
                    <span className="ml-2 text-[#235D43]/70">
                      · {result.estimatedDelivery}
                    </span>
                  )}
                </>
              )}
              {result.source === 'local' && (
                <span className="ml-2 text-[10px] text-[#111111]/50 uppercase tracking-wider">
                  (local fallback)
                </span>
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={result.source === 'backend' && error ? handleBackendFallback : handleClear}
            className="text-[11px] font-semibold underline underline-offset-2 opacity-75 hover:opacity-100 shrink-0 cursor-pointer"
          >
            {result.source === 'backend' && error ? 'Try local' : 'Change'}
          </button>
        </div>
      )}

      {error && !result && (
        <div className="mt-2 flex items-center gap-2">
          <p className="text-[12px] text-[#B91C1C]">
            Backend unreachable — enter a pincode to use local fallback.
          </p>
          <button
            type="button"
            onClick={handleBackendFallback}
            disabled={!pincode || !/^\d{6}$/.test(pincode)}
            className="text-[11px] font-semibold underline underline-offset-2 opacity-75 hover:opacity-100 shrink-0 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Use local fallback
          </button>
        </div>
      )}
    </div>
  );
};
