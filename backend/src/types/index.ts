export interface ApiResponse<T = unknown> {
  status: 'success' | 'error'
  message?: string
  data?: T
  errors?: Record<string, string>[]
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ProductDTO {
  id: string
  variant: string
  name: string
  subtitle: string
  price: number
  originalPrice: number
  rating: number
  defaultVolume: string
  volumeOptions: Array<{
    value: string
    label: string
    priceMultiplier: number
  }>
  abvOrStyle: string
  description: string
  ingredients: string[]
  hsnCode?: string
  gstRate?: number
  stock?: number
  isActive?: boolean
  images: Array<{
    imageUrl: string
    role: 'cover' | 'gallery'
    altText?: string
    sortOrder: number
  }>
}

export interface PincodeZoneDTO {
  id: string
  pincodePrefix: string
  zone: 'metro' | 'non-metro' | 'unserviceable'
  regionLabel: string
  deliveryFee: number
  estimatedDelivery: string
  isActive: boolean
}

export interface CheckPincodeResult {
  valid: boolean
  available: boolean
  pincode: string
  zone?: string
  regionLabel?: string
  deliveryFee?: number
  estimatedDelivery?: string
  message: string
}
