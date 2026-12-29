import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { TOP_TEN_FLAVOURS } from '../../data/folkData';
import {
  validatePrApplication,
  type PrAudienceTier,
  type PrSocialPlatform,
} from '../../utils/prApplicationLogic';
import { PR_AUDIENCE_TIERS, PR_SOCIAL_PLATFORMS } from '../../utils/prApplicationLogic';
import { submitPrApplication } from '../../lib/api';
import type { PRResult } from '../../lib/api';

interface PrApplicationModalProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL_FLAVOUR = 'Surprise Trio (Our Pick)';

/** Extract a representative follower count from the audience tier label. */
function parseFollowerCount(tier: string): number | undefined {
  const match = tier.match(/(\d+)K/);
  if (!match) return undefined;
  return parseInt(match[1], 1) * 1000;
}

const PrApplicationModal: React.FC<PrApplicationModalProps> = ({
  open,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [platform, setPlatform] = useState<PrSocialPlatform>('Instagram');
  const [handle, setHandle] = useState('');
  const [audienceTier, setAudienceTier] = useState<PrAudienceTier>('10K – 50K (Micro)');
  const [city, setCity] = useState('');
  const [preferredFlavour, setPreferredFlavour] = useState(INITIAL_FLAVOUR);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<PRResult | null>(null);

  const handleClose = useCallback(() => {
    if (result) {
      setFullName('');
      setEmail('');
      setContactNo('');
      setPlatform('Instagram');
      setHandle('');
      setAudienceTier('10K – 50K (Micro)');
      setCity('');
      setPreferredFlavour(INITIAL_FLAVOUR);
      setNote('');
      setError(null);
      setResult(null);
    } else {
      setError(null);
    }
    onClose();
  }, [result, onClose]);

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

  if (!open) return null;

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const payload = {
        fullName,
        email,
        contactNo,
        platform,
        handle,
        audienceTier,
        city,
        preferredFlavour,
        note,
      };

      const validation = validatePrApplication(payload);
      if (!validation.valid) {
        setError(validation.error ?? 'Please fill in all required fields.');
        return;
      }

      setError(null);
      setSubmitting(true);

      // Map frontend fields to backend schema
      const backendInput = {
        creatorName: fullName.trim(),
        creatorEmail: email.trim(),
        creatorPhone: contactNo.trim() || undefined,
        socialMediaHandles: { [platform]: handle.trim() },
        followerCount: parseFollowerCount(audienceTier),
        category: preferredFlavour,
        message: note.trim() || 'No message provided.',
      };

      try {
        const res = await submitPrApplication(backendInput);
        setResult(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to submit application.');
      } finally {
        setSubmitting(false);
      }
    },
    [fullName, email, contactNo, platform, handle, audienceTier, city, preferredFlavour, note]
  );

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setContactNo('');
    setPlatform('Instagram');
    setHandle('');
    setAudienceTier('10K – 50K (Micro)');
    setCity('');
    setPreferredFlavour(INITIAL_FLAVOUR);
    setNote('');
    setError(null);
    setResult(null);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label="Apply for Bloomonade PR Package"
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
        <div className="relative w-full max-w-[440px] sm:max-w-[580px] max-h-[90dvh] overflow-y-auto overscroll-contain bg-[#FAF5EC] text-[#111111] rounded-none shadow-2xl border border-[#111111]/10">
          <div className="px-5 py-5 sm:px-8 sm:py-6 border-b border-[#111111]/10 flex items-start justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2E8E99]">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Creator PR Package
              </p>
              <h2 className="mt-1 font-bold text-[22px] sm:text-[26px] leading-tight tracking-[-0.02em]">
                Apply for Our PR Package
              </h2>
              <p className="mt-1.5 text-[13px] leading-snug text-[#111111]/75 max-w-[420px]">
                Share your creator details below and our team will review your profile for a complimentary Bloomonade™ tasting box.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close PR package form"
              className="w-9 h-9 rounded-full bg-white border border-[#111111]/15 flex items-center justify-center shrink-0 hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 sm:p-8 bg-white">
            {result ? (
              <div data-testid="pr-modal-success" className="py-4 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#3B8D67] mx-auto" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#39A1AC]">
                    Reference ID · {result.referenceId}
                  </p>
                  <h3 className="mt-1 font-bold text-[22px] text-[#111111]">
                    Application Received!
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#111111]/80 max-w-[400px] mx-auto">
                    Thank you, <span className="font-semibold text-[#111111]">{result.creatorName}</span>. Our PR team received your application (status: <span className="font-semibold text-[#111111]">{result.status}</span>) and will reach out to <span className="font-semibold text-[#111111]">{result.creatorEmail}</span> shortly.
                  </p>
                </div>
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full sm:w-auto px-7 py-2.5 rounded-full bg-[#111111] text-white text-[13px] font-semibold hover:bg-[#39A1AC] transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-full border border-[#111111]/25 text-[#111111] text-[13px] font-semibold hover:bg-[#FAF5EC] transition-colors cursor-pointer"
                  >
                    Submit Another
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="pr-modal-name"
                      className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                    >
                      Full Name <span className="text-[#DC374D]">*</span>
                    </label>
                    <input
                      id="pr-modal-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ananya Verma"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#3D8A9C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="pr-modal-email"
                      className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                    >
                      Email Address <span className="text-[#DC374D]">*</span>
                    </label>
                    <input
                      id="pr-modal-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#3D8A9C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="pr-modal-platform"
                      className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                    >
                      Primary Platform
                    </label>
                    <select
                      id="pr-modal-platform"
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value as PrSocialPlatform)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                    >
                      {PR_SOCIAL_PLATFORMS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="pr-modal-handle"
                      className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                    >
                      Handle / Profile Link <span className="text-[#DC374D]">*</span>
                    </label>
                    <input
                      id="pr-modal-handle"
                      type="text"
                      required
                      value={handle}
                      onChange={(e) => setHandle(e.target.value)}
                      placeholder="@yourhandle"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#3D8A9C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="pr-modal-followers"
                      className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                    >
                      Audience Size
                    </label>
                    <select
                      id="pr-modal-followers"
                      value={audienceTier}
                      onChange={(e) => setAudienceTier(e.target.value as PrAudienceTier)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                    >
                      {PR_AUDIENCE_TIERS.map((tier) => (
                        <option key={tier} value={tier}>
                          {tier}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="pr-modal-city"
                      className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                    >
                      Location <span className="text-[#DC374D]">*</span>
                    </label>
                    <input
                      id="pr-modal-city"
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Mumbai, India"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#3D8A9C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="pr-modal-contact-no"
                      className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                    >
                      Contact No. <span className="text-[#DC374D]">*</span>
                    </label>
                    <input
                      id="pr-modal-contact-no"
                      type="tel"
                      inputMode="tel"
                      required
                      value={contactNo}
                      onChange={(e) => setContactNo(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#3D8A9C] tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="pr-modal-flavour"
                      className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                    >
                      Preferred Flavour to Sample
                    </label>
                    <select
                      id="pr-modal-flavour"
                      value={preferredFlavour}
                      onChange={(e) => setPreferredFlavour(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                    >
                      <option value={INITIAL_FLAVOUR}>{INITIAL_FLAVOUR}</option>
                      {TOP_TEN_FLAVOURS.map((flavour) => (
                        <option key={flavour.id} value={flavour.name}>
                          {flavour.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="pr-modal-note"
                    className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                  >
                    Content Style / Collaboration Idea (Optional)
                  </label>
                  <textarea
                    id="pr-modal-note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Share how you'd love to feature Bloomonade..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#3D8A9C] resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-full border border-[#111111]/25 text-[#111111] text-[13px] font-semibold hover:bg-[#FAF5EC] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className={`w-full sm:w-auto px-7 py-2.5 rounded-full font-semibold transition-colors cursor-pointer shrink-0 ${
                      submitting
                        ? 'bg-[#111111]/40 text-[#111111]/60 cursor-not-allowed'
                        : 'bg-[#111111] text-white hover:bg-[#3D8A9C]'
                    }`}
                  >
                    {submitting ? 'Submitting…' : 'Submit Application'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default PrApplicationModal;
