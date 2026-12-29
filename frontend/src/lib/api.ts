/**
 * Bloomonade frontend API client
 *
 * Typed fetch wrapper for the Bloomonade backend (Express 4 + TypeScript).
 * All money amounts from the backend are in paise (₹149 = 14900).
 * Helpers toPaise / toRupees convert between frontend rupees and backend paise.
 *
 * Base URL comes from VITE_API_BASE_URL (defaults to http://localhost:3000).
 */

export interface ApiResponse<T = unknown> {
  status: 'success' | 'error';
  message?: string;
  data?: T;
  errors?: Record<string, string>[];
}

/** Canonical product returned by GET /api/products and GET /api/products/:variant */
export interface ProductDTO {
  id: string;
  variant: string;
  name: string;
  subtitle: string;
  price: number; // paise
  originalPrice: number; // paise
  rating: number;
  defaultVolume: string;
  volumeOptions: Array<{
    value: string;
    label: string;
    priceMultiplier: number;
  }>;
  abvOrStyle: string;
  description: string;
  ingredients: string[];
  hsnCode?: string;
  gstRate?: number;
  stock?: number;
  isActive?: boolean;
  images: Array<{
    imageUrl: string;
    role: 'cover' | 'gallery';
    altText?: string;
    sortOrder: number;
  }>;
}

/** Result of GET /api/pincode/check?pincode= */
export interface CheckPincodeResult {
  valid: boolean;
  available: boolean;
  pincode: string;
  zone?: 'metro' | 'non-metro' | 'unserviceable';
  regionLabel?: string;
  deliveryFee?: number; // paise
  estimatedDelivery?: string;
  message: string;
}

/** Item sent in POST /api/orders body */
export interface CartItemInput {
  productId: string;
  variant: string;
  packOption: string;
  packSize: number;
  volumeValue: string;
  volumeLabel: string;
  volumeMultiplier: number;
  quantity: number;
}

/** Body of POST /api/orders */
export interface CheckoutInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  billingAddress: Record<string, unknown>;
  shippingAddress: Record<string, unknown>;
  items: CartItemInput[];
  otpToken: string;
  notes?: string;
  placeOfSupply?: string;
  customerGstn?: string;
}

/** Success data of POST /api/orders */
export interface CheckoutResult {
  orderId: string;
  orderNumber: string;
  total: number; // paise
  paymentStatus: string;
  status: string;
}

/** Success data of POST /api/orders/:id/payment */
export interface RazorpayOrderResult {
  razorpayOrderId: string;
  amount: number; // paise
  currency: string;
  keyId: string;
}

/** Success data of GET /api/orders/:id/status */
export interface OrderStatus {
  orderId: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: number; // paise
  estimatedDelivery: string | null;
  createdAt: string;
}

/** Invoice metadata from GET /api/invoices/:orderId */
export interface InvoiceResult {
  invoiceId: string;
  invoiceNumber: string;
  pdfUrl: string;
}

/** Result of POST /api/contact */
export interface ContactResult {
  referenceId: string;
  name: string;
  email: string;
  topic: string;
  messagePreview: string;
}

/** Result of POST /api/pr/apply */
export interface PRResult {
  referenceId: string;
  creatorName: string;
  creatorEmail: string;
  status: string;
}

/** Body of POST /api/reviews */
export interface SubmitReviewInput {
  productId: string;
  variant: string;
  reviewerName: string;
  rating: number;
  comment: string;
}

/** A single review returned by GET /api/reviews */
export interface ReviewItem {
  id: string;
  productId: string;
  variant: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

/** Paginated review list from GET /api/reviews */
export interface PaginatedReviews {
  reviews: ReviewItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Query params for GET /api/reviews */
export interface ListReviewsParams {
  productId?: string;
  rating?: number;
  sortBy?: 'recent' | 'highest' | 'lowest';
  page?: number;
  limit?: number;
}

/** Thrown when the backend returns a non-ok response. */
export class ApiError extends Error {
  public status: number;
  public errors?: Record<string, string>[];

