export type CanVariant =
  | 'chamomile'
  | 'lavender'
  | 'marigold'
  | 'jasmine'
  | 'rose'
  | 'hibiscus'
  | 'elderflower'
  | 'saffron'
  | 'lotus'
  | 'bluepea'
  | 'lemonLavender'
  | 'hibiscusRose';

export interface VolumeOption {
  value: string;
  label: string;
  priceMultiplier: number;
}

export interface ProductItem {
  id: string;
  name: string;
  subtitle: string;
  price: number; // rupees (frontend)
  originalPrice: number; // rupees (frontend)
  rating: number;
  volume: string;
  volumeOptions?: VolumeOption[];
  abvOrStyle: string;
  variant: CanVariant;
  topColor: string;
  accentColor: string;
  description: string;
  ingredients: string[];
  imageUrl?: string;
  hoverImageUrl?: string;
  // Backend-canonical fields, overlaid from GET /api/products via withBackendData()
  gstRate?: number;
  hsnCode?: string;
  stock?: number;
  defaultVolume?: string;
  images?: Array<{
    imageUrl: string;
    role: 'cover' | 'gallery';
    altText?: string;
    sortOrder: number;
  }>;
  /** Backend UUID for this product (used as productId in CheckoutInput). */
  backendProductId?: string;
}

export const DEFAULT_VOLUME_OPTIONS: VolumeOption[] = [
  { value: '330 ml', label: '330 ml', priceMultiplier: 1 },
  { value: '500 ml', label: '500 ml', priceMultiplier: 1.5 },
  { value: '1 L', label: '1 L', priceMultiplier: 2.5 },
];

export interface TestimonialItem {
  id: string;
  author: string;
  quote: string;
  rating: number;
  canVariant: CanVariant;
  canAccent: string;
}

export interface PolicyItem {
  id: 'refund' | 'cancellation' | 'shipping' | 'privacy' | 'terms';
  label: string;
  subtitle: string;
  sections: {
    heading: string;
    body: string;
  }[];
}

export const QUICK_LINK_POLICIES: PolicyItem[] = [
  {
    id: 'refund',
    label: 'Refund Policy',
    subtitle: 'Bloomonade™ India Customer Care',
    sections: [
      {
        heading: 'Eligible Damages & Incorrect Orders',
        body: 'Because Bloomonade™ flower-crafted lemonades are perishable beverages, bottles are non-returnable once opened. However, if any pack arrives damaged, leaking, or with the wrong flavour, we offer a full refund or free replacement.',
      },
      {
        heading: 'How to Request Within 48 Hours',
        body: 'Share your order ID and an unboxing photo with our care desk within 48 hours of delivery. Approved refunds are credited back to your original UPI, card, or bank method within 5–7 business days.',
      },
    ],
  },
  {
    id: 'cancellation',
    label: 'Cancellation Policy',
    subtitle: 'Pre-Dispatch Flexibility',
    sections: [
      {
        heading: 'Cancel Before Dispatch',
        body: 'You can cancel or modify any Bloomonade™ order at no extra charge before it leaves our cold-chain facility (typically within 4 hours of order placement).',
      },
      {
        heading: 'In-Transit Orders',
        body: 'Once a shipment has been handed over to our delivery partner, cancellations are no longer possible. For prepaid orders cancelled prior to dispatch, a 100% refund is processed automatically.',
      },
    ],
  },
  {
    id: 'shipping',
    label: 'Shipping',
    subtitle: 'Pan-India Dispatch & Delivery',
    sections: [
      {
        heading: 'Free Delivery Over ₹999',
        body: 'Orders across India above ₹999 qualify for complimentary shipping. Orders under ₹999 carry a flat ₹79 cold-safe packaging and delivery fee.',
      },
      {
        heading: 'Dispatch & Transit Timelines',
        body: 'Orders are carefully cushioned in recyclable trays and dispatched within 24–48 business hours. Metro deliveries arrive in 2–3 business days; rest-of-India deliveries arrive in 3–5 business days.',
      },
    ],
  },
  {
    id: 'privacy',
    label: 'Privacy Policy',
    subtitle: 'Your Data & Preferences',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'We collect only the name, delivery address, phone number, and email required to fulfil your Bloomonade™ orders, process payments securely, and send updates when you subscribe.',
      },
      {
        heading: 'Zero Third-Party Data Selling',
        body: 'Bloomonade™ never sells or rents customer details. Order information is shared strictly with verified logistics and payment partners to complete your delivery.',
      },
    ],
  },
  {
    id: 'terms',
    label: 'Terms & Conditions',
    subtitle: 'Storefront Terms of Service',
    sections: [
      {
        heading: 'Ordering & Pricing',
        body: 'All prices listed on Bloomonade™ are in Indian Rupees (INR) and inclusive of applicable taxes. Pack discounts and seasonal promotions apply automatically at checkout.',
      },
      {
        heading: 'Storage & Consumption',
        body: 'Our non-carbonated, caffeine-free botanical lemonades contain real floral extracts with no synthetic preservatives. Serve chilled and refrigerate immediately after opening.',
      },
    ],
  },
];

