import React from 'react';
import { HERO_DUO_IMAGE } from '../../data/folkData';
import { DualWaveDivider } from '../common/WaveDivider';

const SparkleDashes: React.FC = () => (
  <g stroke="#FBE178" strokeWidth="2.4" strokeLinecap="round" fill="none">
    <line x1="3" y1="11" x2="8.5" y2="12.5" />
    <line x1="6.5" y1="4.5" x2="11.5" y2="8.5" />
    <line x1="13.5" y1="2" x2="15" y2="7" />
  </g>
);

const ZeroCaffeineIcon: React.FC = () => (
  <svg
    viewBox="0 0 64 58"
    className="w-7 h-7 min-[390px]:w-8 min-[390px]:h-8 min-[420px]:w-9 min-[420px]:h-9 sm:w-11 sm:h-11 md:w-[54px] md:h-[49px] lg:w-[68px] lg:h-[62px] xl:w-[80px] xl:h-[72px] shrink-0"
    aria-hidden="true"
  >
    <SparkleDashes />
    <g
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M 27,12 C 25,16 29,18 27,22" stroke="#FBE178" strokeWidth="2.2" />
      <path d="M 35,11 C 33,15 37,17 35,21" stroke="#FBE178" strokeWidth="2.2" />
      <path d="M 19,27 L 43,27 C 43,39 37,44 31,44 C 25,44 19,39 19,27 Z" />
      <path d="M 43,29 C 49,29 49,38 42,38" />
      <line x1="15" y1="48" x2="47" y2="48" />
      <line x1="16" y1="45" x2="46" y2="15" />
    </g>
  </svg>
);

const ZeroCarbonationIcon: React.FC = () => (
  <svg
    viewBox="0 0 64 58"
    className="w-7 h-7 min-[390px]:w-8 min-[390px]:h-8 min-[420px]:w-9 min-[420px]:h-9 sm:w-11 sm:h-11 md:w-[54px] md:h-[49px] lg:w-[68px] lg:h-[62px] xl:w-[80px] xl:h-[72px] shrink-0"
    aria-hidden="true"
  >
    <SparkleDashes />
    <g
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="25" cy="36" r="8" />
      <circle cx="42" cy="23" r="6" />
      <circle cx="42" cy="39" r="3.2" />
      <line x1="18" y1="15" x2="47" y2="46" />
    </g>
  </svg>
);

const ZeroFlavoursIcon: React.FC = () => (
  <svg
    viewBox="0 0 64 58"
    className="w-7 h-7 min-[390px]:w-8 min-[390px]:h-8 min-[420px]:w-9 min-[420px]:h-9 sm:w-11 sm:h-11 md:w-[54px] md:h-[49px] lg:w-[68px] lg:h-[62px] xl:w-[80px] xl:h-[72px] shrink-0"
    aria-hidden="true"
  >
    <SparkleDashes />
    <g
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M 33,13 C 42,24 45,31 45,37 C 45,44 39.5,49 33,49 C 26.5,49 21,44 21,37 C 21,31 24,24 33,13 Z" />
      <path d="M 33,24 L 33,45" strokeWidth="2" />
      <path d="M 33,35 L 39,30" strokeWidth="2" />
      <line x1="17" y1="45" x2="47" y2="17" />
    </g>
  </svg>
);

const ZeroSweetenersIcon: React.FC = () => (
  <svg
    viewBox="0 0 64 58"
    className="w-7 h-7 min-[390px]:w-8 min-[390px]:h-8 min-[420px]:w-9 min-[420px]:h-9 sm:w-11 sm:h-11 md:w-[54px] md:h-[49px] lg:w-[68px] lg:h-[62px] xl:w-[80px] xl:h-[72px] shrink-0"
    aria-hidden="true"
  >
    <SparkleDashes />
    <g
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="33,15 47,23 47,39 33,47 19,39 19,23" />
      <polyline points="19,23 33,31 47,23" />
      <line x1="33" y1="31" x2="33" y2="47" />
      <line x1="16" y1="43" x2="48" y2="18" />
    </g>
  </svg>
);

