import type { ProductDTO } from './api';
import type { ProductItem } from '../data/folkData';
import { TOP_TEN_FLAVOURS, FEATURED_LEMONADES } from '../data/folkData';
import { toRupees } from './api';

const DEFAULT_FOLK_ITEMS: ProductItem[] = [...TOP_TEN_FLAVOURS, ...FEATURED_LEMONADES];

/**
 * Overlay canonical backend fields onto a folkData presentation item.
 *
 * Presentation-only fields (topColor, accentColor, imageUrl, hoverImageUrl,
 * name, subtitle, description, ingredients) are preserved from folkData.
 * Backend fields (price in paise → rupees, volumeOptions, gstRate, hsnCode,
 * stock, images) are overlaid from the ProductDTO.
 */
export function withBackendData(folkItem: ProductItem, backend: ProductDTO): ProductItem {
  return {
    ...folkItem,
    price: toRupees(backend.price),
    originalPrice: toRupees(backend.originalPrice),
    volumeOptions: backend.volumeOptions,
    gstRate: backend.gstRate,
    hsnCode: backend.hsnCode,
    stock: backend.stock,
    images: backend.images,
    backendProductId: backend.id,
  };
}

/**
 * Merge backend ProductDTOs onto the folkData catalogue, matching by `variant`.
 * Items with no backend match fall back to their folkData presentation values.
 */
export function mergeBackendProducts(
  backendProducts: ProductDTO[],
  folkItems: ProductItem[] = DEFAULT_FOLK_ITEMS
): ProductItem[] {
  const backendByVariant = new Map(backendProducts.map((p) => [p.variant, p]));
  return folkItems.map((folk) => {
    const backend = backendByVariant.get(folk.variant);
    return backend ? withBackendData(folk, backend) : folk;
  });
}
