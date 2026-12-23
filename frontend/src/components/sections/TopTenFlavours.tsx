import React from 'react';
import { TOP_TEN_FLAVOURS, type ProductItem } from '../../data/folkData';
import {
  getDesktopBestSellerPreview,
  getMobileBestSellerPreview,
} from '../../utils/shopLogic';
import { ProductCard } from '../common/ProductCard';
import { DualWaveDivider } from '../common/WaveDivider';

interface TopTenFlavoursProps {
  onOpenProductPage: (product: ProductItem) => void;
  onQuickViewProduct: (product: ProductItem) => void;
  onSeeAllFlavours: () => void;
}

export const TopTenFlavours: React.FC<TopTenFlavoursProps> = ({
  onOpenProductPage,
  onQuickViewProduct,
  onSeeAllFlavours,
}) => {
  const mobileFlavours = getMobileBestSellerPreview(TOP_TEN_FLAVOURS);
  const desktopFlavours = getDesktopBestSellerPreview(TOP_TEN_FLAVOURS);

  return (
    <section
      id="top-flavours"
      className="w-full bg-[#F5D8BC] text-[#111111] pt-6 sm:pt-10 md:pt-12 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Heading Row */}
        <div className="relative flex flex-col items-center text-center mb-7 sm:mb-14">
          <h2
            className="font-semibold text-[#111111] tracking-[-0.025em] leading-[1.16] text-[clamp(2rem,4.5vw,3.5rem)]"
            style={{ textWrap: 'balance' }}
          >
            Best Selling Lemonades
          </h2>
        </div>

        {/* Mobile View Only: 2-Column Grid (max 3 rows = 6 cards) + See All Flavors Button */}
        <div
          data-testid="top-flavours-mobile-grid"
          className="grid grid-cols-2 gap-x-3.5 gap-y-6 pb-8 sm:hidden"
        >
          {mobileFlavours.map((item) => (
            <ProductCard
              key={`mobile-${item.id}`}
              item={item}
              compactMobile
              onOpenProductPage={onOpenProductPage}
              onQuickViewProduct={onQuickViewProduct}
            />
          ))}
        </div>

        <div className="flex justify-center pb-12 sm:hidden">
          <button
            type="button"
            onClick={onSeeAllFlavours}
            className="px-8 py-3 rounded-full border border-[#111111]/70 text-[#111111] text-[14px] font-semibold hover:bg-[#111111] hover:text-white transition-colors duration-200 cursor-pointer whitespace-nowrap"
          >
            See All Flavors
          </button>
        </div>

        {/* Tablet & Desktop View: Static 4-Card Grid + See All Flavours Button (no scroll) */}
        <div
          data-testid="top-flavours-desktop-grid"
          className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-10"
        >
          {desktopFlavours.map((item) => (
            <ProductCard
              key={item.id}
              item={item}
              onOpenProductPage={onOpenProductPage}
              onQuickViewProduct={onQuickViewProduct}
            />
          ))}
        </div>

        <div className="hidden sm:flex justify-center pb-14">
          <button
            type="button"
            onClick={onSeeAllFlavours}
            className="px-9 py-3 rounded-full border border-[#111111]/70 text-[#111111] text-[14px] font-semibold hover:bg-[#111111] hover:text-white transition-colors duration-200 cursor-pointer whitespace-nowrap"
          >
            See All Flavours
          </button>
        </div>
      </div>

      {/* Dual-Layer Wave Divider into Warm Botanical Ivory Testimonials Section */}
      <DualWaveDivider topBg="#F5D8BC" ribbonColor="#DC8638" bottomBg="#FAF5EC" />
    </section>
  );
};
