import { API_BASE_URL } from '@/lib/auth-client.ts'
import locomotiveImg from '@/assets/Products/locomotive.png'
import upsImg from '@/assets/Products/UPS.png'
import inverterImg from '@/assets/Products/Inverter.png'
import inverterBatteryImg from '@/assets/Products/Inverter battery.png'
import solarImg from '@/assets/Products/solar.png'
import industrialImg from '@/assets/Products/industrial.png'
import liftImg from '@/assets/Products/Lift.png'
import gensetImg from '@/assets/Products/genset.png'

export type AvailabilityStatus = 'In Stock' | 'Out of Stock' | 'Pre Order'
export type BadgeTone = 'red' | 'dark'

export interface ProductBadge {
  label: string
  tone: BadgeTone
}

export interface ProductRecord {
  id: string
  name: string
  category: string
  brand: string
  availability: AvailabilityStatus
  price: number
  image: string
  galleryImages: string[]
  badge: ProductBadge | null
  popularity: number
  fitment: string
  warranty: string
  serviceNote: string
  priceNote: string
  shortDescription: string
  description: string
  tags: string
  reviewCount: number
  averageRating: number
  isFeatured: boolean
  featuredOrder: number
  createdAt: string
  updatedAt: string
}

export interface ProductReviewRecord {
  id: string
  productId: string
  userId: string
  userName: string
  rating: number
  comment: string
  createdAt: string
}

export interface ProductDetailResponse {
  product: ProductRecord
  reviews: ProductReviewRecord[]
  relatedProducts: ProductRecord[]
  navigation: {
    prevId: string | null
    nextId: string | null
  }
}

export interface ProductPayload {
  id?: string
  name: string
  category: string
  brand: string
  availability: AvailabilityStatus
  price: number
  image: string
  galleryImages: string[]
  badgeLabel: string
  badgeTone: BadgeTone
  popularity: number
  fitment: string
  warranty: string
  serviceNote: string
  priceNote: string
  shortDescription: string
  description: string
  tags: string
  isFeatured: boolean
  featuredOrder: number
}

export const PRODUCT_CATEGORIES = [
  { id: 'car', label: 'Car' },
  { id: 'bike', label: 'Bike' },
  { id: 'autorickshaw', label: 'E-Rickshaw' },
  { id: 'inverter', label: 'Inverter' },
  { id: 'solar', label: 'Solar' },
  { id: 'lift', label: 'Lift' },
  { id: 'inverter-ups', label: 'UPS' },
  { id: 'generator', label: 'Generator' },
] as const

export const PRODUCT_BRANDS = [
  'Exide',
  'SF Batteries',
  'Amaron',
  'Luminous',
  'Others',
] as const

export const PRODUCT_AVAILABILITY: readonly AvailabilityStatus[] = [
  'In Stock',
  'Out of Stock',
  'Pre Order',
]

export const PRODUCT_IMAGE_PRESETS = [
  { key: 'locomotive', label: 'Car / Auto', src: locomotiveImg },
  { key: 'ups', label: 'Bike / UPS', src: upsImg },
  { key: 'inverter', label: 'Inverter Unit', src: inverterImg },
  { key: 'inverter-battery', label: 'Tubular Battery', src: inverterBatteryImg },
  { key: 'solar', label: 'Solar Battery', src: solarImg },
  { key: 'industrial', label: 'E-Rickshaw / Industrial', src: industrialImg },
  { key: 'lift', label: 'Lift Backup', src: liftImg },
  { key: 'genset', label: 'Generator Battery', src: gensetImg },
] as const

const IMAGE_PRESET_MAP = new Map<string, string>(
  PRODUCT_IMAGE_PRESETS.map((item) => [item.key, item.src])
)

