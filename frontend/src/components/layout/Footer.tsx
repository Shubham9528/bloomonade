import React, { useState, lazy, Suspense } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { validateNewsletterEmail } from '../../utils/shopLogic';
import type { PolicyItem } from '../../data/folkData';
import { QUICK_LINK_POLICIES } from '../../data/folkData';

const PolicyModal = lazy(() => import('../../components/overlays/PolicyModal'));

interface FooterProps {
  onGoHome?: () => void;
  onOpenShopNow: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
}

export function Footer({
  onGoHome,
  onOpenShopNow,
  onOpenAbout,
  onOpenContact,
}: FooterProps) {
  const [activePolicy, setActivePolicy] = useState<PolicyItem | null>(null);
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateNewsletterEmail(email);
    if (!res.valid) {
      setErrorMsg(res.error ?? 'Invalid email');
      setSubscribed(false);
      return;
    }
    setErrorMsg(null);
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="w-full bg-[#DC8638] text-white pt-10 sm:pt-14 overflow-hidden">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 lg:px-12 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          {/* Column 1: Brand & Socials */}
          <div className="lg:col-span-4 max-w-[320px]">
            <a
              href="#top"
              aria-label="Bloomonade"
              onClick={(e) => {
                if (onGoHome) {
                  e.preventDefault();
                  onGoHome();
                }
              }}
              className="inline-flex items-start gap-0.5 hover:opacity-90 transition-opacity"
            >
              <img
                src="/assets/bloomonade-wordmark.png"
                alt="Bloomonade"
                referrerPolicy="no-referrer"
                className="h-[20px] sm:h-[22px] w-auto block object-contain select-none"
              />
              <span className="text-white text-[11px] font-bold leading-none" aria-hidden="true">
                ™
              </span>
            </a>
            <p className="mt-3 text-[13px] leading-[1.6] text-white/95 font-normal">
              Flower Crafted Lemonades · Crafted with flowers, inspired by nature. Made in India.
            </p>

            {/* Social Icons */}
            <div className="mt-8 flex items-center gap-5">
              <a
                href="#top"
                aria-label="Bloomonade on Facebook"
                className="text-white hover:opacity-75 transition-opacity"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </a>
              <a
                href="#top"
                aria-label="Bloomonade on Instagram"
                className="text-white hover:opacity-75 transition-opacity"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4.2" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="#top"
                aria-label="Bloomonade on YouTube"
                className="text-white hover:opacity-75 transition-opacity"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                  <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19C2 8.77 2 12 2 12s0 3.23.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.23 22 12 22 12s0-3.23-.42-4.81zM10 15V9l5.2 3-5.2 3z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-[14px] font-bold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-[13px] text-white/95">
              {QUICK_LINK_POLICIES.map((policy) => (
                <li key={policy.id}>
                  <button
                    type="button"
                    onClick={() => setActivePolicy(policy)}
                    className="hover:underline underline-offset-4 cursor-pointer text-left"
                  >
                    {policy.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Service */}
          <div className="lg:col-span-2">
            <h3 className="text-[14px] font-bold text-white mb-4">Service</h3>
            <ul className="space-y-2.5 text-[13px] text-white/95">
              <li>
                <button
                  type="button"
                  onClick={onOpenShopNow}
                  className="hover:underline underline-offset-4 cursor-pointer text-left"
                >
                  Shop Now
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAbout}
                  className="hover:underline underline-offset-4 cursor-pointer text-left"
                >
                  Story
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="hover:underline underline-offset-4 cursor-pointer text-left"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div className="lg:col-span-4 max-w-[340px] w-full" id="newsletter-form">
            <h3 className="text-[14px] font-bold text-white mb-4">Newsletter</h3>
            <form onSubmit={handleSubmit} noValidate>
              <label htmlFor="newsletter-email" className="sr-only">
                Enter Your Email address
              </label>
              <div className="flex items-center bg-white p-1.5 shadow-sm">
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder="Enter Your Email address"
                  className="flex-1 min-w-0 px-2.5 py-1.5 text-[12px] sm:text-[13px] text-[#111111] placeholder:text-[#111111]/45 bg-transparent focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="w-8 h-8 bg-[#DC8638] text-white flex items-center justify-center shrink-0 hover:bg-[#C77328] transition-colors cursor-pointer"
                >
                  {subscribed ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errorMsg && (
                <p role="alert" className="mt-2 text-[12px] font-medium text-[#4a0e0e] bg-white/80 px-2.5 py-1">
                  {errorMsg}
                </p>
              )}
              {subscribed && (
                <p role="status" className="mt-2 text-[12px] font-semibold text-white">
                  Thanks for subscribing! Watch your inbox for new Bloomonade pours.
                </p>
              )}
            </form>
            <p className="mt-3 text-[13px] leading-[1.5] text-white/95 font-normal">
              Stay updated on new flower-crafted lemonades across India.
            </p>
          </div>
        </div>
      </div>

      {/* Giant Edge-to-Edge Wordmark */}
      <div className="w-full overflow-hidden select-none pt-3 sm:pt-5 pb-2 sm:pb-3 px-2 sm:px-4">
        <img
          src="/assets/bloomonade-wordmark.png"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-auto block object-contain select-none"
        />
      </div>

      {activePolicy && (
        <Suspense fallback={null}>
          <PolicyModal policy={activePolicy} onClose={() => setActivePolicy(null)} />
        </Suspense>
      )}
    </footer>
  );
}