export const HERO_IMAGE = '/src/assets/images/hero_bottles_wordmark_1797085410334.jpg';
export const HERO_DUO_IMAGE = '/src/assets/images/hero_duo_flat_bg_1797279177474.jpg';
export const LEMON_LAVENDER_IMAGE = '/src/assets/images/inspired_nature_wordmark_1797085412643.jpg';
export const HIBISCUS_ROSE_IMAGE = '/src/assets/images/hands_clinking_wordmark_1797085417188.jpg';
export const BOTANICAL_ICE_IMAGE = '/src/assets/images/botanical_ice_wordmark_1797085413031.jpg';
export const HANDS_CLINKING_IMAGE = '/src/assets/images/hands_clinking_wordmark_1797085417188.jpg';
export const ABOUT_FOUNDERS_IMAGE = '/src/assets/images/about_founders_studio_1796716262914.jpg';
export const ABOUT_PACKING_IMAGE = '/src/assets/images/about_packing_craft_1796716263726.jpg';
export const ABOUT_GARDEN_IMAGE = '/src/assets/images/bloom_blog_editorial_1796502404258.jpg';
export const ABOUT_CANS_CARROT_BAND_IMAGE = '/src/assets/images/about_bottles_wordmark_1797085414165.jpg';
export const ABOUT_BOTTLES_CARROT_BAND_IMAGE = ABOUT_CANS_CARROT_BAND_IMAGE;

export const FEATURED_LEMONADES: ProductItem[] = [
  {
    id: 'lemon-lavender-still',
    name: 'Lemon & Lavender Lemonade',
    subtitle: 'Calm. Floral. Still.',
    price: 169,
    originalPrice: 219,
    rating: 5,
    volume: '330ml',
    volumeOptions: DEFAULT_VOLUME_OPTIONS,
    abvOrStyle: 'No Carbonated · No Caffeine',
    variant: 'lemonLavender',
    topColor: '#EBD94A',
    accentColor: '#A88EC4',
    description:
      'Sun-ripened Indian lemons steeped gently with whole Kashmiri lavender buds for a silky, non-carbonated lemonade crafted for quiet afternoons.',
    ingredients: ['Pressed Indian Lemon', 'Kashmiri Lavender Buds', 'Raw Forest Honey', 'Spring Water'],
    imageUrl: LEMON_LAVENDER_IMAGE,
  },
  {
    id: 'hibiscus-rose-elixir',
    name: 'Hibiscus & Rose Lemonade',
    subtitle: 'Crisp. Petal-Steeped. Pure.',
    price: 179,
    originalPrice: 229,
    rating: 5,
    volume: '330ml',
    volumeOptions: DEFAULT_VOLUME_OPTIONS,
    abvOrStyle: 'No Carbonated · No Caffeine',
    variant: 'hibiscusRose',
    topColor: '#DC374D',
    accentColor: '#F38B9B',
    description:
      'Ruby hibiscus calyxes and fragrant Kannauj damask rose petals folded into cold-pressed citrus—100% caffeine-free and gently still.',
    ingredients: ['Crimson Hibiscus', 'Kannauj Damask Rose', 'Fresh Lime Juice', 'Spring Water'],
    imageUrl: HIBISCUS_ROSE_IMAGE,
  },
];

