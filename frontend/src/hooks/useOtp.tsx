import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { sendOtp, verifyOtp } from '../lib/api';

export interface OtpContextType {
  email: string;
  setEmail: (email: string) => void;
  otp: string;
  setOtp: (otp: string) => void;
  token: string | null;
  step: 'idle' | 'sending' | 'verifying' | 'sent' | 'verified' | 'error';
  error: string | null;
  sendOtp: () => Promise<void>;
  verifyOtp: () => Promise<void>;
  reset: () => void;
}

export const OtpContext = createContext<OtpContextType | undefined>(undefined);

export function useOtp() {
  const ctx = useContext(OtpContext);
  if (!ctx) {
    throw new Error('useOtp must be used within an OtpProvider');
  }
  return ctx;
}

interface OtpProviderProps {
  children: React.ReactNode;
}

export function OtpProvider({ children }: OtpProviderProps) {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [step, setStep] = useState<'idle' | 'sending' | 'verifying' | 'sent' | 'verified' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleSendOtp = useCallback(async () => {
    setError(null);
    setStep('sending');
    try {
      await sendOtp(email);
      setStep('sent');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP');
      setStep('error');
    }
  }, [email]);

  const handleVerifyOtp = useCallback(async () => {
    setError(null);
    setStep('verifying');
    try {
      const res = await verifyOtp(email, otp);
      if (res.verified && res.token) {
        setToken(res.token);
        setStep('verified');
      } else {
        setError('OTP verification failed');
        setStep('error');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to verify OTP');
      setStep('error');
    }
  }, [email, otp]);

  const handleReset = useCallback(() => {
    setEmail('');
    setOtp('');
    setToken(null);
    setStep('idle');
    setError(null);
  }, []);

  const value: OtpContextType = useMemo(
    () => ({
      email,
      setEmail,
      otp,
      setOtp,
      token,
      step,
      error,
      sendOtp: handleSendOtp,
      verifyOtp: handleVerifyOtp,
      reset: handleReset,
    }),
    [email, otp, token, step, error, handleSendOtp, handleVerifyOtp, handleReset]
  );

  return <OtpContext.Provider value={value}>{children}</OtpContext.Provider>;
}