export const HeroSection: React.FC = () => {
  return (
    <section
      id="top"
      className="relative w-full bg-[#3D8A9C] text-white overflow-hidden pt-4 sm:pt-8 md:pt-10"
    >
      <div className="relative z-10 max-w-[1280px] mx-auto px-2 sm:px-6 lg:px-8 flex flex-col items-center">
        {/* Arched Display Headline: "Flower Crafted Lemonades" */}
        <h1 className="w-full max-w-[920px] mx-auto px-2 sm:px-0 text-center select-none">
          <span className="sr-only">Bloomonade Flower Crafted Lemonades</span>
          <svg
            viewBox="0 0 1000 175"
            className="w-full h-auto overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <path
                id="hero-arch-curve"
                d="M 30,152 Q 500,26 970,152"
              />
            </defs>
            <text
              fill="#FFFFFF"
              fontSize="64"
              fontWeight="800"
              letterSpacing="-1.2"
              fontFamily="Poppins, sans-serif"
            >
              <textPath
                href="#hero-arch-curve"
                startOffset="50%"
                textAnchor="middle"
              >
                Flower Crafted Lemonades
              </textPath>
            </text>
          </svg>
        </h1>

        {/* 2 Bottles Lineup + Sideways Tags & Arrows (Mobile + Desktop) */}
        <div className="w-full max-w-[1160px] mx-auto mt-2 sm:mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-1 min-[390px]:gap-1.5 sm:gap-3 md:gap-4 lg:gap-6">
          {/* Left Side Tags (Mobile + Desktop) */}
          <div className="flex flex-col justify-between h-full py-2 min-[390px]:py-3 sm:py-6 md:py-16 lg:py-20 xl:py-24 gap-4 sm:gap-8 md:gap-12 items-end select-none">
            {/* Top-Left: Zero caffeine + arrow pointing down-right */}
            <div className="flex flex-col md:flex-row items-end md:items-center gap-1 md:gap-2 lg:gap-3">
              <div className="flex items-center gap-1 min-[390px]:gap-1.5 sm:gap-2 lg:gap-2.5 -translate-x-1.5 min-[390px]:-translate-x-2 sm:-translate-x-4 md:translate-x-0">
                <ZeroCaffeineIcon />
                <p className="font-hand text-[17.5px] min-[390px]:text-[19px] min-[420px]:text-[21px] sm:text-[24px] md:text-[24px] lg:text-[31px] xl:text-[34px] font-bold leading-[0.9] text-white whitespace-nowrap -rotate-[2deg]">
                  Zero
                  <br />
                  caffeine
                </p>
              </div>
              <svg
                viewBox="0 0 92 56"
                className="w-9 h-[22px] sm:w-12 sm:h-8 md:w-12 md:h-8 lg:w-20 lg:h-13 xl:w-24 shrink-0 overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M 4,14 C 36,10 64,22 84,44"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  className="md:[stroke-width:2.6]"
                  strokeLinecap="round"
                />
                <path
                  d="M 73,45 L 85,45 L 82,33"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  className="md:[stroke-width:2.6]"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Bottom-Left: Zero carbonation + arrow pointing up-right */}
            <div className="flex flex-col-reverse md:flex-row items-end md:items-center gap-1 md:gap-2 lg:gap-3">
              <div className="flex items-center gap-1 min-[390px]:gap-1.5 sm:gap-2 lg:gap-2.5">
                <ZeroCarbonationIcon />
                <p className="font-hand text-[17.5px] min-[390px]:text-[19px] min-[420px]:text-[21px] sm:text-[24px] md:text-[24px] lg:text-[31px] xl:text-[34px] font-bold leading-[0.9] text-white whitespace-nowrap -rotate-[2deg]">
                  Zero
                  <br />
                  carbonation
                </p>
              </div>
              <svg
                viewBox="0 0 92 56"
                className="w-9 h-[22px] sm:w-12 sm:h-8 md:w-12 md:h-8 lg:w-20 lg:h-13 xl:w-24 shrink-0 overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M 4,44 C 24,22 52,16 84,20"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  className="md:[stroke-width:2.6]"
                  strokeLinecap="round"
                />
                <path
                  d="M 75,13 L 85,20 L 74,27"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  className="md:[stroke-width:2.6]"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Center Bottles Stage (tight crop so side tags sit directly beside bottles on mobile & desktop) */}
          <div className="w-[122px] min-[390px]:w-[134px] min-[420px]:w-[146px] sm:w-[215px] md:w-[260px] lg:w-[295px] xl:w-[320px] mx-auto shrink-0">
            <svg
              viewBox="328 108 544 748"
              className="w-full h-auto block"
              role="img"
              aria-label="Two Bloomonade flower-crafted lemonade bottles: Lavender & Pea Flower and Rose & Roselle"
            >
              <defs>
                <filter id="hero-bottle-feather">
                  <feGaussianBlur stdDeviation="0.6" />
                </filter>
                <mask id="hero-bottles-mask">
                  <rect x="0" y="0" width="1200" height="896" fill="#000000" />
                  <g fill="#FFFFFF" filter="url(#hero-bottle-feather)">
                    {/* Left bottle silhouette: Lavender & Pea Flower */}
                    <path d="M 403,121 L 511,121 C 521,121 524,128 524,138 L 524,202 Q 518,220 523,244 L 523,292 C 548,322 571,362 571,402 C 571,434 565,460 563,480 C 561,535 562,585 566,650 C 569,705 571,745 571,772 C 571,790 567,802 563,811 C 556,823 524,830 458,830 C 392,830 358,823 352,811 C 347,802 343,790 343,772 C 343,745 346,705 349,650 C 353,585 354,535 352,480 C 350,460 343,434 343,402 C 343,362 367,322 392,292 L 392,244 Q 397,220 391,202 L 391,138 C 391,128 394,121 403,121 Z" />
                    {/* Right bottle silhouette: Rose & Roselle */}
                    <path d="M 688,121 L 799,121 C 808,121 811,128 811,138 L 811,202 Q 805,220 810,244 L 810,292 C 835,322 859,362 859,402 C 859,434 853,460 850,480 C 848,535 849,585 853,650 C 856,705 858,745 858,772 C 858,790 854,802 850,811 C 844,823 810,830 744,830 C 678,830 644,823 638,811 C 633,802 629,790 629,772 C 629,745 632,705 635,650 C 639,585 640,535 638,480 C 636,460 629,434 629,402 C 629,362 653,322 677,292 L 677,244 Q 682,220 677,202 L 677,138 C 677,128 680,121 688,121 Z" />
                  </g>
                </mask>
              </defs>
              {/* White sticker border behind both bottles across all views */}
              <g
                fill="#FFFFFF"
                stroke="#FFFFFF"
                strokeWidth="12"
                strokeLinejoin="round"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M 403,121 L 511,121 C 521,121 524,128 524,138 L 524,202 Q 518,220 523,244 L 523,292 C 548,322 571,362 571,402 C 571,434 565,460 563,480 C 561,535 562,585 566,650 C 569,705 571,745 571,772 C 571,790 567,802 563,811 C 556,823 524,830 458,830 C 392,830 358,823 352,811 C 347,802 343,790 343,772 C 343,745 346,705 349,650 C 353,585 354,535 352,480 C 350,460 343,434 343,402 C 343,362 367,322 392,292 L 392,244 Q 397,220 391,202 L 391,138 C 391,128 394,121 403,121 Z" />
                <path d="M 688,121 L 799,121 C 808,121 811,128 811,138 L 811,202 Q 805,220 810,244 L 810,292 C 835,322 859,362 859,402 C 859,434 853,460 850,480 C 848,535 849,585 853,650 C 856,705 858,745 858,772 C 858,790 854,802 850,811 C 844,823 810,830 744,830 C 678,830 644,823 638,811 C 633,802 629,790 629,772 C 629,745 632,705 635,650 C 639,585 640,535 638,480 C 636,460 629,434 629,402 C 629,362 653,322 677,292 L 677,244 Q 682,220 677,202 L 677,138 C 677,128 680,121 688,121 Z" />
              </g>
              <image
                href={HERO_DUO_IMAGE}
                x="0"
                y="0"
                width="1200"
                height="896"
                preserveAspectRatio="xMidYMid meet"
                mask="url(#hero-bottles-mask)"
              />
            </svg>
          </div>

          {/* Right Side Tags (Mobile + Desktop) */}
          <div className="flex flex-col justify-between h-full py-2 min-[390px]:py-3 sm:py-6 md:py-16 lg:py-20 xl:py-24 gap-4 sm:gap-8 md:gap-12 items-start select-none">
            {/* Top-Right: Zero artificial flavours & colours + arrow pointing down-left */}
            <div className="flex flex-col-reverse md:flex-row items-start md:items-start gap-1 md:gap-1.5 lg:gap-2">
              <svg
                viewBox="0 0 92 56"
                className="w-9 h-[22px] sm:w-12 sm:h-8 md:w-12 md:h-8 lg:w-20 lg:h-13 xl:w-24 md:translate-y-2 lg:translate-y-3 shrink-0 overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M 86,12 C 66,34 38,44 8,36"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  className="md:[stroke-width:2.6]"
                  strokeLinecap="round"
                />
                <path
                  d="M 16,29 L 7,36 L 16,44"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  className="md:[stroke-width:2.6]"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="flex items-center gap-1 min-[390px]:gap-1.5 sm:gap-2 lg:gap-2.5 md:-mt-1 lg:-mt-1.5">
                <ZeroFlavoursIcon />
                <p className="font-hand text-[14.5px] min-[390px]:text-[16px] min-[420px]:text-[17.5px] sm:text-[22px] md:text-[23px] lg:text-[29px] xl:text-[33px] font-bold leading-[0.9] text-white whitespace-nowrap -rotate-[2deg]">
                  Zero artificial
                  <br />
                  flavours &amp;
                  <br className="md:hidden" />{' '}
                  colours
                </p>
              </div>
            </div>

            {/* Bottom-Right: Zero artificial sweeteners + arrow pointing up-left */}
            <div className="flex flex-col md:flex-row items-start md:items-center gap-1 md:gap-2 lg:gap-3">
              <svg
                viewBox="0 0 92 56"
                className="w-9 h-[22px] sm:w-12 sm:h-8 md:w-12 md:h-8 lg:w-20 lg:h-13 xl:w-24 shrink-0 overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M 86,40 C 64,20 38,16 8,20"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  className="md:[stroke-width:2.6]"
                  strokeLinecap="round"
                />
                <path
                  d="M 17,13 L 7,20 L 18,27"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  className="md:[stroke-width:2.6]"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="flex items-center gap-1 min-[390px]:gap-1.5 sm:gap-2 lg:gap-2.5">
                <ZeroSweetenersIcon />
                <p className="font-hand text-[14.5px] min-[390px]:text-[16px] min-[420px]:text-[17.5px] sm:text-[22px] md:text-[23px] lg:text-[29px] xl:text-[33px] font-bold leading-[0.9] text-white whitespace-nowrap -rotate-[2deg]">
                  Zero artificial
                  <br />
                  sweeteners
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Flavour Availability Caption & Bloomonade Logo Lockup */}
        <div className="w-full max-w-[560px] mx-auto mt-5 sm:mt-7 pb-8 sm:pb-12 flex flex-col items-center text-center">
          <p className="text-[16px] sm:text-[22px] md:text-[26px] font-bold tracking-[-0.025em] leading-tight text-white">
            *available in 2 different flavours
          </p>

          <div className="mt-3.5 sm:mt-5 inline-flex items-start justify-center gap-1 max-w-full">
            <img
              src="/assets/bloomonade-wordmark.png"
              alt="Bloomonade"
              referrerPolicy="no-referrer"
              className="h-[28px] min-[380px]:h-[32px] sm:h-[42px] md:h-[50px] w-auto max-w-[88vw] block object-contain select-none"
            />
            <span
              className="text-white text-[12px] sm:text-[16px] md:text-[18px] font-semibold leading-none -mt-0.5 select-none shrink-0"
              aria-hidden="true"
            >
              ®
            </span>
          </div>
        </div>
      </div>

      {/* Dual-Layer Wave Divider into Matte Carrot Section */}
      <div className="-mt-1 sm:-mt-2 relative z-20">
        <DualWaveDivider topBg="transparent" ribbonColor="#DC8638" bottomBg="#F5D8BC" />
      </div>
    </section>
    );
};