  constructor(status: number, message: string, errors?: Record<string, string>[]) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

/**
 * Convert rupees to paise for backend/Razorpay calls.
 * ₹149.99 → 14999
 */
export function toPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/**
 * Convert paise to rupees for display.
 * 14999 → 149.99
 */
export function toRupees(paise: number): number {
  return paise / 100;
}

/** Health check response from GET /api/health (bare object, no data wrapper). */
export interface HealthResult {
  status: string;
  service: string;
  timestamp: string;
}

/**
 * GET /api/health — connectivity smoke test.
 *
 * Note: /api/health returns a bare { status, service, timestamp } object,
 * not the standard { status, data } ApiResponse envelope, so it fetches
 * directly instead of going through apiRequest.
 */
export async function health(): Promise<HealthResult> {
  const url = `${BASE_URL}/api/health`;
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    throw new ApiError(response.status, `Health check failed: ${response.status}`);
  }

  return (await response.json()) as HealthResult;
}

/**
 * Low-level fetch wrapper. Centralises URL building, headers,
 * JSON parsing, and error handling. Returns the `data` field of the
 * ApiResponse (throws if the backend omits it on a 2xx response).
 *
 * @param path   API path, e.g. '/api/products'
 * @param options fetch init (method, body, etc.)
 * @returns parsed JSON `data` field
 */
async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) ?? {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') ?? '';
  let raw: unknown;
  if (contentType.includes('application/json')) {
    raw = await response.json();
  } else {
    raw = await response.text();
  }

  const payload = raw as ApiResponse<T> & { message?: string; errors?: Record<string, string>[] };

  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload.message ?? `Request failed: ${response.status}`,
      payload.errors
    );
  }

  if (payload.data === undefined) {
    throw new ApiError(500, 'Unexpected empty response from server');
  }

  return payload.data as T;
}

/* ------------------------------------------------------------------ */
/* Products                                                           */
/* ------------------------------------------------------------------ */

/** GET /api/products → ProductDTO[] */
export async function getProducts(): Promise<ProductDTO[]> {
  return apiRequest<ProductDTO[]>('/api/products');
}

/** GET /api/products/:variant → ProductDTO */
export async function getProduct(variant: string): Promise<ProductDTO> {
  return apiRequest<ProductDTO>(`/api/products/${encodeURIComponent(variant)}`);
}

/* ------------------------------------------------------------------ */
/* Pincode                                                            */
/* ------------------------------------------------------------------ */

/**
 * GET /api/pincode/check?pincode= → CheckPincodeResult
 *
 * Note: the backend returns HTTP 200 when available and HTTP 400 when
 * unavailable, but both include a valid `data` payload, so we fetch
 * directly instead of going through `apiRequest` (which throws on 4xx).
 */
export async function checkPincode(pincode: string): Promise<CheckPincodeResult> {
  const url = `${BASE_URL}/api/pincode/check?pincode=${encodeURIComponent(pincode)}`;
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
  });

  const contentType = response.headers.get('content-type') ?? '';
  let payload: unknown;
  if (contentType.includes('application/json')) {
    payload = await response.json();
  } else {
    payload = await response.text();
  }

  const data = (payload as ApiResponse<CheckPincodeResult> & { message?: string }).data;

  // 400 with data = backend says pincode is valid but not serviceable
  if (response.status === 400 && data) {
    return data as CheckPincodeResult;
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      (payload as { message?: string }).message ?? `Pincode check failed: ${response.status}`
    );
  }

  if (data === undefined) {
    throw new ApiError(500, 'Unexpected empty response from server');
  }

  return data as CheckPincodeResult;
}

/* ------------------------------------------------------------------ */
/* OTP (auth)                                                         */
/* ------------------------------------------------------------------ */

