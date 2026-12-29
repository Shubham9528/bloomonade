import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Share2,
  User,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ABOUT_BOTTLES_CARROT_BAND_IMAGE,
  BOTANICAL_ICE_IMAGE,
  HANDS_CLINKING_IMAGE,
  TOP_TEN_FLAVOURS,
} from '../../data/folkData';
import type { ProductItem, VolumeOption } from '../../data/folkData';
import { DEFAULT_VOLUME_OPTIONS } from '../../data/folkData';
import { VolumeSelector } from '../common/VolumeSelector';
import {
  buildPackProductItem,
  getPackPricing,
  PACK_OPTIONS,
} from '../../utils/shopLogic';
import type { PackSize } from '../../utils/shopLogic';
import {
  buildCustomerReview,
  computeReviewStats,
  filterAndSortReviews,
  getNutritionFactsPer100ml,
  getRelatedProducts,
  getSavingsPercentage,
  getSeedReviewsForProduct,
} from '../../utils/productPageLogic';
import type { ProductReview, ReviewSortOption } from '../../utils/productPageLogic';
import { getProduct, listReviews, submitReview } from '../../lib/api';
import type { ReviewItem } from '../../lib/api';
import { FolkCanSvg } from '../common/FolkCanSvg';
import { PincodeChecker } from '../common/PincodeChecker';
import { ProductCard } from '../common/ProductCard';
import { DualWaveDivider, FooterWaveDivider } from '../common/WaveDivider';

interface ProductPageProps {
  product: ProductItem;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (
    product: ProductItem,
    qty: number,
    openCart?: boolean,
    packInfo?: {
      packSize?: number;
      packOption?: string;
      volumeValue?: string;
      volumeLabel?: string;
      volumeMultiplier?: number;
    }
  ) => void;
  onBackHome: () => void;
  onBackToBestSellers: () => void;
  onSelectProductPage: (product: ProductItem) => void;
  onQuickViewProduct: (product: ProductItem) => void;
}

const REVIEWS_PER_PAGE = 5;

/**
 * Map a backend ReviewItem (createdAt ISO, reviewerName) to the local
 * ProductReview presentation shape used by the reviews UI.
 */
