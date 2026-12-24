import React from 'react';
import { HeroSection } from '../sections/HeroSection';
import { TopTenFlavours } from '../sections/TopTenFlavours';
import { BrandStatement } from '../sections/BrandStatement';
import { TestimonialsSection } from '../sections/TestimonialsSection';
import { CraftedAndSplit } from '../sections/CraftedAndSplit';
import type { ProductItem } from '../../data/folkData';

interface HomePageProps {
  onOpenProductPage: (product: ProductItem) => void;
  onQuickViewProduct: (product: ProductItem) => void;
  onSeeAllFlavours: () => void;
  onApplyPrClick: () => void;
  onShopNow: () => void;
}

const HomePage: React.FC<HomePageProps> = ({
  onOpenProductPage,
  onQuickViewProduct,
  onSeeAllFlavours,
  onApplyPrClick,
  onShopNow,
}) => {
  return (
    <main className="w-full">
      <HeroSection />

      <TopTenFlavours
        onOpenProductPage={onOpenProductPage}
        onQuickViewProduct={onQuickViewProduct}
        onSeeAllFlavours={onSeeAllFlavours}
      />

      <TestimonialsSection />

      <BrandStatement onApplyPrClick={onApplyPrClick} />

      <CraftedAndSplit onShopNow={onShopNow} />
    </main>
  );
};

export default HomePage;
