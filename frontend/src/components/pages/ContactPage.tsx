import React, { useCallback, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import {
  CONTACT_TOPICS,
  type ContactTopic,
  validateContactForm,
} from '../../utils/contactLogic';
import { submitContact } from '../../lib/api';
import type { ContactResult } from '../../lib/api';
import { FooterWaveDivider } from '../common/WaveDivider';

interface ContactPageProps {
  onBackHome: () => void;
  onExploreFlavors: () => void;
}

const ContactPage: React.FC<ContactPageProps> = ({
  onBackHome,
  onExploreFlavors,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<ContactTopic>('Order & Delivery Support');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ContactResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const payload = { name, email, topic, message };
      const validation = validateContactForm(payload);
      if (!validation.valid) {
        setError(validation.error ?? 'Please fill in all required fields.');
        return;
      }
      setError(null);
      setSubmitting(true);
      try {
        const result = await submitContact(payload);
        setReceipt(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to send message.');
      } finally {
        setSubmitting(false);
      }
    },
    [name, email, topic, message]
  );

  const handleReset = () => {
    setName('');
    setEmail('');
    setTopic('Order & Delivery Support');
    setMessage('');
    setError(null);
    setReceipt(null);
  };

  return (
    <div className="w-full bg-[#FAF5EC] text-[#111111]">
      <section className="w-full pt-7 sm:pt-10 pb-14 sm:pb-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 lg:px-12">
          {/* Breadcrumb Navigation */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center gap-2 text-[12px] sm:text-[13px] text-[#111111]/70"
          >
            <button
              type="button"
              onClick={onBackHome}
              className="hover:text-[#3D8A9C] hover:underline underline-offset-4 transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
            <span className="text-[#111111] font-medium">Contact</span>
          </nav>

          {/* Page Title */}
          <div className="mt-4 sm:mt-6 mb-10 sm:mb-12 text-center max-w-[660px] mx-auto">
            <h1
              className="font-bold text-[#111111] text-[30px] sm:text-[42px] leading-[1.12] tracking-[-0.02em]"
              style={{ textWrap: 'balance' }}
            >
              Contact Us
            </h1>
            <p className="mt-3 text-[14px] sm:text-[16px] leading-[1.6] text-[#111111]/75">
              Questions about an order, cafe stockists, or custom floral hampers? Write to our kitchen team and we will respond within one business day.
            </p>
          </div>

          {/* Two-Column Support & Form Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Info Column */}
            <aside className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-white border border-[#111111]/10 p-6 shadow-xs">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#3D8A9C]/12 text-[#2E7A8B] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-[15px] font-bold text-[#111111]">
                      Customer Care
                    </h2>
                    <p className="mt-1 text-[13.5px] leading-[1.55] text-[#111111]/75">
                      For order tracking, chilled shipping queries, or flavour recommendations:
                    </p>
                    <a
                      href="mailto:care@bloomonade.in"
                      className="mt-2 inline-block text-[14px] font-semibold text-[#2E7A8B] hover:underline underline-offset-4"
                    >
                      care@bloomonade.in
                    </a>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#111111]/10 p-6 shadow-xs">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#DC8638]/15 text-[#B8681E] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-[15px] font-bold text-[#111111]">
                      Tasting Studio
                    </h2>
                    <p className="mt-1 text-[13.5px] leading-[1.55] text-[#111111]/75">
                      12th Main Road, Indiranagar
                      <br />
                      Bengaluru, Karnataka 560038
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#111111]/10 p-6 shadow-xs">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#3D8A9C]/12 text-[#2E7A8B] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-[15px] font-bold text-[#111111]">
                      Dispatch & Support Hours
                    </h2>
                    <p className="mt-1 text-[13.5px] leading-[1.55] text-[#111111]/75">
                      Monday – Saturday · 10:00 AM to 6:30 PM IST
                    </p>
                    <p className="mt-1.5 text-[12.5px] text-[#111111]/60">
                      Pan-India express dispatch across major metros.
                    </p>
                  </div>
                </div>
              </div>
            </aside>

            {/* Right Message Form Card */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#111111]/10 p-6 sm:p-8 shadow-sm">
              {receipt ? (
                <div
                  data-testid="contact-success"
                  className="py-6 text-center space-y-4"
                >
                  <CheckCircle2 className="w-12 h-12 text-[#3B8D67] mx-auto" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2E7A8B]">
                      Reference ID · {receipt.referenceId}
                    </p>
                    <h2 className="mt-1 font-bold text-[22px] sm:text-[24px] text-[#111111]">
                      Message Sent
                    </h2>
                    <p className="mt-2 text-[14px] leading-[1.6] text-[#111111]/80 max-w-[440px] mx-auto">
                      Thank you, <span className="font-semibold text-[#111111]">{receipt.name}</span>. We received your <span className="font-semibold text-[#111111]">{receipt.topic}</span> inquiry and will reply to <span className="font-semibold text-[#111111]">{receipt.email}</span> shortly.
                    </p>
                  </div>
                  <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={onExploreFlavors}
                      className="w-full sm:w-auto px-7 py-2.5 rounded-full bg-[#111111] text-white text-[13.5px] font-semibold hover:bg-[#3D8A9C] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Shop All Flavours</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-full border border-[#111111]/25 text-[#111111] text-[13.5px] font-semibold hover:bg-[#FAF5EC] transition-colors cursor-pointer"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="mb-2">
                    <h2 className="text-[20px] sm:text-[22px] font-bold text-[#111111]">
                      Send us a message
                    </h2>
                    <p className="mt-1 text-[13.5px] text-[#111111]/65">
                      Tell us how we can help and our Bengaluru team will take care of it.
                    </p>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      data-testid="contact-error"
                      className="px-4 py-3 rounded-xl bg-[#DC374D]/10 border border-[#DC374D]/25 text-[#B82438] text-[13px] font-medium"
                    >
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                      >
                        Full Name <span className="text-[#DC374D]">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="e.g. Meera Nair"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#3D8A9C]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                      >
                        Email Address <span className="text-[#DC374D]">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="you@domain.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#3D8A9C]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                    >
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value as ContactTopic)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] focus:outline-none focus:border-[#3D8A9C]"
                    >
                      {CONTACT_TOPICS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-[12px] font-semibold text-[#111111] mb-1.5"
                    >
                      Message <span className="text-[#DC374D]">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Write your question, order ID, or event request..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF5EC]/40 text-[14px] text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#3D8A9C] resize-y min-h-[112px]"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <p className="text-[12px] text-[#111111]/55">
                      We typically respond within 24 hours on business days.
                    </p>
                    <button
                      type="submit"
                      data-testid="contact-submit"
                      disabled={submitting}
                      className={`w-full sm:w-auto px-7 py-3 rounded-full font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 ${
                        submitting
                          ? 'bg-[#111111]/40 text-[#111111]/60 cursor-not-allowed'
                          : 'bg-[#111111] text-white hover:bg-[#3D8A9C]'
                      }`}
                    >
                      {submitting ? (
                        <>
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>Sending…</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>Send Message</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <FooterWaveDivider topBg="#FAF5EC" bottomBg="#DC8638" />
    </div>
  );
};

export default ContactPage;
