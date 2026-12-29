import { useCallback, useState } from 'react';
import { checkPincode } from '../lib/api';
import type { CheckPincodeResult } from '../lib/api';

export interface UsePincodeReturn {
  result: CheckPincodeResult | null;
  loading: boolean;
  error: string | null;
  check: (pincode: string) => Promise<void>;
}

/**
 * Hook wrapping GET /api/pincode/check.
 *
 * Returns the backend result (zone, deliveryFee in paise → rupees,
 * estimatedDelivery, message) plus loading/error state. A 400 from the
 * backend means the pincode is valid but not serviceable — the result
 * is still returned (available: false) rather than treated as an error.
 */
export function usePincode(): UsePincodeReturn {
  const [result, setResult] = useState<CheckPincodeResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const check = useCallback(async (pincode: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await checkPincode(pincode);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pincode check failed');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, check };
}
