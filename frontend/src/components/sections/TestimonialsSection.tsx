import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TESTIMONIALS } from '../../data/folkData';
import { FolkCanSvg } from '../common/FolkCanSvg';
import { DualWaveDivider } from '../common/WaveDivider';

const TOTAL = TESTIMONIALS.length;
const CLONED_TESTIMONIALS = [...TESTIMONIALS, ...TESTIMONIALS, ...TESTIMONIALS];

export const TestimonialsSection: React.FC = () => {
  const [trackIndex, setTrackIndex] = useState(TOTAL);
  const [isAnimating, setIsAnimating] = useState(true);
  const [cardsPerView, setCardsPerView] = useState(3);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const mqDesktop = window.matchMedia('(min-width: 768px)');
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncViewport = () => setCardsPerView(mqDesktop.matches ? 3 : 1);
    const syncMotion = () => setPrefersReducedMotion(mqMotion.matches);

    syncViewport();
    syncMotion();

    mqDesktop.addEventListener('change', syncViewport);
    mqMotion.addEventListener('change', syncMotion);
    return () => {
      mqDesktop.removeEventListener('change', syncViewport);
      mqMotion.removeEventListener('change', syncMotion);
    };
  }, []);

  const handleCycle = useCallback((dir: 'prev' | 'next') => {
    setIsAnimating(true);
    setTrackIndex((curr) => {
      const next = dir === 'next' ? curr + 1 : curr - 1;
      const maxValid = CLONED_TESTIMONIALS.length - cardsPerView;
      if (next > maxValid || next < 0) {
        return TOTAL;
      }
      return next;
    });
  }, [cardsPerView]);

  const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;
    if (trackIndex >= TOTAL * 2) {
      setIsAnimating(false);
      setTrackIndex(trackIndex - TOTAL);
    } else if (trackIndex < TOTAL) {
      setIsAnimating(false);
      setTrackIndex(trackIndex + TOTAL);
    }
  };

  useEffect(() => {
    if (isAnimating) return;
    let rafInner = 0;
    const rafOuter = requestAnimationFrame(() => {
      rafInner = requestAnimationFrame(() => {
        setIsAnimating(true);
      });
    });
    return () => {
      cancelAnimationFrame(rafOuter);
      cancelAnimationFrame(rafInner);
    };
  }, [isAnimating]);

  const activeDotIndex = ((trackIndex % TOTAL) + TOTAL) % TOTAL;
  const translatePct = (trackIndex * 100) / cardsPerView;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
      const delta = endX - touchStartX.current;
      if (delta <= -40) {
        handleCycle('next');
      } else if (delta >= 40) {
        handleCycle('prev');
      }
    }
    touchStartX.current = null;
  };

  return (
    <section
      id="testimonials"
      className="relative w-full bg-[#FAF5EC] text-[#111111] overflow-hidden"
    >
      <div className="max-w-[1260px] mx-auto pt-16 sm:pt-24 md:pt-28 pb-10 sm:pb-14 md:pb-16 px-4 sm:px-8">
        {/* Centered Header */}
        <div className="text-center max-w-[680px] mx-auto mb-10 sm:mb-14">
          <h2
            className="font-bold text-[#111111] tracking-[-0.025em] leading-[1.15] text-[clamp(1.95rem,4vw,3.15rem)]"
            style={{ textWrap: 'balance' }}
          >
            Why Drinkers Choose Bloomonade
          </h2>
          <p className="mt-3 text-[13px] sm:text-[14px] text-[#111111]/75 font-normal">
            People across India choose Bloomonade™ for flower-crafted refreshment with zero fizz and zero caffeine.
          </p>
        </div>

        {/* 3-Card Scrolling Carousel with Left / Right Arrows */}
        <div className="relative flex items-center">
          <button
            type="button"
            onClick={() => handleCycle('prev')}
            aria-label="Previous testimonial"
            className="hidden sm:flex absolute -left-3 md:-left-5 z-10 w-10 h-10 rounded-full bg-white border border-[#111111]/15 text-[#111111] items-center justify-center shadow-sm hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            className="w-full overflow-hidden mx-0 sm:mx-5 py-3"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div
              onTransitionEnd={handleTransitionEnd}
              className={`flex items-stretch -mx-2 sm:-mx-3 ${
                isAnimating && !prefersReducedMotion
                  ? 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                  : 'transition-none'
              }`}
              style={{
                transform: `translate3d(-${translatePct}%, 0, 0)`,
              }}
            >
              {CLONED_TESTIMONIALS.map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className="w-full md:w-1/3 shrink-0 px-2 sm:px-3 flex"
                >
                  <article className="w-full bg-white border border-[#111111]/8 p-7 sm:p-8 flex flex-col justify-between min-h-[270px] sm:min-h-[295px] shadow-[0_8px_28px_rgba(17,17,17,0.05)]">
                    <div>
                      <div className="flex items-center gap-1 mb-5" aria-label="5 out of 5 stars">
                        {[0, 1, 2, 3, 4].map((starIdx) => (
                          <svg
                            key={starIdx}
                            viewBox="0 0 20 20"
                            className="w-4 h-4 fill-[#F5B800]"
                            aria-hidden="true"
                          >
                            <path d="M10 1.5l2.57 5.21 5.75 .84-4.16 4.05 .98 5.73L10 14.62l-5.14 2.71 .98-5.73L1.68 7.55l5.75-.84L10 1.5z" />
                          </svg>
                        ))}
                      </div>

                      <blockquote className="text-[13px] sm:text-[14px] leading-[1.6] text-[#111111] font-medium">
                        “{item.quote}”
                      </blockquote>
                    </div>

                    <div className="mt-7 flex items-center gap-2.5">
                      <div className="w-7 h-10 flex items-center justify-center shrink-0">
                        <FolkCanSvg variant={item.canVariant} size="sm" className="w-7 h-10" />
                      </div>
                      <span className="text-[13px] font-semibold text-[#111111]">
                        {item.author}
                      </span>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleCycle('next')}
            aria-label="Next testimonial"
            className="hidden sm:flex absolute -right-3 md:-right-5 z-10 w-10 h-10 rounded-full bg-white border border-[#111111]/15 text-[#111111] items-center justify-center shadow-sm hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Mobile Carousel Navigation Controls */}
        <div className="mt-6 flex sm:hidden items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => handleCycle('prev')}
            aria-label="Previous testimonial mobile"
            className="w-11 h-11 rounded-full bg-white border border-[#111111]/20 text-[#111111] flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-[12px] font-semibold tabular-nums text-[#111111]/80">
            {activeDotIndex + 1} / {TOTAL}
          </span>
          <button
            type="button"
            onClick={() => handleCycle('next')}
            aria-label="Next testimonial mobile"
            className="w-11 h-11 rounded-full bg-white border border-[#111111]/20 text-[#111111] flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Gradient Wave Divider into Creator Stories Section */}
      <DualWaveDivider topBg="#FAF5EC" ribbonGradient bottomBg="#FFFAFF" />
    </section>
  );
};