export const TOP_TEN_FLAVOURS: ProductItem[] = [
  {
    id: 'sunny-chamomile',
    name: 'Sunny Chamomile',
    subtitle: 'CHAMOMILE & LEMON',
    price: 149,
    originalPrice: 199,
    rating: 5,
    volume: '330ml',
    volumeOptions: DEFAULT_VOLUME_OPTIONS,
    abvOrStyle: 'No Carbonated · No Caffeine',
    variant: 'chamomile',
    topColor: '#E7D84B',
    accentColor: '#D6B828',
    description:
      'Golden chamomile blossoms steeped overnight with bright Gondhoraj lemon zest for a tranquil, non-carbonated citrus pour.',
    ingredients: ['Whole Chamomile Flowers', 'Gondhoraj Lemon', 'Cane Nectar', 'Spring Water'],
    hoverImageUrl: HANDS_CLINKING_IMAGE,
  },
  {
    id: 'lavender-calm',
    name: 'Lavender Calm',
    subtitle: 'LAVENDER & BUTTERFLY PEA',
    price: 179,
    originalPrice: 229,
    rating: 5,
    volume: '330ml',
    volumeOptions: DEFAULT_VOLUME_OPTIONS,
    abvOrStyle: 'No Carbonated · No Caffeine',
    variant: 'lavender',
    topColor: '#C4B3D4',
    accentColor: '#977AB6',
    description:
      'Velvety lavender petals and vivid aparajita butterfly pea flowers balanced by crisp sweet lime—zero fizz, zero caffeine.',
    ingredients: ['Lavender Blossoms', 'Butterfly Pea Flower', 'Sweet Lime', 'Spring Water'],
    hoverImageUrl: LEMON_LAVENDER_IMAGE,
  },
  {
    id: 'marigold-sunset',
    name: 'Marigold Sunset',
    subtitle: 'MARIGOLD & TANGERINE',
    price: 149,
    originalPrice: 199,
    rating: 5,
    volume: '330ml',
    volumeOptions: DEFAULT_VOLUME_OPTIONS,
    abvOrStyle: 'No Carbonated · No Caffeine',
    variant: 'marigold',
    topColor: '#E18850',
    accentColor: '#D66B44',
    description:
      'Edible Indian marigold petals paired with juicy Nagpur tangerine and fresh lemon juice for a sunlit, grounded refreshment.',
    ingredients: ['Marigold Petals', 'Nagpur Tangerine', 'Pressed Lemon', 'Spring Water'],
    hoverImageUrl: BOTANICAL_ICE_IMAGE,
  },
  {
    id: 'jasmine-mist',
    name: 'Jasmine Mist',
    subtitle: 'JASMINE & GARDEN MINT',
    price: 169,
    originalPrice: 219,
    rating: 5,
    volume: '330ml',
    volumeOptions: DEFAULT_VOLUME_OPTIONS,
    abvOrStyle: 'No Carbonated · No Caffeine',
    variant: 'jasmine',
    topColor: '#B5D3CC',
    accentColor: '#689E94',
    description:
      'Night-blooming mogra jasmine infused into crisp green lemonade with cool crushed mint leaves—pure floral serenity.',
    ingredients: ['Mogra Jasmine Flowers', 'Garden Mint', 'Pressed Lemon', 'Spring Water'],
    hoverImageUrl: BOTANICAL_ICE_IMAGE,
  },
  {
    id: 'rose-meadow',
    name: 'Rose Meadow',
    subtitle: 'DAMASK ROSE & LYCHEE',
    price: 169,
    originalPrice: 219,
    rating: 5,
    volume: '330ml',
    volumeOptions: DEFAULT_VOLUME_OPTIONS,
    abvOrStyle: 'No Carbonated · No Caffeine',
    variant: 'rose',
    topColor: '#DF9DA3',
    accentColor: '#C26A75',
    description:
      'Fragrant pink damask rose petals lifted with delicate Muzaffarpur lychee and bright citrus for an unhurried still pour.',
    ingredients: ['Damask Rose Petals', 'Orchard Lychee', 'Fresh Lemon', 'Spring Water'],
    hoverImageUrl: HIBISCUS_ROSE_IMAGE,
  },
  {
    id: 'crimson-hibiscus',
    name: 'Crimson Hibiscus',
    subtitle: 'HIBISCUS & POMEGRANATE',
    price: 179,
    originalPrice: 229,
    rating: 5,
    volume: '330ml',
    volumeOptions: DEFAULT_VOLUME_OPTIONS,
    abvOrStyle: 'No Carbonated · No Caffeine',
    variant: 'hibiscus',
    topColor: '#D86C84',
    accentColor: '#B83956',
    description:
      'Tart ruby hibiscus steeped with pressed pomegranate arils and zesty lemon—rich in colour, gentle and still on the palate.',
    ingredients: ['Hibiscus Flowers', 'Pressed Pomegranate', 'Fresh Lemon', 'Spring Water'],
    hoverImageUrl: HIBISCUS_ROSE_IMAGE,
  },
  {
    id: 'elderflower-dew',
    name: 'Elderflower Dew',
    subtitle: 'ELDERFLOWER & LIME',
    price: 159,
    originalPrice: 209,
    rating: 5,
    volume: '330ml',
    volumeOptions: DEFAULT_VOLUME_OPTIONS,
    abvOrStyle: 'No Carbonated · No Caffeine',
    variant: 'elderflower',
    topColor: '#87CFA8',
    accentColor: '#3E8E68',
    description:
      'Delicate honeyed elderflower cordial blended with cold-pressed kagzi lime and cucumber essence without a drop of carbonation.',
    ingredients: ['Elderflower Blossom', 'Kagzi Lime', 'Cool Cucumber', 'Spring Water'],
    hoverImageUrl: BOTANICAL_ICE_IMAGE,
  },
  {
    id: 'saffron-bloom',
    name: 'Saffron Bloom',
    subtitle: 'KASHMIRI SAFFRON & KOKUM',
    price: 199,
    originalPrice: 249,
    rating: 5,
    volume: '330ml',
    volumeOptions: DEFAULT_VOLUME_OPTIONS,
    abvOrStyle: 'No Carbonated · No Caffeine',
    variant: 'saffron',
    topColor: '#E5B24C',
    accentColor: '#C47E22',
    description:
      'Hand-harvested Pampore saffron strands and coastal kokum folded into bright lemon juice for an unmistakably Indian floral tonic.',
    ingredients: ['Pampore Saffron', 'Coastal Kokum', 'Pressed Lemon', 'Spring Water'],
    hoverImageUrl: HERO_IMAGE,
  },
  {
    id: 'lotus-breeze',
    name: 'Lotus Breeze',
    subtitle: 'SACRED LOTUS & WHITE PEACH',
    price: 169,
    originalPrice: 219,
    rating: 5,
    volume: '330ml',
    volumeOptions: DEFAULT_VOLUME_OPTIONS,
    abvOrStyle: 'No Carbonated · No Caffeine',
    variant: 'lotus',
    topColor: '#F0A485',
    accentColor: '#D46E4E',
    description:
      'Soft pink lotus petals and juicy white peach nectar steeped with tangy citrus—designed for calm, caffeine-free focus.',
    ingredients: ['Lotus Petal Infusion', 'White Peach', 'Fresh Lemon', 'Spring Water'],
    hoverImageUrl: HANDS_CLINKING_IMAGE,
  },
  {
    id: 'twilight-pea',
    name: 'Twilight Pea',
    subtitle: 'BLUE PEA & LEMONGRASS',
    price: 179,
    originalPrice: 229,
    rating: 5,
    volume: '330ml',
    volumeOptions: DEFAULT_VOLUME_OPTIONS,
    abvOrStyle: 'No Carbonated · No Caffeine',
    variant: 'bluepea',
    topColor: '#9BB4DF',
    accentColor: '#5B76B4',
    description:
      'Vibrant violet-blue butterfly pea blooms paired with fragrant lemongrass stalks and bright Indian lime.',
    ingredients: ['Blue Pea Blossoms', 'Fresh Lemongrass', 'Pressed Lime', 'Spring Water'],
    hoverImageUrl: LEMON_LAVENDER_IMAGE,
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    author: 'Ananya R.',
    rating: 5,
    quote:
      'Bloomonade changed my afternoon routine. No carbonation and zero caffeine means I get real floral calm and crisp lemon flavour without any jitters or bloat.',
    canVariant: 'marigold',
    canAccent: '#E18850',
  },
  {
    id: 't2',
    author: 'Rohan Kulkarni',
    rating: 5,
    quote:
      'Finally a premium Indian lemonade crafted with real flowers! Sunny Chamomile and Jasmine Mist taste like a quiet garden in a glass—pure Pause. Pour. Peace.',
    canVariant: 'chamomile',
    canAccent: '#E7D84B',
  },
  {
    id: 't3',
    author: 'Meera Nair',
    rating: 5,
    quote:
      'I discovered Bloomonade in Bengaluru a few months ago and now keep Rose Meadow chilled every day. Subtle, naturally floral, and endlessly soothing.',
    canVariant: 'jasmine',
    canAccent: '#B5D3CC',
  },
  {
    id: 't4',
    author: 'Kabir Sharma',
    rating: 5,
    quote:
      'Lavender Calm and Crimson Hibiscus completely replaced sugary fizzy sodas in our home. Love that they are non-carbonated and crafted right here in India.',
    canVariant: 'rose',
    canAccent: '#DF9DA3',
  },
  {
    id: 't5',
    author: 'Diya Menon',
    rating: 5,
    quote:
      'The Kannauj rose and Kashmiri saffron notes feel so thoughtful and authentic. Every pour feels like an intentional five-minute pause in a busy day.',
    canVariant: 'lavender',
    canAccent: '#C4B3D4',
  },
  {
    id: 't6',
    author: 'Aarav Patel',
    rating: 5,
    quote:
      'Ordered the mixed discovery box for a weekend brunch in Mumbai and every guest asked about Bloomonade. Saffron Bloom and Marigold Sunset stole the table.',
    canVariant: 'saffron',
    canAccent: '#E5B24C',
  },
];
