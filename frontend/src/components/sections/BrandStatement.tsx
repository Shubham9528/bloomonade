import React from 'react';

interface BrandStatementProps {
  onApplyPrClick: () => void;
}

export const BrandStatement: React.FC<BrandStatementProps> = ({
  onApplyPrClick,
}) => {
  return (
    <section
      id="brand-statement"
      className="w-full bg-[#FFFAFF] text-[#21142C] py-12 sm:py-16 md:py-22 px-5 sm:px-8"
    >
      <div className="max-w-[1040px] mx-auto text-center flex flex-col items-center">
        {/* Story Progress Segments */}
        <div
          className="w-full max-w-[920px] grid grid-cols-3 gap-2 sm:gap-3 mb-7 sm:mb-10"
          aria-hidden="true"
        >
          <span className="h-[3px] rounded-full bg-[linear-gradient(90deg,#FEA22C_0%,#F21D82_55%,#8130D9_100%)]" />
          <span className="h-[3px] rounded-full bg-[#EADBEF]" />
          <span className="h-[3px] rounded-full bg-[#EADBEF]" />
        </div>

        <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7B2C72] mb-3 sm:mb-4">
          BLOOMONADE / CREATOR STORIES
        </p>

        <h2
          className="font-bold tracking-[-0.03em] leading-[1.1] pb-0.5 text-[clamp(2.15rem,5.8vw,4.35rem)] bg-[linear-gradient(90deg,#F55B18_0%,#F6107D_52%,#6E38E2_100%)] bg-clip-text text-transparent"
          style={{ textWrap: 'balance' }}
        >
          Are you a creator ?
        </h2>

        <p
          className="mt-4 sm:mt-5 text-[13.5px] sm:text-[16px] md:text-[17px] font-normal leading-[1.6] text-[#21142C]/85 max-w-[460px] mx-auto"
          style={{ textWrap: 'balance' }}
        >
          What would your first sip look like on camera? Share your profile and your idea. We’ll send selected creators a free Bloomonade PR package.
        </p>

        <span className="mt-7 sm:mt-8 inline-flex p-[2px] rounded-full bg-[linear-gradient(90deg,#FFB744_0%,#FF5053_28%,#E91686_60%,#7A31D9_100%)] shadow-sm">
          <button
            type="button"
            onClick={onApplyPrClick}
            className="px-8 sm:px-9 py-3 rounded-full bg-white text-[#111111] text-[13px] sm:text-[14px] font-semibold hover:bg-[#FFF5FA] transition-colors duration-200 cursor-pointer whitespace-nowrap"
          >
            Apply for PR Package
          </button>
        </span>
      </div>
    </section>
  );
};