function toProductReview(item: ReviewItem): ProductReview {
  const d = new Date(item.createdAt);
  return {
    id: item.id,
    author: item.reviewerName,
    rating: item.rating as 1 | 2 | 3 | 4 | 5,
    date: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`,
    timestamp: d.getTime(),
    comment: item.comment,
    verified: true,
  };
}

const ProductPage: React.FC<ProductPageProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onBackHome,
  onBackToBestSellers,
  onSelectProductPage,
  onQuickViewProduct,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [packSize, setPackSize] = useState<PackSize>(4);
  const [selectedVolume, setSelectedVolume] = useState<VolumeOption>(DEFAULT_VOLUME_OPTIONS[0]);
  const [qty, setQty] = useState(1);
  const [shareCopied, setShareCopied] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState<Error | null>(null);
  const [backendProductId, setBackendProductId] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const [reviews, setReviews] = useState<ProductReview[]>(() =>
    getSeedReviewsForProduct(product)
  );
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<ReviewSortOption>('recent');
  const [reviewPage, setReviewPage] = useState(1);

  const [writeOpen, setWriteOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftRating, setDraftRating] = useState<number>(5);
  const [draftComment, setDraftComment] = useState('');
  const [draftError, setDraftError] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveSlide(0);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setZoomed(false);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPackSize(4);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedVolume(DEFAULT_VOLUME_OPTIONS[0]);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQty(1);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShareCopied(false);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAddedFeedback(false);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReviews(getSeedReviewsForProduct(product));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStarFilter(null);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSortBy('recent');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReviewPage(1);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWriteOpen(false);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraftName('');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraftRating(5);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraftComment('');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraftError(null);
  }, [product]);

  // Resolve the backend product UUID for this variant so reviews can be
  // posted to /api/reviews (the backend requires productId as a UUID).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const dto = await getProduct(product.variant);
        if (!cancelled) setBackendProductId(dto.id);
      } catch {
        if (!cancelled) setBackendProductId(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [product.variant]);

  // Fetch reviews for this product from the backend, falling back to the
  // local seed reviews when the backend is unreachable or the product has
  // no backend record.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!backendProductId) {
        setReviews(getSeedReviewsForProduct(product));
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setReviewsLoading(false);
        setReviewsError(null);
        return;
      }
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setReviewsLoading(true);
        setReviewsError(null);
        const data = await listReviews({
          productId: backendProductId,
          page: 1,
          limit: 100,
        });
        if (!cancelled) {
          setReviews(data.reviews.map(toProductReview));
          setReviewsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setReviewsError(
            err instanceof Error ? err : new Error(String(err)),
          );
          setReviews(getSeedReviewsForProduct(product));
          setReviewsLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [backendProductId, product]);

  useEffect(() => {
    if (!writeOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setWriteOpen(false);
        setDraftError(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [writeOpen]);

  const gallerySlides = useMemo(
    () => [
      {
        id: 'bottle',
        label: `${product.name} studio bottle`,
        type: 'svg' as const,
      },
      {
        id: 'lifestyle',
        label: `${product.name} chilled serve`,
        type: 'img' as const,
        src: product.hoverImageUrl ?? HANDS_CLINKING_IMAGE,
      },
      {
        id: 'ice',
        label: `${product.name} steeped with botanicals and ice`,
        type: 'img' as const,
        src: BOTANICAL_ICE_IMAGE,
      },
      {
        id: 'lineup',
        label: 'Bloomonade floral collection pack',
        type: 'img' as const,
        src: ABOUT_BOTTLES_CARROT_BAND_IMAGE,
      },
    ],
    [product]
  );

  const packPricing = getPackPricing(product, packSize, selectedVolume);
  const totalSavingsPct = getSavingsPercentage(
    packPricing.packPrice,
    packPricing.packOriginalPrice
  );
  const stats = useMemo(() => computeReviewStats(reviews), [reviews]);
  const processedReviews = useMemo(
    () => filterAndSortReviews(reviews, starFilter, sortBy),
    [reviews, starFilter, sortBy]
  );
  const totalReviewPages = Math.max(
    1,
    Math.ceil(processedReviews.length / REVIEWS_PER_PAGE)
  );
  const visibleReviews = processedReviews.slice(
    (reviewPage - 1) * REVIEWS_PER_PAGE,
    reviewPage * REVIEWS_PER_PAGE
  );

  const relatedProducts = useMemo(
    () => getRelatedProducts(TOP_TEN_FLAVOURS, product.id, 4),
    [product.id]
  );

  const handleAddPackToBag = (openCart = false) => {
    const packItem = buildPackProductItem(product, packSize, selectedVolume);
    onAddToCart(packItem, qty, openCart, {
      packSize,
      packOption: packSize === 4 ? '4-pack' : '12-pack',
      volumeValue: selectedVolume.value,
      volumeLabel: selectedVolume.label,
      volumeMultiplier: selectedVolume.priceMultiplier,
    });
    if (!openCart) {
      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 1800);
    }
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch {
      // Clipboard may be restricted in sandboxed iframes; show visual confirmation cleanly.
    }
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 2000);
  };

  const handleReviewSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = buildCustomerReview({
      author: draftName,
      rating: draftRating,
      comment: draftComment,
    });
    if (!res.valid || !res.review) {
      setDraftError(res.error ?? 'Please complete all fields.');
      return;
    }
    if (!backendProductId) {
      setDraftError('Cannot submit review right now — please try again later.');
      return;
    }
    setSubmittingReview(true);
    setDraftError(null);
    try {
      const created = await submitReview({
        productId: backendProductId,
        variant: product.variant,
        reviewerName: draftName,
        rating: draftRating,
        comment: draftComment,
      });
      setReviews((prev) => [toProductReview(created), ...prev]);
      setStarFilter(null);
      setSortBy('recent');
      setReviewPage(1);
      setWriteOpen(false);
      setDraftName('');
      setDraftRating(5);
      setDraftComment('');
      setDraftError(null);
    } catch (err) {
      setDraftError(err instanceof Error ? err.message : 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const scrollToReviews = () => {
    const el = document.getElementById('pdp-reviews');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="w-full bg-[#FAF5EC] text-[#111111]">
      {/* 1. Breadcrumb Trail */}
      <nav
        aria-label="Breadcrumb"
        className="w-full bg-[#FAF5EC] border-b border-[#111111]/8"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-3.5 flex items-center justify-center sm:justify-start gap-2 text-[12px] sm:text-[13px] text-[#111111]/65 flex-wrap">
          <button
            type="button"
            onClick={onBackHome}
            className="hover:text-[#3D8A9C] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
          <button
            type="button"
            onClick={onBackToBestSellers}
            className="hover:text-[#3D8A9C] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            Best Selling Lemonades
          </button>
          <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
          <span className="text-[#111111] font-medium truncate">
            {product.name} ({product.volume})
          </span>
        </div>
      </nav>

      {/* 2. Primary 2-Column Product Hero (Sticky Gallery + Contiguous Purchase Module) */}
      <section className="w-full bg-[#FAF5EC] py-8 sm:py-12 lg:py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Vertical Thumbnail Rail + Square Product Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 flex flex-col-reverse sm:flex-row gap-3.5">
            {/* Thumbnails */}
            <div
              className="flex sm:flex-col gap-2.5 sm:w-[78px] shrink-0 overflow-x-auto no-scrollbar"
              role="tablist"
              aria-label="Product gallery views"
            >
              {gallerySlides.map((slide, idx) => {
                const isActive = activeSlide === idx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show ${slide.label}`}
                    onClick={() => {
                      setActiveSlide(idx);
                      setZoomed(false);
                    }}
                    className={`w-16 h-16 sm:w-[76px] sm:h-[76px] shrink-0 bg-[#E7F6F8] flex items-center justify-center overflow-hidden transition-all cursor-pointer ${
                      isActive
                        ? 'border-2 border-[#3D8A9C] shadow-sm'
                        : 'border border-[#111111]/12 hover:border-[#3D8A9C]/60'
                    }`}
                  >
                    {slide.type === 'svg' ? (
                      <FolkCanSvg
                        variant={product.variant}
                        size="sm"
                        className="w-10 h-14"
                      />
                    ) : (
                      <img
                        src={slide.src}
                        alt={slide.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Main Showcase Stage */}
            <div className="flex-1 relative aspect-square bg-[#E7F6F8] border border-[#111111]/8 overflow-hidden flex items-center justify-center">
              {gallerySlides[activeSlide].type === 'svg' ? (
                <div
                  className={`w-full h-full flex items-center justify-center p-6 sm:p-10 transition-transform duration-200 ease-out ${
                    zoomed ? 'scale-125' : 'scale-100'
                  }`}
                >
                  <FolkCanSvg
                    variant={product.variant}
                    size="lg"
                    className="w-56 h-80 sm:w-64 sm:h-[360px]"
                  />
                </div>
              ) : (
                <img
                  src={gallerySlides[activeSlide].src}
                  alt={gallerySlides[activeSlide].label}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover transition-transform duration-200 ease-out ${
                    zoomed ? 'scale-125' : 'scale-100'
                  }`}
                />
              )}

              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? 'Zoom out product image' : 'Zoom in product image'}
                className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-white/95 border border-[#111111]/15 text-[#111111] flex items-center justify-center shadow-sm hover:bg-[#3D8A9C] hover:text-white transition-colors cursor-pointer"
              >
                {zoomed ? (
                  <ZoomOut className="w-4 h-4" />
                ) : (
                  <ZoomIn className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Title, Reviews Link, Price, Description, Nutrition, Pack & Buy Actions */}
          <div className="lg:col-span-6 space-y-5">
            {/* Title + Wishlist */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2E8E99] mb-1">
                  {product.subtitle}
                </p>
                <h1
                  className="font-bold text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.02em] text-[#111111]"
                  style={{ textWrap: 'balance' }}
                >
                  {product.name} ({selectedVolume.value})
                </h1>
              </div>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-pressed={isWishlisted}
                aria-label={
                  isWishlisted ? 'Remove from saved flavours' : 'Save flavour to wishlist'
                }
                className={`w-11 h-11 rounded-full border shrink-0 flex items-center justify-center transition-colors cursor-pointer ${
                  isWishlisted
                    ? 'bg-[#DC8638] border-[#DC8638] text-white'
                    : 'bg-white border-[#111111]/20 text-[#111111] hover:border-[#DC8638] hover:text-[#DC8638]'
                }`}
              >
                <Heart
                  className="w-5 h-5"
                  fill={isWishlisted ? 'currentColor' : 'none'}
                />
              </button>
            </div>

            {/* Clickable Rating Summary -> Scrolls to Reviews */}
            <button
              type="button"
              onClick={scrollToReviews}
              className="inline-flex items-center gap-2 text-[13px] font-medium text-[#111111]/85 hover:text-[#3D8A9C] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-0.5" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <svg
                    key={idx}
                    viewBox="0 0 20 20"
                    className="w-4 h-4 fill-[#F5B800]"
                  >
                    <path d="M10 1.5l2.57 5.21 5.75.84-4.16 4.05.98 5.73L10 14.62l-5.14 2.71.98-5.73L1.68 7.55l5.75-.84L10 1.5z" />
                  </svg>
                ))}
              </span>
              <span className="tabular-nums underline-offset-4 hover:underline">
                {stats.totalReviews} reviews
              </span>
            </button>

            {/* Sale Price / Regular Price / Save % */}
            <div className="flex flex-wrap items-baseline gap-3 tabular-nums">
              <span className="text-[24px] sm:text-[28px] font-bold text-[#111111]">
                ₹{packPricing.packPrice}.00
              </span>
              <span className="text-[15px] text-[#111111]/45 line-through">
                ₹{packPricing.packOriginalPrice}.00
              </span>
              {totalSavingsPct > 0 && (
                <span className="px-2.5 py-0.5 bg-[#DC8638] text-white text-[11px] font-bold uppercase tracking-wider">
                  Save {totalSavingsPct}%
                </span>
              )}
            </div>

            {/* Editorial Description, Ingredients & Nutrition */}
            <div className="space-y-3.5 text-[14.5px] leading-[1.65] text-[#111111]/85 border-t border-b border-[#111111]/10 py-5">
              <p>{product.description}</p>
              <p>
                <strong className="font-semibold text-[#111111]">Ingredients:</strong>{' '}
                {product.ingredients.join(', ')}. ({product.abvOrStyle})
              </p>
              <p>
                <strong className="font-semibold text-[#111111]">
                  Nutrition facts per 100 ml:
                </strong>{' '}
                <span className="tabular-nums">
                  {getNutritionFactsPer100ml(product.id)}
                </span>
              </p>
            </div>

            {/* Pincode Delivery Availability */}
            <PincodeChecker />

            {/* Volume Selection */}
            <div className="mb-6 sm:mb-8">
              <p className="text-[13px] font-medium text-[#111111] mb-2.5">
                Choose volume
              </p>
              <VolumeSelector
                options={product.volumeOptions ?? DEFAULT_VOLUME_OPTIONS}
                value={selectedVolume.value}
                onChange={setSelectedVolume}
              />
            </div>

            {/* Pack Size Picker */}
            <div>
              <p className="text-[13px] font-medium text-[#111111] mb-2.5">
                Choose a size:{' '}
                <span className="font-bold">Pack of {packSize}</span>
              </p>
              <div
                role="radiogroup"
                aria-label="Choose a pack size"
                className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-2.5"
              >
                {PACK_OPTIONS.map((opt) => {
                  const selected = packSize === opt.size;
                  return (
                    <button
                      key={opt.size}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setPackSize(opt.size)}
                      className={`inline-flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2.5 rounded-lg border text-[12px] sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-[#3D8A9C] text-white border-[#3D8A9C]'
                          : 'bg-white text-[#111111] border-[#111111]/20 hover:border-[#3D8A9C]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {opt.badge && (
                        <span
                          className={`px-1.5 py-0.5 rounded-[4px] text-[10px] sm:text-[11px] font-bold leading-none ${
                            selected
                              ? 'bg-[#FFE4B5] text-[#111111]'
                              : 'bg-[#DC8638]/14 text-[#B8520E]'
                          }`}
                        >
                          {opt.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Add to Bag + Buy It Now */}
            <div className="space-y-3 pt-1">
              <p className="text-[13px] font-medium text-[#111111]">Quantity</p>
              <div className="flex flex-row items-center gap-2.5 sm:gap-3">
                <div className="inline-flex items-center justify-between sm:justify-center border border-[#111111]/25 bg-white rounded-full px-1.5 sm:px-3 py-1.5 w-[108px] sm:w-[132px] shrink-0">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-8 sm:w-9 h-9 flex items-center justify-center text-[#111111] hover:text-[#3D8A9C] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span
                    className="w-7 sm:w-8 text-center font-semibold text-[15px] tabular-nums"
                    data-testid="pdp-quantity"
                  >
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-8 sm:w-9 h-9 flex items-center justify-center text-[#111111] hover:text-[#3D8A9C] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddPackToBag(false)}
                  className="flex-1 min-w-0 py-3.5 px-3 sm:px-6 rounded-full border-2 border-[#111111] bg-white text-[#111111] text-[12px] sm:text-[14px] font-bold uppercase tracking-wide hover:bg-[#111111] hover:text-white transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <span>
                      Add to Bag · ₹{packPricing.packPrice * qty}
                    </span>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleAddPackToBag(true)}
                className="w-full py-3.5 px-6 rounded-full bg-[#3D8A9C] text-white text-[13px] sm:text-[14px] font-bold uppercase tracking-wide hover:bg-[#2E8E99] transition-colors cursor-pointer"
              >
                Buy it now
              </button>
            </div>

            {/* Share Row */}
            <div className="pt-2 border-t border-[#111111]/10 flex items-center gap-4">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 text-[13px] font-medium text-[#111111]/80 hover:text-[#3D8A9C] transition-colors cursor-pointer"
              >
                {shareCopied ? (
                  <Check className="w-4 h-4 text-[#3B8D67]" />
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
                <span>{shareCopied ? 'Link copied!' : 'Share'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Shipping & Return + You Might Also Like on Apricot Cream */}
      <section className="w-full bg-[#F5D8BC] text-[#111111] pt-12 sm:pt-16">
        {/* Shipping & Return */}
        <div className="max-w-[1160px] mx-auto px-4 sm:px-8 pb-12 sm:pb-16">
          <div className="border-b border-[#111111]/15 text-center mb-6">
            <h2 className="inline-block text-[20px] sm:text-[24px] font-bold text-[#111111] border-b-2 border-[#111111] pb-2.5">
              Shipping &amp; Return
            </h2>
          </div>
          <div className="space-y-2.5 text-[13.5px] sm:text-[14.5px] leading-[1.65] text-[#111111]/85 max-w-[920px]">
            <p>
              All Bloomonade™ packs ship insulated across India and enjoy complimentary free delivery on orders above ₹999.
            </p>
            <p>
              We want you to be 100% delighted with every pour. Unopened packs can be returned or replaced within 30 days of delivery.
            </p>
          </div>
        </div>

        {/* You Might Also Like */}
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 pb-12 sm:pb-16">
          <h2 className="font-bold text-[24px] sm:text-[30px] tracking-[-0.02em] text-[#111111] mb-8">
            You Might Also Like
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                item={rel}
                onOpenProductPage={onSelectProductPage}
                onQuickViewProduct={onQuickViewProduct}
                className="w-full"
              />
            ))}
          </div>
        </div>

        <DualWaveDivider topBg="#F5D8BC" ribbonColor="#DC8638" bottomBg="#FAF5EC" />
      </section>

      {/* 4. Customer Reviews Section */}
      <section
        id="pdp-reviews"
        className="w-full bg-[#FAF5EC] text-[#111111] pt-10 sm:pt-14 overflow-hidden"
      >
        <div className="max-w-[1060px] mx-auto px-4 sm:px-8 pb-12 sm:pb-16">
          <h2 className="text-center font-bold text-[26px] sm:text-[32px] tracking-[-0.02em] text-[#111111] mb-10">
            Customer Reviews
          </h2>

          {reviewsLoading && (
            <p className="text-center text-[13px] text-[#111111]/50 mb-6">
              Loading reviews…
            </p>
          )}
          {reviewsError && !reviewsLoading && (
            <p className="py-8 text-center text-[13px] text-[#B82438]">
              Couldn’t load reviews — showing preview reviews.
            </p>
          )}

          {/* 3-Column Rating Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center pb-8 border-b border-[#111111]/12">
            {/* Average Rating */}
            <div className="text-center md:text-left md:border-r md:border-[#111111]/10 md:pr-6">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <span className="flex items-center gap-0.5" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <svg
                      key={idx}
                      viewBox="0 0 20 20"
                      className="w-4 h-4 fill-[#F5B800]"
                    >
                      <path d="M10 1.5l2.57 5.21 5.75.84-4.16 4.05.98 5.73L10 14.62l-5.14 2.71.98-5.73L1.68 7.55l5.75-.84L10 1.5z" />
                    </svg>
                  ))}
                </span>
                <span className="font-bold text-[15px] tabular-nums">
                  {stats.averageRating.toFixed(2)} out of 5
                </span>
              </div>
              <p className="mt-1.5 text-[13px] text-[#111111]/75 tabular-nums">
                Based on {stats.totalReviews} reviews
              </p>
            </div>

            {/* Star Distribution Bars */}
            <div className="space-y-1.5 md:border-r md:border-[#111111]/10 md:px-4">
              {stats.buckets.map((bucket) => {
                const isSelected = starFilter === bucket.stars;
                return (
                  <button
                    key={bucket.stars}
                    type="button"
                    onClick={() => {
                      setStarFilter((curr) =>
                        curr === bucket.stars ? null : bucket.stars
                      );
                      setReviewPage(1);
                    }}
                    className={`w-full flex items-center gap-3 text-[12px] py-0.5 px-1.5 rounded transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#3D8A9C]/12 font-semibold' : 'hover:bg-black/5'
                    }`}
                  >
                    <span className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <svg
                          key={s}
                          viewBox="0 0 20 20"
                          className={`w-3.5 h-3.5 ${
                            s <= bucket.stars
                              ? 'fill-[#F5B800]'
                              : 'fill-[#111111]/15'
                          }`}
                        >
                          <path d="M10 1.5l2.57 5.21 5.75.84-4.16 4.05.98 5.73L10 14.62l-5.14 2.71.98-5.73L1.68 7.55l5.75-.84L10 1.5z" />
                        </svg>
                      ))}
                    </span>
                    <span className="flex-1 h-2.5 bg-[#111111]/10 overflow-hidden">
                      <span
                        className="block h-full bg-[#3D8A9C]"
                        style={{ width: `${bucket.percentage}%` }}
                      />
                    </span>
                    <span className="w-6 text-right tabular-nums text-[#111111]/75">
                      {bucket.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Write a Review CTA */}
            <div className="flex flex-col items-center md:items-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraftError(null);
                  setWriteOpen(true);
                }}
                className="px-7 py-3 rounded-full bg-[#3D8A9C] text-white text-[13px] font-bold hover:bg-[#2E8E99] transition-colors cursor-pointer whitespace-nowrap"
              >
                Write a review
              </button>
              {starFilter !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setStarFilter(null);
                    setReviewPage(1);
                  }}
                  className="text-[12px] font-medium text-[#3D8A9C] hover:underline cursor-pointer"
                >
                  Clear {starFilter}-star filter
                </button>
              )}
            </div>
          </div>

          {/* Sort Controls */}
          <div className="flex items-center justify-between py-4 border-b border-[#111111]/10">
            <p className="text-[13px] text-[#111111]/70">
              {starFilter !== null
                ? `Showing ${processedReviews.length} ${starFilter}-star reviews`
                : `Showing ${processedReviews.length} reviews`}
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="review-sort" className="text-[12px] text-[#111111]/70">
                Sort by
              </label>
              <select
                id="review-sort"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as ReviewSortOption);
                  setReviewPage(1);
                }}
                className="bg-transparent text-[13px] font-medium text-[#111111] py-1 pr-2 focus:outline-none cursor-pointer"
              >
                <option value="recent">Most Recent</option>
                <option value="highest">Highest Rating</option>
                <option value="lowest">Lowest Rating</option>
              </select>
            </div>
          </div>

          {/* Review Items */}
          {visibleReviews.length === 0 ? (
            <p className="py-12 text-center text-[14px] text-[#111111]/65">
              No reviews match the selected rating filter.
            </p>
          ) : (
            <div className="divide-y divide-[#111111]/10">
              {visibleReviews.map((review) => (
                <article key={review.id} className="py-6 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-0.5" aria-label={`${review.rating} star review`}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <svg
                          key={s}
                          viewBox="0 0 20 20"
                          className={`w-4 h-4 ${
                            s <= review.rating
                              ? 'fill-[#F5B800]'
                              : 'fill-[#111111]/15'
                          }`}
                          aria-hidden="true"
                        >
                          <path d="M10 1.5l2.57 5.21 5.75.84-4.16 4.05.98 5.73L10 14.62l-5.14 2.71.98-5.73L1.68 7.55l5.75-.84L10 1.5z" />
                        </svg>
                      ))}
                    </span>
                    <time className="text-[12px] text-[#111111]/55 tabular-nums">
                      {review.date}
                    </time>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 bg-[#E7F6F8] border border-[#111111]/10 text-[#3D8A9C] flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </span>
                    <span className="text-[14px] font-semibold text-[#111111]">
                      {review.author}
                    </span>
                  </div>

                  <p className="text-[14px] leading-[1.6] text-[#111111]/85">
                    {review.comment}
                  </p>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalReviewPages > 1 && (
            <div className="pt-8 flex items-center justify-center gap-3 tabular-nums">
              {Array.from({ length: totalReviewPages }, (_, idx) => idx + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setReviewPage(pageNum)}
                    aria-current={reviewPage === pageNum ? 'page' : undefined}
                    className={`w-8 h-8 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                      reviewPage === pageNum
                        ? 'bg-[#3D8A9C] text-white'
                        : 'text-[#111111]/70 hover:bg-[#111111]/10'
                    }`}
                  >
                    {pageNum}
                  </button>
                )
              )}
              <button
                type="button"
                disabled={reviewPage >= totalReviewPages}
                onClick={() =>
                  setReviewPage((p) => Math.min(totalReviewPages, p + 1))
                }
                aria-label="Next review page"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#111111]/70 hover:bg-[#111111]/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <FooterWaveDivider topBg="#FAF5EC" bottomBg="#DC8638" />
      </section>

      {/* Write a Review Dialog Box */}
      {writeOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setWriteOpen(false);
              setDraftError(null);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Review ${product.name}`}
        >
          <div className="w-full max-w-[540px] max-h-[90dvh] flex flex-col bg-white text-[#111111] rounded-none shadow-2xl overflow-hidden border border-[#111111]/10">
            <div className="px-6 py-5 bg-[#FAF5EC] border-b border-[#111111]/10 flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#3D8A9C]">
                  Customer Review
                </p>
                <h3 className="mt-1 font-bold text-[20px] sm:text-[22px] leading-tight text-[#111111]">
                  Review {product.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setWriteOpen(false);
                  setDraftError(null);
                }}
                aria-label="Close review dialog"
                className="w-9 h-9 rounded-full bg-white border border-[#111111]/15 hover:bg-[#111111] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleReviewSubmit}
              noValidate
              className="flex flex-col min-h-0 flex-1"
            >
              <div className="p-6 overflow-y-auto overscroll-contain space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="review-author"
                      className="block text-[12px] font-semibold text-[#111111]/80 mb-1"
                    >
                      Your Name
                    </label>
                    <input
                      id="review-author"
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      placeholder="Priya Sen"
                      className="w-full px-3.5 py-2.5 border border-[#111111]/20 text-[14px] focus:outline-none focus:border-[#3D8A9C]"
                    />
                  </div>
                  <div>
                    <span className="block text-[12px] font-semibold text-[#111111]/80 mb-1">
                      Rating
                    </span>
                    <div className="flex items-center gap-1.5 py-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setDraftRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="p-1 cursor-pointer"
                        >
                          <svg
                            viewBox="0 0 20 20"
                            className={`w-6 h-6 ${
                              star <= draftRating
                                ? 'fill-[#F5B800]'
                                : 'fill-[#111111]/15'
                            }`}
                          >
                            <path d="M10 1.5l2.57 5.21 5.75.84-4.16 4.05.98 5.73L10 14.62l-5.14 2.71.98-5.73L1.68 7.55l5.75-.84L10 1.5z" />
                          </svg>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-comment"
                    className="block text-[12px] font-semibold text-[#111111]/80 mb-1"
                  >
                    Your Review
                  </label>
                  <textarea
                    id="review-comment"
                    rows={4}
                    value={draftComment}
                    onChange={(e) => setDraftComment(e.target.value)}
                    placeholder="Share how you enjoyed the floral notes and citrus finish..."
                    className="w-full px-3.5 py-2.5 border border-[#111111]/20 text-[14px] focus:outline-none focus:border-[#3D8A9C]"
                  />
                </div>

                {draftError && (
                  <p role="alert" className="text-[12px] font-medium text-[#B91C1C]">
                    {draftError}
                  </p>
                )}
              </div>

              <div className="px-6 py-4 bg-[#FAF5EC] border-t border-[#111111]/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setWriteOpen(false);
                    setDraftError(null);
                  }}
                  className="px-6 py-2.5 rounded-full border border-[#111111]/25 bg-white text-[#111111] text-[13px] font-semibold hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-7 py-2.5 rounded-full bg-[#3D8A9C] text-white text-[13px] font-bold hover:bg-[#2E8E99] transition-colors cursor-pointer"
                >
                  {submittingReview ? 'Submitting…' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductPage;
