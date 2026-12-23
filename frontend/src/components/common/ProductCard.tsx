import React from 'react';
import { Eye } from 'lucide-react';
import type { ProductItem } from '../../data/folkData';
import { FolkCanSvg } from './FolkCanSvg';

interface ProductCardProps {
  item: ProductItem;
  onOpenProductPage: (product: ProductItem) => void;
  onQuickViewProduct: (product: ProductItem) => void;
  className?: string;
  compactMobile?: boolean;
  listMobile?: boolean;
  listDesktop?: boolean;
  bottleScaleCompact?: boolean;
  testId?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  item,
  onOpenProductPage,
  onQuickViewProduct,
  className = '',
  compactMobile = false,
  listMobile = false,
  listDesktop = false,
  bottleScaleCompact = false,
  testId,
}) => {
  const hoverPreviewSrc = item.hoverImageUrl ?? item.imageUrl;

  return (
    <article
      data-testid={testId}
      className={`group flex ${
        listMobile
          ? 'flex-row items-center gap-4 p-3.5 bg-white/75 border border-[#111111]/10'
          : 'flex-col'
      } ${
        listDesktop
          ? 'sm:flex-row sm:items-center sm:gap-8 sm:p-6 sm:bg-white/75 sm:border sm:border-[#111111]/10'
          : 'sm:flex-col sm:p-0 sm:bg-transparent sm:border-0'
      } ${className}`.trim()}
    >
      {/* Soft Ocean Ice Product Card Surface */}
      <div
        className={`group/card relative bg-[#E7F6F8] flex items-center justify-center overflow-hidden ${
          listMobile
            ? 'w-[132px] aspect-[1/1.28] shrink-0'
            : compactMobile
              ? 'w-full aspect-[1/1.46]'
              : 'w-full aspect-[1/1.04]'
        } ${
          listDesktop
            ? 'sm:w-[215px] sm:aspect-square sm:shrink-0'
            : 'sm:w-full sm:aspect-[1/1.04]'
        }`}
      >
        <button
          type="button"
          onClick={() => onOpenProductPage(item)}
          aria-label={`View ${item.name}`}
          className={`relative w-full h-full flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
            listMobile
              ? 'pt-2 px-2 pb-10'
              : compactMobile
                ? 'pt-2.5 px-3 pb-12'
                : 'p-5'
          } ${listDesktop ? 'sm:p-4' : 'sm:p-5'}`}
        >
          <FolkCanSvg
            variant={item.variant}
            size="md"
            className={`${
              compactMobile || listMobile
                ? `h-full w-auto max-w-full ${
                    bottleScaleCompact ? 'sm:w-36 sm:h-52' : 'sm:w-44 sm:h-64'
                  } transition-all duration-300 sm:group-hover/card:scale-105 ${
                    hoverPreviewSrc
                      ? 'sm:group-hover/card:opacity-0 sm:group-focus-within/card:opacity-0'
                      : ''
                  }`
                : `${
                    bottleScaleCompact ? 'w-36 h-52 sm:w-36 sm:h-52' : 'w-40 h-60 sm:w-44 sm:h-64'
                  } transition-all duration-300 group-hover/card:scale-105 ${
                    hoverPreviewSrc
                      ? 'group-hover/card:opacity-0 group-focus-within/card:opacity-0'
                      : ''
                  }`}
            }`}
          />
          {hoverPreviewSrc && (
            <img
              src={hoverPreviewSrc}
              alt={`${item.name} lifestyle preview`}
              referrerPolicy="no-referrer"
              className={`${
                compactMobile || listMobile ? 'hidden sm:block ' : ''
              }absolute inset-0 w-full h-full object-cover opacity-0 scale-100 transition-all duration-300 ease-out group-hover/card:opacity-100 group-hover/card:scale-105 group-focus-within/card:opacity-100 pointer-events-none`}
            />
          )}
        </button>

        {/* Quick View Eye Button (directly visible at bottom-center below bottle on mobile; hover-revealed on desktop) */}
        <div
          className={`absolute z-10 flex flex-col items-center transition-all duration-200 left-1/2 -translate-x-1/2 ${
            compactMobile || listMobile
              ? 'bottom-2.5 opacity-100 translate-y-0 pointer-events-auto sm:bottom-3.5 sm:opacity-0 sm:translate-y-1.5 sm:pointer-events-none sm:group-hover/card:opacity-100 sm:group-hover/card:translate-y-0 sm:group-hover/card:pointer-events-auto sm:group-focus-within/card:opacity-100 sm:group-focus-within/card:translate-y-0 sm:group-focus-within/card:pointer-events-auto'
              : 'bottom-3.5 opacity-0 translate-y-1.5 pointer-events-none group-hover/card:opacity-100 group-hover/card:translate-y-0 group-hover/card:pointer-events-auto group-focus-within/card:opacity-100 group-focus-within/card:translate-y-0 group-focus-within/card:pointer-events-auto'
          }`}
        >
          <span
            aria-hidden="true"
            className={`${
              compactMobile || listMobile ? 'hidden sm:block ' : ''
            }relative mb-2 px-2.5 py-1 rounded-[4px] bg-[#111111] text-white text-[11px] font-medium whitespace-nowrap shadow-md`}
          >
            Quick view
            <span className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 bg-[#111111] rotate-45" />
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickViewProduct(item);
            }}
            aria-label={`Quick view ${item.name}`}
            className={`${
              compactMobile || listMobile
                ? 'w-[34px] h-[34px] sm:w-11 sm:h-11'
                : 'w-11 h-11'
            } rounded-full bg-[#111111] text-white flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform duration-150 cursor-pointer`}
          >
            <Eye
              className={
                compactMobile || listMobile
                  ? 'w-[16px] h-[16px] sm:w-[18px] sm:h-[18px]'
                  : 'w-[18px] h-[18px]'
              }
              strokeWidth={2}
            />
          </button>
        </div>
      </div>

      {/* Metadata & Pricing Rows */}
      <div
        className={`flex-1 min-w-0 ${
          listMobile ? 'mt-0 space-y-1.5' : compactMobile ? 'mt-2.5 space-y-1' : 'mt-3.5 space-y-1'
        } ${listDesktop ? 'sm:mt-0 sm:space-y-2' : 'sm:mt-3.5 sm:space-y-1'}`}
      >
        <div
          className={`flex items-center justify-between ${
            compactMobile && !listMobile ? 'gap-1.5 sm:gap-2' : 'gap-2'
          }`}
        >
          <span
            className={`${
              compactMobile && !listMobile ? 'text-[9px] sm:text-[11px]' : 'text-[10px] sm:text-[11px]'
            } font-medium uppercase tracking-[0.04em] text-[#111111]/75 truncate`}
          >
            {item.subtitle}
          </span>
          <div
            className="flex items-center gap-0.5 shrink-0"
            aria-label={`${item.rating} out of 5 stars`}
          >
            {[0, 1, 2, 3, 4].map((starIdx) => (
              <svg
                key={starIdx}
                viewBox="0 0 20 20"
                className={`${
                  compactMobile && !listMobile ? 'w-2.5 h-2.5 sm:w-3 sm:h-3' : 'w-3 h-3'
                } fill-[#F5B800]`}
                aria-hidden="true"
              >
                <path d="M10 1.5l2.57 5.21 5.75 .84-4.16 4.05 .98 5.73L10 14.62l-5.14 2.71 .98-5.73L1.68 7.55l5.75-.84L10 1.5z" />
              </svg>
            ))}
          </div>
        </div>

        <div
          className={`flex ${
            listMobile
              ? 'flex-col items-start gap-1'
              : compactMobile
                ? 'flex-col gap-0.5'
                : 'items-baseline justify-between gap-2'
          } ${
            listDesktop
              ? 'sm:flex-col sm:items-start sm:gap-1'
              : 'sm:flex-row sm:items-baseline sm:justify-between sm:gap-2'
          }`}
        >
          <button
            type="button"
            onClick={() => onOpenProductPage(item)}
            className={`text-left font-semibold ${
              listDesktop
                ? 'sm:text-[19px]'
                : compactMobile
                  ? 'text-[13px] sm:text-[16px] leading-snug'
                  : 'text-[15px] sm:text-[16px]'
            } text-[#111111] hover:underline underline-offset-4 cursor-pointer truncate max-w-full`}
          >
            {item.name}
          </button>
          <div className="flex items-baseline gap-2 shrink-0 tabular-nums">
            <span
              className={`${
                compactMobile && !listMobile ? 'text-[13px] sm:text-[15px]' : 'text-[14px] sm:text-[15px]'
              } font-bold text-[#111111]`}
            >
              ₹{item.price}
            </span>
            <span
              className={`${
                compactMobile && !listMobile ? 'text-[11px] sm:text-[13px]' : 'text-[13px]'
              } font-normal text-[#111111]/55 line-through`}
            >
              ₹{item.originalPrice}
            </span>
          </div>
        </div>

        {listMobile && (
          <div className="sm:hidden pt-0.5">
            <p className="text-[12.5px] leading-[1.5] text-[#111111]/75 line-clamp-2">
              {item.description}
            </p>
          </div>
        )}

        {listDesktop && (
          <div className="hidden sm:block pt-1 max-w-[600px]">
            <p className="text-[13.5px] leading-[1.6] text-[#111111]/75 line-clamp-2">
              {item.description}
            </p>
          </div>
        )}
      </div>
    </article>
  );
};
