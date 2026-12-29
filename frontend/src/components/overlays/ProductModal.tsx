import React, { useEffect, useRef, useState } from 'react';
import { X, Minus, Plus } from 'lucide-react';
import type { ProductItem, VolumeOption } from '../../data/folkData';
import { DEFAULT_VOLUME_OPTIONS } from '../../data/folkData';
import type { PackSize } from '../../utils/shopLogic';
import { getPackPricing, buildPackProductItem, PACK_OPTIONS } from '../../utils/shopLogic';
import { FolkCanSvg } from '../common/FolkCanSvg';
import { PincodeChecker } from '../common/PincodeChecker';
import { VolumeSelector } from '../common/VolumeSelector';

interface ProductModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToCart: (
    product: ProductItem,
    qty: number,
    packInfo?: {
      packSize?: number;
      packOption?: string;
      volumeValue?: string;
      volumeLabel?: string;
      volumeMultiplier?: number;
    }
  ) => void;
  onViewDetails: () => void;
}

const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onViewDetails,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [packSize, setPackSize] = useState<PackSize>(4);
  const [selectedVolume, setSelectedVolume] = useState<VolumeOption>(DEFAULT_VOLUME_OPTIONS[0]);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPackSize(4);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedVolume(DEFAULT_VOLUME_OPTIONS[0]);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQty(1);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const packPricing = getPackPricing(product, packSize, selectedVolume);

  return (
    <div
      ref={dialogRef}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="relative w-full max-w-[360px] sm:max-w-[430px] md:max-w-[740px] max-h-[88dvh] overflow-y-auto overscroll-contain mx-auto bg-white text-[#111111] grid grid-cols-1 md:grid-cols-2 rounded-2xl md:rounded-none shadow-2xl border border-[#111111]/10">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5 z-10 w-9 h-9 rounded-full bg-white/95 border border-[#111111]/15 flex items-center justify-center hover:bg-[#111111] hover:text-white transition-colors cursor-pointer shadow-sm"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-[#E7F6F8] flex items-center justify-center p-4 sm:p-6 md:p-8 h-[170px] sm:h-[210px] md:h-auto md:min-h-[260px]">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full max-h-[140px] sm:max-h-[175px] md:max-h-[280px] object-contain"
            />
          ) : (
            <FolkCanSvg
              variant={product.variant}
              size="lg"
              className="w-24 h-36 sm:w-28 sm:h-44 md:w-44 md:h-72"
            />
          )}
        </div>

        <div className="p-5 sm:p-6 md:p-8 flex flex-col justify-between text-center md:text-left">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#2E8E99]">
              {product.subtitle}
            </p>
            <h2 className="mt-1 font-bold text-[22px] sm:text-[24px] leading-tight">
              {product.name}
            </h2>
            <div className="mt-2 flex items-baseline justify-center md:justify-start gap-2.5 tabular-nums">
              <span className="font-bold text-[20px]">₹{packPricing.packPrice}</span>
              <span className="text-[14px] text-[#111111]/45 line-through">
                ₹{packPricing.packOriginalPrice}
              </span>
              <span className="text-[12px] text-[#111111]/65">
                · {packSize} × {selectedVolume.value}
              </span>
            </div>
            <p className="mt-1 text-[11px] font-semibold text-[#3B8D67]">
              {product.abvOrStyle}
            </p>
            <p className="mt-2.5 text-[13px] leading-[1.55] text-[#111111]/80">
              {`${product.description.slice(0, 100)}...`}
            </p>
            <span
              onClick={() => {
                onClose();
                onViewDetails();
              }}
              className="mt-3 inline-block text-left text-[12px] font-semibold text-[#3D8A9C] hover:underline cursor-pointer"
            >
              View details
            </span>

            {/* Compact Pincode Availability Checker */}
            <PincodeChecker compact />

            {/* Volume Selector */}
            <div className="mt-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#111111]/60 mb-2">
                Select Volume
              </p>
              <VolumeSelector
                options={product.volumeOptions ?? DEFAULT_VOLUME_OPTIONS}
                value={selectedVolume.value}
                onChange={setSelectedVolume}
              />
            </div>

            {/* Pack Size Selector: 4 / 12 */}
            <div className="mt-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#111111]/60 mb-2">
                Select Pack
              </p>
              <div
                role="radiogroup"
                aria-label="Select pack size"
                className="grid grid-cols-2 gap-2.5"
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
                      className={`py-2 px-2 rounded-xl border text-center transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#39A1AC] text-white border-[#39A1AC]'
                          : 'bg-white text-[#111111] border-[#111111]/20 hover:border-[#39A1AC]'
                      }`}
                    >
                      <span className="block text-[12px] font-semibold leading-tight">
                        {opt.label}
                      </span>
                      {opt.badge && (
                        <span
                          className={`block mt-0.5 text-[10px] font-medium leading-tight ${
                            selected ? 'text-[#F5D8BC]' : 'text-[#D17D32]'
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
          </div>

          <div className="mt-5 flex items-center gap-2.5 sm:gap-3">
            <div className="flex items-center border border-[#111111]/25 rounded-full px-1.5 sm:px-2 py-0.5 sm:py-1 shrink-0">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-8 h-8 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 sm:w-7 text-center font-semibold text-[14px] tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
                className="w-8 h-8 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                onAddToCart(
                  buildPackProductItem(product, packSize, selectedVolume),
                  qty,
                  {
                    packSize,
                    packOption: packSize === 4 ? '4-pack' : '12-pack',
                    volumeValue: selectedVolume.value,
                    volumeLabel: selectedVolume.label,
                    volumeMultiplier: selectedVolume.priceMultiplier,
                  }
                );
                setPackSize(4);
                setSelectedVolume(DEFAULT_VOLUME_OPTIONS[0]);
                setQty(1);
                onClose();
              }}
              className="flex-1 py-3 px-4 sm:px-5 rounded-full bg-[#39A1AC] text-white text-[13px] font-semibold hover:bg-[#2E8E99] transition-colors cursor-pointer whitespace-nowrap"
            >
              Add to Bag · ₹{packPricing.packPrice * qty}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
