import type { ProductItem, VolumeOption } from '../data/folkData';
import { DEFAULT_VOLUME_OPTIONS } from '../data/folkData';

export const FREE_DELIVERY_THRESHOLD = 999;

export type PackSize = 4 | 12;

export const PACK_OPTIONS: ReadonlyArray<{
  size: PackSize;
  label: string;
  badge?: string;
  discountPct: number;
}> = [
  { size: 4, label: 'Pack of 4', badge: 'Save 5%', discountPct: 5 },
  { size: 12, label: 'Pack of 12', badge: 'Save 10%', discountPct: 10 },
];

export function getPackPricing(
  product: Pick<ProductItem, 'price' | 'originalPrice'>,
  packSize: PackSize,
  volumeOption?: VolumeOption
): {
  packSize: PackSize;
  packPrice: number;
  packOriginalPrice: number;
  discountPct: number;
  volumeOption: VolumeOption;
} {
  const option = PACK_OPTIONS.find((opt) => opt.size === packSize) ?? PACK_OPTIONS[0];
  const vol = volumeOption ?? DEFAULT_VOLUME_OPTIONS[0];
  const baseTotal = product.price * vol.priceMultiplier * option.size;
  const packPrice = Math.round(baseTotal * (1 - option.discountPct / 100));
  const packOriginalPrice = Math.round(product.originalPrice * vol.priceMultiplier * option.size);
  return {
    packSize: option.size,
    packPrice,
    packOriginalPrice,
    discountPct: option.discountPct,
    volumeOption: vol,
  };
}

export function buildPackProductItem(
  product: ProductItem,
  packSize: PackSize,
  volumeOption?: VolumeOption
): ProductItem {
  const { packPrice, packOriginalPrice, volumeOption: vol } = getPackPricing(
    product,
    packSize,
    volumeOption
  );
  return {
    ...product,
    id: `${product.id}-pack-${packSize}-${vol.value}`,
    backendProductId: product.backendProductId ?? product.id,
    name: `${product.name} (${vol.label} × ${packSize})`,
    volume: `${packSize} × ${vol.value}`,
    price: packPrice,
    originalPrice: packOriginalPrice,
  };
}

export interface CartEntry {
  product: ProductItem;
  quantity: number;
  packSize?: number;
  packOption?: string;
  volumeValue?: string;
  volumeLabel?: string;
  volumeMultiplier?: number;
}

export function addItemToCart(
  cart: CartEntry[],
  product: ProductItem,
  quantityToAdd = 1,
  packInfo?: {
    packSize?: number;
    packOption?: string;
    volumeValue?: string;
    volumeLabel?: string;
    volumeMultiplier?: number;
  }
): CartEntry[] {
  if (quantityToAdd <= 0) return cart;
  const existing = cart.find((entry) => entry.product.id === product.id);
  if (existing) {
    return cart.map((entry) =>
      entry.product.id === product.id
        ? { ...entry, quantity: entry.quantity + quantityToAdd }
        : entry
    );
  }
  return [...cart, { product, quantity: quantityToAdd, ...packInfo }];
}

export function updateCartQuantity(
  cart: CartEntry[],
  productId: string,
  nextQuantity: number
): CartEntry[] {
  if (nextQuantity <= 0) {
    return cart.filter((entry) => entry.product.id !== productId);
  }
  return cart.map((entry) =>
    entry.product.id === productId ? { ...entry, quantity: nextQuantity } : entry
  );
}

export function getCartTotals(cart: CartEntry[]): {
  itemCount: number;
  subtotal: number;
  savings: number;
  qualifiesFreeDelivery: boolean;
  amountToFreeDelivery: number;
  deliveryProgressPct: number;
} {
  let itemCount = 0;
  let subtotal = 0;
  let originalTotal = 0;

  for (const entry of cart) {
    itemCount += entry.quantity;
    subtotal += entry.product.price * entry.quantity;
    originalTotal += entry.product.originalPrice * entry.quantity;
  }

  const roundedSubtotal = Math.round(subtotal * 100) / 100;
  const roundedOriginal = Math.round(originalTotal * 100) / 100;
  const savings = Math.max(0, Math.round((roundedOriginal - roundedSubtotal) * 100) / 100);
  const qualifiesFreeDelivery = roundedSubtotal >= FREE_DELIVERY_THRESHOLD;
  const amountToFreeDelivery = qualifiesFreeDelivery
    ? 0
    : Math.round((FREE_DELIVERY_THRESHOLD - roundedSubtotal) * 100) / 100;
  const deliveryProgressPct = Math.min(
    100,
    Math.round((roundedSubtotal / FREE_DELIVERY_THRESHOLD) * 100)
  );

  return {
    itemCount,
    subtotal: roundedSubtotal,
    savings,
    qualifiesFreeDelivery,
    amountToFreeDelivery,
    deliveryProgressPct,
  };
}

