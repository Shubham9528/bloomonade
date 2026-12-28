import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X, Search, Check } from 'lucide-react';
import type { ProductItem } from '../../data/folkData';
import { FEATURED_LEMONADES, TOP_TEN_FLAVOURS } from '../../data/folkData';
import { filterSearchProducts } from '../../utils/shopLogic';
import { FolkCanSvg } from '../common/FolkCanSvg';

interface SearchModalProps {
  open: boolean;
  cartCount: number;
  onClose: () => void;
  onSelectProduct: (product: ProductItem) => void;
  onAddToCart: (product: ProductItem) => void;
  onOpenCart: () => void;
}

const SearchModal: React.FC<SearchModalProps> = ({
  open,
  cartCount,
  onClose,
  onSelectProduct,
  onAddToCart,
  onOpenCart,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const handleCancel = useCallback(
    (event: Event) => {
      const ev = event as Event & { cancelable?: boolean };
      if (ev.cancelable) {
        ev.preventDefault();
      }
      onClose();
    },
    [onClose]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [handleCancel]);

  useEffect(() => {
    if (open && dialogRef.current) {
      dialogRef.current.showModal();
    }
  }, [open]);

  if (!open) return null;

  const allProducts = [...TOP_TEN_FLAVOURS, ...FEATURED_LEMONADES];
  const filtered = filterSearchProducts(allProducts, query);

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label="Search Bloomonade Flavors"
      className="fixed inset-0 z-50 m-0 border-0 p-0 bg-transparent overflow-visible w-auto h-auto max-w-none max-h-none [&:modal]:overscroll-contain"
    >
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
        className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px]"
      />
      <div className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-4 pt-14 sm:pt-16" style={{ height: '100svh' }}>
        <div className="w-full max-w-150 bg-white text-ink rounded-none shadow-2xl overflow-hidden border border-ink/10">
          <div className="flex items-center gap-3 px-4 sm:px-5 py-4 border-b border-ink/10 bg-[#FAF5EC]">
            <Search className="w-5 h-5 text-[#3D8A9C] shrink-0" aria-hidden="true" />
            <label htmlFor="navbar-product-search" className="sr-only">
              Search flower lemonades
            </label>
            <input
              id="navbar-product-search"
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search flower lemonades: chamomile, lavender, rose..."
              className="flex-1 min-w-0 text-[14px] bg-transparent text-ink placeholder:text-ink/45 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[12px] font-medium text-ink/60 hover:text-ink cursor-pointer shrink-0"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="w-8 h-8 rounded-full bg-white border border-[#111111]/15 hover:bg-[#111111] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="max-h-[58dvh] overflow-y-auto divide-y divide-[#111111]/10">
            {filtered.length === 0 ? (
              <p className="p-8 text-center text-[13px] text-[#111111]/65">
                No lemonades matched “{query}”. Try “Chamomile” or “Lavender”.
              </p>
            ) : (
              filtered.map((item) => {
                const isJustAdded = recentlyAddedId === item.id;
                return (
                  <div
                    key={item.id}
                    className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#E7F6F8]/55 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(item);
                      }}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer focus:outline-none focus-visible:underline"
                    >
                      <div className="w-11 h-14 bg-[#E7F6F8] rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <FolkCanSvg variant={item.variant} size="sm" className="w-8 h-12" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-[14px] text-[#111111] truncate">{item.name}</p>
                        <p className="text-[11px] uppercase tracking-wide text-[#111111]/60 truncate">{item.subtitle}</p>
                        <p className="mt-0.5 text-[13px] font-bold text-[#111111] tabular-nums">₹{item.price}</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(item);
                        setRecentlyAddedId(item.id);
                      }}
                      aria-label={`Add ${item.name} to cart`}
                      className={`px-3.5 sm:px-4 py-2 rounded-full text-[12px] font-semibold shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        isJustAdded ? 'bg-[#3B8D67] text-white' : 'bg-[#111111] text-white hover:bg-[#3D8A9C]'
                      }`}
                    >
                      {isJustAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Added</span>
                        </>
                      ) : (
                        <span>Add to Cart</span>
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {cartCount > 0 && (
            <div className="px-4 sm:px-5 py-3 bg-[#FAF5EC] border-t border-[#111111]/10 flex items-center justify-between gap-3">
              <p className="text-[13px] font-medium text-[#111111]">
                {cartCount} {cartCount === 1 ? 'product' : 'products'} in your cart
              </p>
              <button
                type="button"
                onClick={onOpenCart}
                className="px-5 py-2 rounded-full bg-[#3D8A9C] text-white text-[12px] font-semibold hover:bg-[#2E7282] transition-colors cursor-pointer whitespace-nowrap"
              >
                View Cart ({cartCount})
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
};

export default SearchModal;