export const resolveProductImage = (image: string): string => {
  const trimmed = image.trim()
  const mapped = IMAGE_PRESET_MAP.get(trimmed)
  if (mapped) return mapped

  if (/^\/uploads\/products\/[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/i.test(trimmed)) {
    return API_BASE_URL ? `${API_BASE_URL}${trimmed}` : trimmed
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }

  return locomotiveImg
}

export const formatInr = (amount: number): string =>
  `₹${Number(amount).toLocaleString('en-IN')}`

export const getCategoryLabel = (categoryId: string): string =>
  PRODUCT_CATEGORIES.find((c) => c.id === categoryId)?.label ?? categoryId

interface ProductsListResponse {
  success: boolean
  products?: ProductRecord[]
  message?: string
}

interface ProductItemResponse {
  success: boolean
  product?: ProductRecord
  message?: string
}

export const fetchProducts = async (): Promise<ProductRecord[]> => {
  const res = await fetch(`${API_BASE_URL}/api/products`)
  const data = (await res.json()) as ProductsListResponse
  if (!res.ok || !data.success || !data.products) {
    throw new Error(data.message || 'Unable to load products.')
  }
  return data.products
}

export const fetchFeaturedProducts = async (): Promise<ProductRecord[]> => {
  const res = await fetch(`${API_BASE_URL}/api/products/featured`)
  const data = (await res.json()) as ProductsListResponse
  if (!res.ok || !data.success || !data.products) {
    throw new Error(data.message || 'Unable to load featured products.')
  }
  return data.products
}

export const fetchProductDetail = async (id: string): Promise<ProductDetailResponse> => {
  const res = await fetch(`${API_BASE_URL}/api/products/${encodeURIComponent(id)}`)
  const data = (await res.json()) as Partial<ProductDetailResponse> & {
    success?: boolean
    message?: string
  }
  if (!res.ok || !data.success || !data.product) {
    throw new Error(data.message || 'Product not found.')
  }
  return {
    product: data.product,
    reviews: data.reviews ?? [],
    relatedProducts: data.relatedProducts ?? [],
    navigation: data.navigation ?? { prevId: null, nextId: null },
  }
}

export const submitProductReview = async (
  productId: string,
  payload: { rating: number; comment: string }
): Promise<{
  reviews: ProductReviewRecord[]
  reviewCount: number
  averageRating: number
}> => {
  const res = await fetch(`${API_BASE_URL}/api/products/${encodeURIComponent(productId)}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })
  const data = (await res.json()) as {
    success?: boolean
    reviews?: ProductReviewRecord[]
    reviewCount?: number
    averageRating?: number
    message?: string
  }
  if (!res.ok || !data.success || !data.reviews) {
    throw new Error(data.message || 'Unable to submit review.')
  }
  return {
    reviews: data.reviews,
    reviewCount: Number(data.reviewCount ?? data.reviews.length),
    averageRating: Number(data.averageRating ?? 0),
  }
}

export const fetchAdminProducts = async (): Promise<ProductRecord[]> => {
  const res = await fetch(`${API_BASE_URL}/api/admin/products`, {
    credentials: 'include',
  })
  const data = (await res.json()) as ProductsListResponse
  if (!res.ok || !data.success || !data.products) {
    throw new Error(data.message || 'Unable to load admin products.')
  }
  return data.products
}

export const createAdminProduct = async (payload: ProductPayload): Promise<ProductRecord> => {
  const res = await fetch(`${API_BASE_URL}/api/admin/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })
  const data = (await res.json()) as ProductItemResponse
  if (!res.ok || !data.success || !data.product) {
    throw new Error(data.message || 'Failed to add product.')
  }
  return data.product
}

export const updateAdminProduct = async (
  id: string,
  payload: Partial<ProductPayload>
): Promise<ProductRecord> => {
  const res = await fetch(`${API_BASE_URL}/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })
  const data = (await res.json()) as ProductItemResponse
  if (!res.ok || !data.success || !data.product) {
    throw new Error(data.message || 'Failed to update product.')
  }
  return data.product
}

export const toggleAdminProductFeatured = async (
  id: string,
  isFeatured: boolean,
  featuredOrder?: number
): Promise<ProductRecord> => {
  const res = await fetch(
    `${API_BASE_URL}/api/admin/products/${encodeURIComponent(id)}/featured`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(
        featuredOrder === undefined ? { isFeatured } : { isFeatured, featuredOrder }
      ),
    }
  )
  const data = (await res.json()) as ProductItemResponse
  if (!res.ok || !data.success || !data.product) {
    throw new Error(data.message || 'Failed to update featured status.')
  }
  return data.product
}

export const uploadAdminProductImage = async (file: File): Promise<string> => {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Please choose a PNG, JPG, or WebP image file.')
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be 5 MB or smaller.')
  }

  const res = await fetch(`${API_BASE_URL}/api/admin/products/upload-image`, {
    method: 'POST',
    headers: {
      'Content-Type': file.type,
    },
    credentials: 'include',
    body: file,
  })
  const data = (await res.json()) as { success?: boolean; imageUrl?: string; message?: string }
  if (!res.ok || !data.success || !data.imageUrl) {
    throw new Error(data.message || 'Failed to upload image.')
  }
  return data.imageUrl
}

export const deleteAdminProduct = async (id: string): Promise<void> => {
  const res = await fetch(`${API_BASE_URL}/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  const data = (await res.json()) as { success?: boolean; message?: string }
  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Failed to delete product.')
  }
}