export function validateNewsletterEmail(email: string): {
  valid: boolean;
  error?: string;
} {
  const trimmed = email.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter your email address.' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  return { valid: true };
}

export function cycleCarouselIndex(
  currentIndex: number,
  direction: 'prev' | 'next',
  totalItems: number
): number {
  if (totalItems <= 0) return 0;
  if (direction === 'next') {
    return (currentIndex + 1) % totalItems;
  }
  return (currentIndex - 1 + totalItems) % totalItems;
}

export function getVisibleWindow<T>(
  items: T[],
  startIndex: number,
  count: number
): T[] {
  if (items.length === 0 || count <= 0) return [];
  const safeCount = Math.min(count, items.length);
  const result: T[] = [];
  for (let i = 0; i < safeCount; i++) {
    result.push(items[(startIndex + i) % items.length]);
  }
  return result;
}

export const MOBILE_BEST_SELLERS_COLUMNS = 2;
export const MOBILE_BEST_SELLERS_MAX_ROWS = 3;
export const DESKTOP_BEST_SELLERS_COUNT = 4;

export function getMobileBestSellerPreview<T>(
  items: T[],
  maxRows = MOBILE_BEST_SELLERS_MAX_ROWS,
  columns = MOBILE_BEST_SELLERS_COLUMNS
): T[] {
  const limit = Math.max(0, maxRows) * Math.max(0, columns);
  return items.slice(0, limit);
}

export function getDesktopBestSellerPreview<T>(
  items: T[],
  count = DESKTOP_BEST_SELLERS_COUNT
): T[] {
  return items.slice(0, Math.max(0, count));
}

export type FlavourSortOption =
  | 'best-selling'
  | 'featured'
  | 'alpha-asc'
  | 'alpha-desc'
  | 'price-asc'
  | 'price-desc';

export const FLAVOUR_SORT_OPTIONS: ReadonlyArray<{
  value: FlavourSortOption;
  label: string;
}> = [
  { value: 'best-selling', label: 'Best selling' },
  { value: 'featured', label: 'Featured' },
  { value: 'alpha-asc', label: 'Alphabetically, A-Z' },
  { value: 'alpha-desc', label: 'Alphabetically, Z-A' },
  { value: 'price-asc', label: 'Price, low to high' },
  { value: 'price-desc', label: 'Price, high to low' },
];

export function sortFlavours<T extends Pick<ProductItem, 'id' | 'name' | 'price'>>(
  items: T[],
  sortBy: FlavourSortOption
): T[] {
  const copy = [...items];
  switch (sortBy) {
    case 'best-selling':
      return copy;
    case 'featured':
      return copy.sort((a, b) => {
        const scoreDiff = (b.price % 7) - (a.price % 7);
        return scoreDiff !== 0 ? scoreDiff : a.name.localeCompare(b.name);
      });
    case 'alpha-asc':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case 'alpha-desc':
      return copy.sort((a, b) => b.name.localeCompare(a.name));
    case 'price-asc':
      return copy.sort((a, b) =>
        a.price !== b.price ? a.price - b.price : a.name.localeCompare(b.name)
      );
    case 'price-desc':
      return copy.sort((a, b) =>
        a.price !== b.price ? b.price - a.price : a.name.localeCompare(b.name)
      );
    default:
      return copy;
  }
}

export type DesktopColumnCount = 1 | 2 | 3 | 4 | 5;
export type MobileColumnCount = 1 | 2;

export function getCollectionGridClass(
  mobileCols: MobileColumnCount,
  desktopCols: DesktopColumnCount
): string {
  const mobileClass = mobileCols === 1 ? 'grid-cols-1 gap-5' : 'grid-cols-2 gap-x-3.5 gap-y-7';
  const desktopMap: Record<DesktopColumnCount, string> = {
    1: 'sm:grid-cols-1 sm:gap-5',
    2: 'sm:grid-cols-2 sm:gap-6',
    3: 'sm:grid-cols-2 md:grid-cols-3 sm:gap-6',
    4: 'sm:grid-cols-2 lg:grid-cols-4 sm:gap-6',
    5: 'sm:grid-cols-3 lg:grid-cols-5 sm:gap-5',
  };
  return `grid ${mobileClass} ${desktopMap[desktopCols]}`;
}

export function filterSearchProducts<
  T extends Pick<ProductItem, 'name' | 'subtitle' | 'ingredients' | 'description'>
>(products: T[], query: string): T[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return products;
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(normalized) ||
      p.subtitle.toLowerCase().includes(normalized) ||
      p.description.toLowerCase().includes(normalized) ||
      p.ingredients.some((ing) => ing.toLowerCase().includes(normalized))
  );
}
