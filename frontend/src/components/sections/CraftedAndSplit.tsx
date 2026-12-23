import React from 'react';
import { HANDS_CLINKING_IMAGE } from '../../data/folkData';
import { FooterWaveDivider, TopWaveDivider } from '../common/WaveDivider';

interface CraftedAndSplitProps {
  onShopNow: () => void;
}

export const CraftedAndSplit: React.FC<CraftedAndSplitProps> = ({ onShopNow }) => {
  return (
    <section
      id="split-pause-pour-peace"
      className="relative w-full grid grid-cols-1 md:grid-cols-2 items-stretch md:min-h-[700px] lg:min-h-[780px] xl:min-h-[880px]"
    >
      {/* Transition Wave from Creator Stories Section */}
      <div className="absolute -top-[1px] inset-x-0 z-20 pointer-events-none">
        <TopWaveDivider topBg="#FFFAFF" ribbonGradient bottomBg="transparent" />
      </div>

      {/* Left Ocean Teal Panel with Subtle Editorial Grid */}
      <div className="bg-[#3D8A9C] bg-editorial-grid text-white flex flex-col items-center justify-center text-center px-6 sm:px-12 lg:px-16 xl:px-24 pt-24 pb-28 sm:pt-28 sm:pb-32 md:py-36 lg:py-44 xl:py-52">
        <div className="max-w-[480px] lg:max-w-[580px]">
          <h2 className="text-white leading-[1.03] lg:leading-[0.99] text-[clamp(2.35rem,4.4vw,3.65rem)] lg:text-[4.1rem] xl:text-[4.75rem]">
            <span className="block font-sans font-bold tracking-[-0.03em]">
              Pause. Pour.
            </span>
            <span className="block font-sans font-bold tracking-[-0.03em] mt-1">
              Peace.
            </span>
          </h2>
          <p className="mt-6 sm:mt-7 lg:mt-8 text-[14px] sm:text-[16px] lg:text-[17px] xl:text-[18px] leading-[1.7] text-white/95 font-medium max-w-[460px] mx-auto">
            Our hero ingredients, real flowers are traditionally cherished for their natural goodness, antioxidant properties and calming associations. Bloomonade brings these floral ingredients together with crisp citrus to create a refreshing, gentle drinking
          </p>
          <button
            type="button"
            onClick={onShopNow}
            className="mt-9 sm:mt-10 lg:mt-12 px-9 lg:px-12 py-3 lg:py-3.5 rounded-full border border-white/75 text-white text-[13px] sm:text-[14px] lg:text-[15px] font-semibold hover:bg-white hover:text-[#3D8A9C] transition-colors duration-200 cursor-pointer whitespace-nowrap"
          >
            Shop Now
          </button>
        </div>
      </div>

      {/* Right Full-Bleed Lifestyle Photo */}
      <div className="relative min-h-[400px] sm:min-h-[460px] md:min-h-[700px] lg:min-h-[780px] xl:min-h-[880px] overflow-hidden bg-[#E7F6F8]">
        <img
          src={HANDS_CLINKING_IMAGE}
          alt="Two hands clinking chilled Bloomonade Chamomile Saffron and Rose Roselle bottles outdoors"
          referrerPolicy="no-referrer"
          className="w-full h-full md:absolute md:inset-0 object-cover object-center"
        />
      </div>

      {/* Transition Wave into Matte Carrot Orange Footer */}
      <div className="absolute -bottom-[1px] inset-x-0 z-20 pointer-events-none">
        <FooterWaveDivider topBg="transparent" bottomBg="#DC8638" />
      </div>
    </section>
  );
};