/** POST /api/auth/send-otp → { message, maskedEmail } */
export async function sendOtp(email: string): Promise<{
  message: string;
  maskedEmail: string;
}> {
  return apiRequest<{ message: string; maskedEmail: string }>('/api/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

/** POST /api/auth/verify-otp → { verified, token } */
export async function verifyOtp(email: string, otp: string): Promise<{
  verified: boolean;
  token: string;
}> {
  return apiRequest<{ verified: boolean; token: string }>('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ email, otp }),
  });
}

/* ------------------------------------------------------------------ */
/* Orders                                                             */
/* ------------------------------------------------------------------ */

/** POST /api/orders → { orderId, orderNumber, total, paymentStatus, status } */
export async function placeOrder(input: CheckoutInput): Promise<CheckoutResult> {
  return apiRequest<CheckoutResult>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/**
 * POST /api/orders/:id/payment → { razorpayOrderId, amount, currency, keyId }
 * @param amountPaise amount in paise (frontend rupees × 100)
 */
export async function createRazorpayOrder(
  orderId: string,
  amountPaise: number,
  receipt?: string
): Promise<RazorpayOrderResult> {
  return apiRequest<RazorpayOrderResult>(
    `/api/orders/${encodeURIComponent(orderId)}/payment`,
    {
      method: 'POST',
      body: JSON.stringify({ amount: amountPaise, receipt }),
    }
  );
}

/** GET /api/orders/:id/status → order tracking data (total in paise) */
export async function trackOrder(id: string): Promise<OrderStatus> {
  return apiRequest<OrderStatus>(
    `/api/orders/${encodeURIComponent(id)}/status`
  );
}

/* ------------------------------------------------------------------ */
/* Invoices                                                           */
/* ------------------------------------------------------------------ */

/** GET /api/invoices/:orderId → { invoice } with pdfUrl */
export async function getInvoice(orderId: string): Promise<InvoiceResult> {
  const { invoice } = await apiRequest<{ invoice: InvoiceResult }>(
    `/api/invoices/${encodeURIComponent(orderId)}`
  );
  return invoice;
}

/** Build the download URL for an invoice PDF (302 redirect on backend). */
export function downloadInvoiceUrl(orderId: string): string {
  return `${BASE_URL}/api/invoices/${encodeURIComponent(orderId)}/download`;
}

/* ------------------------------------------------------------------ */
/* Reviews                                                            */
/* ------------------------------------------------------------------ */

/** POST /api/reviews → { review } */
export async function submitReview(input: SubmitReviewInput): Promise<ReviewItem> {
  return apiRequest<{ review: ReviewItem }>('/api/reviews', {
    method: 'POST',
    body: JSON.stringify(input),
  }).then((r) => r.review);
}

/**
 * GET /api/reviews?productId=&rating=&sortBy=&page=&limit=
 * → paginated { reviews, page, limit, total, totalPages }
 */
export async function listReviews(params: ListReviewsParams): Promise<PaginatedReviews> {
  const search = new URLSearchParams();
  if (params.productId) search.set('productId', params.productId);
  if (params.rating !== undefined) search.set('rating', String(params.rating));
  if (params.sortBy) search.set('sortBy', params.sortBy);
  if (params.page !== undefined) search.set('page', String(params.page));
  if (params.limit !== undefined) search.set('limit', String(params.limit));

  return apiRequest<PaginatedReviews>(`/api/reviews?${search.toString()}`);
}

/* ------------------------------------------------------------------ */
/* Contact                                                            */
/* ------------------------------------------------------------------ */

/** POST /api/contact → { referenceId, name, email, topic, messagePreview } */
export async function submitContact(input: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): Promise<ContactResult> {
  return apiRequest<ContactResult>('/api/contact', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/** GET /api/contact/:referenceId → { contact } */
export async function getContact(referenceId: string): Promise<{
  referenceId: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}> {
  return apiRequest<{
    referenceId: string;
    name: string;
    email: string;
    topic: string;
    message: string;
    createdAt: string;
  }>(`/api/contact/${encodeURIComponent(referenceId)}`);
}

/* ------------------------------------------------------------------ */
/* PR / creator application                                           */
/* ------------------------------------------------------------------ */

/** POST /api/apply → { referenceId, creatorName, creatorEmail, status } */
export async function submitPrApplication(input: {
  creatorName: string;
  creatorEmail: string;
  creatorPhone?: string;
  socialMediaHandles?: Record<string, string>;
  followerCount?: number;
  category?: string;
  message: string;
}): Promise<PRResult> {
  return apiRequest<PRResult>('/api/apply', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
