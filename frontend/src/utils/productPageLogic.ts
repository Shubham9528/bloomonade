import type { ProductItem } from '../data/folkData';

export interface ProductReview {
  id: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  date: string;
  timestamp: number;
  title?: string;
  comment: string;
  verified?: boolean;
}

export type ReviewSortOption = 'recent' | 'highest' | 'lowest';

export interface ReviewRatingBucket {
  stars: 5 | 4 | 3 | 2 | 1;
  count: number;
  percentage: number;
}

export interface ReviewStatsSummary {
  averageRating: number;
  totalReviews: number;
  buckets: ReviewRatingBucket[];
}

export function getSavingsPercentage(salePrice: number, regularPrice: number): number {
  if (regularPrice <= 0 || salePrice >= regularPrice) return 0;
  return Math.round(((regularPrice - salePrice) / regularPrice) * 100);
}

export function toggleWishlistId(wishlist: string[], productId: string): string[] {
  if (wishlist.includes(productId)) {
    return wishlist.filter((id) => id !== productId);
  }
  return [...wishlist, productId];
}

export function getRelatedProducts(
  allProducts: ProductItem[],
  currentProductId: string,
  limit = 4
): ProductItem[] {
  const candidates = allProducts.filter((item) => item.id !== currentProductId);
  return candidates.slice(0, Math.max(0, limit));
}

export function computeReviewStats(reviews: ProductReview[]): ReviewStatsSummary {
  const totalReviews = reviews.length;
  const counts: Record<1 | 2 | 3 | 4 | 5, number> = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };

  let sum = 0;
  for (const review of reviews) {
    sum += review.rating;
    counts[review.rating] += 1;
  }

  const averageRating =
    totalReviews > 0 ? Math.round((sum / totalReviews) * 100) / 100 : 0;

  const starOrder: Array<5 | 4 | 3 | 2 | 1> = [5, 4, 3, 2, 1];
  const buckets: ReviewRatingBucket[] = starOrder.map((stars) => ({
    stars,
    count: counts[stars],
    percentage:
      totalReviews > 0 ? Math.round((counts[stars] / totalReviews) * 100) : 0,
  }));

  return {
    averageRating,
    totalReviews,
    buckets,
  };
}

export function filterAndSortReviews(
  reviews: ProductReview[],
  starFilter: number | null,
  sortBy: ReviewSortOption
): ProductReview[] {
  const filtered =
    starFilter === null
      ? [...reviews]
      : reviews.filter((review) => review.rating === starFilter);

  return filtered.sort((a, b) => {
    if (sortBy === 'highest') {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.timestamp - a.timestamp;
    }
    if (sortBy === 'lowest') {
      if (a.rating !== b.rating) return a.rating - b.rating;
      return b.timestamp - a.timestamp;
    }
    return b.timestamp - a.timestamp;
  });
}

export function buildCustomerReview(params: {
  author: string;
  rating: number;
  comment: string;
  title?: string;
}): { valid: boolean; error?: string; review?: ProductReview } {
  const author = params.author.trim();
  const comment = params.comment.trim();
  const title = params.title?.trim() || undefined;
  const rating = Math.min(5, Math.max(1, Math.round(params.rating))) as 1 | 2 | 3 | 4 | 5;

  if (author.length < 2) {
    return { valid: false, error: 'Please enter your name (at least 2 characters).' };
  }
  if (comment.length < 6) {
    return {
      valid: false,
      error: 'Please share a brief note about the flavour (at least 6 characters).',
    };
  }

  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();

  return {
    valid: true,
    review: {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author,
      rating,
      date: `${dd}/${mm}/${yyyy}`,
      timestamp: now.getTime(),
      title,
      comment,
      verified: true,
    },
  };
}

export function getSeedReviewsForProduct(product: ProductItem): ProductReview[] {
  const shortFlower = product.ingredients[0] ?? 'whole flowers';
  return [
    {
      id: `${product.id}-r1`,
      author: 'Aarav Kulkarni',
      rating: 5,
      date: '10/12/2026',
      timestamp: 1765324800000,
      comment: `Loved how clean and natural ${product.name} tastes. Zero fizz and the aroma of ${shortFlower.toLowerCase()} feels super calming chilled.`,
      verified: true,
    },
    {
      id: `${product.id}-r2`,
      author: 'Meera Nair',
      rating: 5,
      date: '04/12/2026',
      timestamp: 1764806400000,
      comment: `My go-to afternoon pause. Not overly sweet, very smooth citrus finish, and I love that it has zero caffeine.`,
      verified: true,
    },
    {
      id: `${product.id}-r3`,
      author: 'Rohan Mehta',
      rating: 4,
      date: '26/11/2026',
      timestamp: 1764115200000,
      comment: `Refreshing floral notes without the heavy soda bloat. Even better poured over clear ice with a squeeze of fresh lime.`,
      verified: true,
    },
    {
      id: `${product.id}-r4`,
      author: 'Ananya Deshmukh',
      rating: 5,
      date: '19/11/2026',
      timestamp: 1763510400000,
      comment: `Ordered the Pack of 12 for our studio guests and everyone kept asking about ${product.name}.`,
      verified: true,
    },
    {
      id: `${product.id}-r5`,
      author: 'Kabir Sharma',
      rating: 5,
      date: '11/11/2026',
      timestamp: 1762819200000,
      comment: `Tastes genuinely handcrafted in India. Subtle botanical taste and crisp lemonade balance.`,
      verified: true,
    },
    {
      id: `${product.id}-r6`,
      author: 'Diya Menon',
      rating: 4,
      date: '02/11/2026',
      timestamp: 1762041600000,
      comment: `Soothing and light—prefer it straight from the fridge in the evenings.`,
      verified: true,
    },
    {
      id: `${product.id}-r7`,
      author: 'Vikram Joshi',
      rating: 5,
      date: '24/10/2026',
      timestamp: 1761264000000,
      comment: `Zero carbonation makes a huge difference. Pure flower-crafted lemon refreshment.`,
      verified: true,
    },
  ];
}

