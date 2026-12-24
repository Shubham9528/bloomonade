import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import {
  FEATURED_LEMONADES,
  TOP_TEN_FLAVOURS,
} from '../../data/folkData';
import type { ProductItem } from '../../data/folkData';
import {
  FLAVOUR_SORT_OPTIONS,
  getCollectionGridClass,
  sortFlavours,
} from '../../utils/shopLogic';
import type { DesktopColumnCount } from '../../utils/shopLogic';
import type { FlavourSortOption } from '../../utils/shopLogic';
import type { MobileColumnCount } from '../../utils/shopLogic';
import { ProductCard } from '../common/ProductCard';
import { FooterWaveDivider } from '../common/WaveDivider';

interface AllFlavoursPageProps {
  onBackHome: () => void;
  onOpenProductPage: (product: ProductItem) => void;
  onQuickViewProduct: (product: ProductItem) => void;
}

const DESKTOP_COLUMN_OPTIONS: ReadonlyArray<DesktopColumnCount> = [1, 2, 3, 4, 5];
const MOBILE_COLUMN_OPTIONS: ReadonlyArray<MobileColumnCount> = [1, 2];

const ColumnDensityIcon: React.FC<{ count: DesktopColumnCount }> = ({ count }) => {
  if (count === 1) {
    return (
      <svg viewBox="0 0 16 14" className="w-3.5 h-3.5" aria-hidden="true">
        <rect x="1" y="2" width="14" height="2" rx="0.5" fill="currentColor" />
        <rect x="1" y="6" width="14" height="2" rx="0.5" fill="currentColor" />
        <rect x="1" y="10" width="14" height="2" rx="0.5" fill="currentColor" />
      </svg>
    );
  }

  const barWidth = count >= 5 ? 1.5 : 2;
  const totalGap = count - 1;
  const spacing = count === 2 ? 4 : count === 3 ? 3.5 : count === 4 ? 3 : 2.6;
  const totalWidth = count * barWidth + totalGap * (spacing - barWidth);
  const startX = (16 - totalWidth) / 2;

  return (
    <svg viewBox="0 0 16 14" className="w-3.5 h-3.5" aria-hidden="true">
      {Array.from({ length: count }, (_, idx) => (
        <rect
          key={idx}
          x={startX + idx * spacing}
          y="2"
          width={barWidth}
          height="10"
          rx="0.4"
          fill="currentColor"
        />
      ))}
    </svg>
  );
};

const AllFlavoursPage: React.FC<AllFlavoursPageProps> = ({
  onBackHome,
  onOpenProductPage,
  onQuickViewProduct,
}) => {
  const [sortBy, setSortBy] = useState<FlavourSortOption>('best-selling');
  const [mobileCols, setMobileCols] = useState<MobileColumnCount>(2);
  const [desktopCols, setDesktopCols] = useState<DesktopColumnCount>(4);

  const catalog = useMemo(
    () => [...TOP_TEN_FLAVOURS, ...FEATURED_LEMONADES],
    []
  );

  const sortedFlavours = useMemo(
    () => sortFlavours(catalog, sortBy),
    [catalog, sortBy]
  );

  const gridClass = getCollectionGridClass(mobileCols, desktopCols);
  const isMobileList = mobileCols === 1;
  const isDesktopList = desktopCols === 1;

  return (
    <div className="w-full bg-[#FAF5EC] text-[#111111]">
      <section className="w-full pt-7 sm:pt-10 pb-14 sm:pb-20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12">
          {/* 1. Centered Breadcrumb Navigation */}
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
            <span className="text-[#111111] font-medium">All Flavours</span>
          </nav>

          {/* 2. Centered Page Title */}
          <h1
            className="mt-4 sm:mt-6 mb-8 sm:mb-10 text-center font-bold text-[#111111] text-[28px] sm:text-[38px] leading-[1.15] tracking-[-0.02em]"
            style={{ textWrap: 'balance' }}
          >
            All Flavours
          </h1>

          {/* 3. Collection Toolbar: Sort Select (Left) & Column Switcher (Right) */}
          <div className="flex items-center justify-between gap-4 pb-6 sm:pb-7">
            {/* Sort Dropdown */}
            <div className="relative inline-flex items-center">
              <label htmlFor="all-flavours-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="all-flavours-sort"
                data-testid="all-flavours-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as FlavourSortOption)}
                className="appearance-none bg-transparent pr-6 py-1.5 text-[13px] sm:text-[14px] font-medium text-[#111111] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D8A9C] rounded cursor-pointer"
              >
                {FLAVOUR_SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-[#111111]/80 pointer-events-none absolute right-1"
                aria-hidden="true"
              />
            </div>

            {/* Mobile Column Switcher (1 or 2 columns) */}
            <div
              className="flex sm:hidden items-center gap-1.5"
              role="group"
              aria-label="Mobile grid layout"
            >
              {MOBILE_COLUMN_OPTIONS.map((col) => {
                const active = mobileCols === col;
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setMobileCols(col)}
                    aria-pressed={active}
                    aria-label={`${col} column view`}
                    className={`w-8 h-8 rounded-[3px] flex items-center justify-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#111111] text-white'
                        : 'bg-[#EDE5D8] text-[#111111]/70 hover:bg-[#E2D8C7]'
                    }`}
                  >
                    <ColumnDensityIcon count={col} />
                  </button>
                );
              })}
            </div>

            {/* Desktop Column Switcher (1 to 5 columns) */}
            <div
              className="hidden sm:flex items-center gap-1.5"
              role="group"
              aria-label="Desktop grid layout"
            >
              {DESKTOP_COLUMN_OPTIONS.map((col) => {
                const active = desktopCols === col;
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setDesktopCols(col)}
                    aria-pressed={active}
                    aria-label={`${col} column view`}
                    className={`w-[34px] h-[34px] rounded-[3px] flex items-center justify-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#111111] text-white'
                        : 'bg-[#EDE5D8] text-[#111111]/70 hover:bg-[#E2D8C7]'
                    }`}
                  >
                    <ColumnDensityIcon count={col} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Product Collection Grid / List using Shared ProductCard */}
          <div data-testid="all-flavours-grid" className={gridClass}>
            {sortedFlavours.map((item) => (
              <ProductCard
                key={item.id}
                item={item}
                testId={`flavour-card-${item.id}`}
                compactMobile
                listMobile={isMobileList}
                listDesktop={isDesktopList}
                bottleScaleCompact={desktopCols >= 5}
                onOpenProductPage={onOpenProductPage}
                onQuickViewProduct={onQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      <FooterWaveDivider topBg="#FAF5EC" bottomBg="#DC8638" />
    </div>
  );
};

export default AllFlavoursPage;