export function getNutritionFactsPer100ml(productId: string): string {
  const byId: Record<string, string> = {
    'sunny-chamomile':
      'Energy: 17.4 kcal, Protein < 0.01 g, Fat 0 g, Carbohydrates 4.3 g, Natural Sugars 3.6 g, Caffeine 0 mg',
    'lavender-calm':
      'Energy: 18.1 kcal, Protein < 0.01 g, Fat 0 g, Carbohydrates 4.5 g, Natural Sugars 3.8 g, Caffeine 0 mg',
    'marigold-sunset':
      'Energy: 19.2 kcal, Protein < 0.01 g, Fat 0 g, Carbohydrates 4.7 g, Natural Sugars 4.0 g, Caffeine 0 mg',
    'jasmine-mist':
      'Energy: 16.8 kcal, Protein < 0.01 g, Fat 0 g, Carbohydrates 4.1 g, Natural Sugars 3.4 g, Caffeine 0 mg',
    'rose-meadow':
      'Energy: 18.6 kcal, Protein < 0.01 g, Fat 0 g, Carbohydrates 4.6 g, Natural Sugars 3.9 g, Caffeine 0 mg',
  };
  return (
    byId[productId] ??
    'Energy: 18.0 kcal, Protein < 0.01 g, Fat 0 g, Carbohydrates 4.4 g, Natural Sugars 3.7 g, Caffeine 0 mg'
  );
}

export interface PincodeAvailabilityResult {
  valid: boolean;
  available: boolean;
  pincode: string;
  regionLabel?: string;
  estimatedDelivery?: string;
  message: string;
}

const PINCODE_METRO_PREFIXES: Array<{
  prefixes: string[];
  regionLabel: string;
  estimatedDelivery: string;
}> = [
  {
    prefixes: ['400', '401', '411'],
    regionLabel: 'Mumbai & Pune Metro',
    estimatedDelivery: '1–2 business days',
  },
  {
    prefixes: ['110', '122', '201'],
    regionLabel: 'Delhi NCR',
    estimatedDelivery: '2–3 business days',
  },
  {
    prefixes: ['560', '500', '600'],
    regionLabel: 'Bengaluru, Hyderabad & Chennai',
    estimatedDelivery: '2–3 business days',
  },
  {
    prefixes: ['700', '380', '302', '160', '682', '403'],
    regionLabel: 'Metro & Tier-1 Hub',
    estimatedDelivery: '2–4 business days',
  },
];

const UNSERVICEABLE_PREFIXES = ['744', '68255'];

export function checkPincodeAvailability(rawPincode: string): PincodeAvailabilityResult {
  const normalized = rawPincode.replace(/\s+/g, '').trim();

  if (!/^\d{6}$/.test(normalized)) {
    return {
      valid: false,
      available: false,
      pincode: normalized,
      message: 'Please enter a valid 6-digit Indian pincode.',
    };
  }

  if (!/^[1-8]\d{5}$/.test(normalized)) {
    return {
      valid: false,
      available: false,
      pincode: normalized,
      message: 'Enter a valid serviceable Indian pincode starting with 1–8.',
    };
  }

  const isUnserviceable =
    UNSERVICEABLE_PREFIXES.some((prefix) => normalized.startsWith(prefix)) ||
    normalized.endsWith('000');

  if (isUnserviceable) {
    return {
      valid: true,
      available: false,
      pincode: normalized,
      message: `Sorry, chilled delivery is currently unavailable for pincode ${normalized}.`,
    };
  }

  const matchedMetro = PINCODE_METRO_PREFIXES.find((zone) =>
    zone.prefixes.some((prefix) => normalized.startsWith(prefix))
  );

  const regionLabel = matchedMetro?.regionLabel ?? 'Pan-India Serviceable Zone';
  const estimatedDelivery = matchedMetro?.estimatedDelivery ?? '3–5 business days';

  return {
    valid: true,
    available: true,
    pincode: normalized,
    regionLabel,
    estimatedDelivery,
    message: `Delivery available to ${normalized} (${regionLabel}) · Expected in ${estimatedDelivery}.`,
  };
}
