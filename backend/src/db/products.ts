import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/db.js'
import { isLocalUploadedProductImage } from '../config/uploads.js'

export type AvailabilityStatus = 'In Stock' | 'Out of Stock' | 'Pre Order'
export type BadgeTone = 'red' | 'dark'

export const PRODUCT_IMAGE_PRESETS = [
  'locomotive',
  'ups',
  'inverter',
  'inverter-battery',
  'solar',
  'industrial',
  'lift',
  'genset',
] as const

export const VALID_AVAILABILITY: readonly AvailabilityStatus[] = [
  'In Stock',
  'Out of Stock',
  'Pre Order',
]

export const VALID_BADGE_TONES: readonly BadgeTone[] = ['red', 'dark']

export interface ProductRecord {
  id: string
  name: string
  category: string
  brand: string
  availability: AvailabilityStatus
  price: number
  image: string
  badge: {
    label: string
    tone: BadgeTone
  } | null
  popularity: number
  fitment: string
  warranty: string
  serviceNote: string
  priceNote: string
  isFeatured: boolean
  featuredOrder: number
  createdAt: string
  updatedAt: string
}

export interface ProductRow extends RowDataPacket {
  id: string
  name: string
  category: string
  brand: string
  availability: AvailabilityStatus
  price: number
  image: string
  badge_label: string | null
  badge_tone: BadgeTone | null
  popularity: number
  fitment: string
  warranty: string
  service_note: string
  price_note: string
  is_featured: number | boolean
  featured_order: number
  created_at: Date | string
  updated_at: Date | string
}

export const mapProductRow = (row: ProductRow): ProductRecord => ({
  id: row.id,
  name: row.name,
  category: row.category,
  brand: row.brand,
  availability: row.availability,
  price: Number(row.price),
  image: row.image,
  badge:
    row.badge_label && row.badge_tone
      ? {
          label: row.badge_label,
          tone: row.badge_tone,
        }
      : null,
  popularity: Number(row.popularity),
  fitment: row.fitment || '',
  warranty: row.warranty || '',
  serviceNote: row.service_note || '',
  priceNote: row.price_note || '',
  isFeatured: Boolean(row.is_featured),
  featuredOrder: Number(row.featured_order),
  createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
})

export const slugifyProductId = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)

export const isValidProductImage = (value: string): boolean => {
  const trimmed = value.trim()
  if ((PRODUCT_IMAGE_PRESETS as readonly string[]).includes(trimmed)) {
    return true
  }

  if (isLocalUploadedProductImage(trimmed)) {
    return true
  }

  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export interface ValidatedProductInput {
  id?: string
  name: string
  category: string
  brand: string
  availability: AvailabilityStatus
  price: number
  image: string
  badgeLabel: string | null
  badgeTone: BadgeTone | null
  popularity: number
  fitment: string
  warranty: string
  serviceNote: string
  priceNote: string
  isFeatured: boolean
  featuredOrder: number
}

export const validateProductInput = (
  raw: unknown,
  options: { requireAll: boolean }
): { ok: true; data: Partial<ValidatedProductInput> } | { ok: false; message: string } => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, message: 'Invalid product payload.' }
  }

  const body = raw as Record<string, unknown>
  const data: Partial<ValidatedProductInput> = {}

  if ('id' in body && body.id !== undefined && body.id !== '') {
    if (typeof body.id !== 'string') {
      return { ok: false, message: 'Product ID must be a string.' }
    }
    const slug = slugifyProductId(body.id)
    if (slug.length < 2) {
      return { ok: false, message: 'Product ID must contain at least 2 letters or numbers.' }
    }
    data.id = slug
  }

  if (options.requireAll || 'name' in body) {
    if (typeof body.name !== 'string' || body.name.trim().length < 2 || body.name.trim().length > 160) {
      return { ok: false, message: 'Product name must be between 2 and 160 characters.' }
    }
    data.name = body.name.trim()
  }

  if (options.requireAll || 'category' in body) {
    if (
      typeof body.category !== 'string' ||
      body.category.trim().length < 2 ||
      body.category.trim().length > 64
    ) {
      return { ok: false, message: 'Category must be between 2 and 64 characters.' }
    }
    data.category = slugifyProductId(body.category)
  }

  if (options.requireAll || 'brand' in body) {
    if (typeof body.brand !== 'string' || body.brand.trim().length < 1 || body.brand.trim().length > 80) {
      return { ok: false, message: 'Brand must be between 1 and 80 characters.' }
    }
    data.brand = body.brand.trim()
  }

  if (options.requireAll || 'availability' in body) {
    const val = body.availability ?? 'In Stock'
    if (typeof val !== 'string' || !VALID_AVAILABILITY.includes(val as AvailabilityStatus)) {
      return { ok: false, message: 'Availability must be In Stock, Out of Stock, or Pre Order.' }
    }
    data.availability = val as AvailabilityStatus
  }

  if (options.requireAll || 'price' in body) {
    const num = Number(body.price)
    if (!Number.isFinite(num) || num < 0 || num > 10_000_000 || !Number.isInteger(num)) {
      return { ok: false, message: 'Price must be a whole number between 0 and 10,000,000.' }
    }
    data.price = num
  }

  if (options.requireAll || 'image' in body) {
    const img = typeof body.image === 'string' && body.image.trim() ? body.image.trim() : 'locomotive'
    if (img.length > 512 || !isValidProductImage(img)) {
      return {
        ok: false,
        message: 'Image must be an uploaded product image, preset key, or http/https URL.',
      }
    }
    data.image = img
  }

  if ('badge' in body || 'badgeLabel' in body || 'badgeTone' in body) {
    const badgeObj =
      body.badge && typeof body.badge === 'object' && !Array.isArray(body.badge)
        ? (body.badge as Record<string, unknown>)
        : null
    const rawLabel = badgeObj ? badgeObj.label : body.badgeLabel
    const rawTone = badgeObj ? badgeObj.tone : body.badgeTone

    if (rawLabel === null || rawLabel === undefined || rawLabel === '') {
      data.badgeLabel = null
      data.badgeTone = null
    } else if (typeof rawLabel === 'string' && rawLabel.trim().length <= 48) {
      const tone = typeof rawTone === 'string' ? rawTone : 'red'
      if (!VALID_BADGE_TONES.includes(tone as BadgeTone)) {
        return { ok: false, message: 'Badge tone must be "red" or "dark".' }
      }
      data.badgeLabel = rawLabel.trim()
      data.badgeTone = tone as BadgeTone
    } else {
      return { ok: false, message: 'Badge label must be 48 characters or fewer.' }
    }
  }

  if ('popularity' in body) {
    const pop = Number(body.popularity)
    if (!Number.isFinite(pop) || !Number.isInteger(pop) || pop < 0 || pop > 100000) {
      return { ok: false, message: 'Popularity must be a whole number between 0 and 100000.' }
    }
    data.popularity = pop
  } else if (options.requireAll) {
    data.popularity = 0
  }

  const textFields: Array<{ key: 'fitment' | 'warranty' | 'serviceNote' | 'priceNote'; max: number; label: string }> = [
    { key: 'fitment', max: 160, label: 'Fitment' },
    { key: 'warranty', max: 120, label: 'Warranty' },
    { key: 'serviceNote', max: 120, label: 'Service note' },
    { key: 'priceNote', max: 120, label: 'Price note' },
  ]

  for (const field of textFields) {
    if (field.key in body) {
      const value = body[field.key] ?? ''
      if (typeof value !== 'string' || value.trim().length > field.max) {
        return { ok: false, message: `${field.label} must be ${field.max} characters or fewer.` }
      }
      data[field.key] = value.trim()
    } else if (options.requireAll) {
      data[field.key] = ''
    }
  }

  if ('isFeatured' in body) {
    if (typeof body.isFeatured !== 'boolean') {
      return { ok: false, message: 'isFeatured must be a boolean.' }
    }
    data.isFeatured = body.isFeatured
  } else if (options.requireAll) {
    data.isFeatured = false
  }

  if ('featuredOrder' in body) {
    const order = Number(body.featuredOrder)
    if (!Number.isFinite(order) || !Number.isInteger(order) || order < 0 || order > 1000) {
      return { ok: false, message: 'Featured order must be a whole number between 0 and 1000.' }
    }
    data.featuredOrder = order
  } else if (options.requireAll) {
    data.featuredOrder = 0
  }

  return { ok: true, data }
}

const INITIAL_PRODUCTS: ValidatedProductInput[] = [
  {
    id: 'exide-mileage-red-35ah',
    name: 'Exide Mileage Red 35Ah',
    category: 'car',
    brand: 'Exide',
    availability: 'In Stock',
    price: 4850,
    image: 'locomotive',
    badgeLabel: 'Featured',
    badgeTone: 'red',
    popularity: 10,
    fitment: 'Best for Swift, i20 & Baleno',
    warranty: '55 Months Total Warranty',
    serviceNote: 'Free 30-Min Doorstep Fitting',
    priceNote: 'With old battery swap',
    isFeatured: true,
    featuredOrder: 1,
  },
  {
    id: 'exide-inva-tubular-150ah',
    name: 'Exide Inva Tubular 150Ah',
    category: 'inverter',
    brand: 'Exide',
    availability: 'In Stock',
    price: 13900,
    image: 'inverter-battery',
    badgeLabel: null,
    badgeTone: null,
    popularity: 9,
    fitment: 'Best for Homes, Villas & Offices',
    warranty: '60 Months Total Warranty',
    serviceNote: 'Free Same-Day Installation',
    priceNote: 'With old battery swap',
    isFeatured: true,
    featuredOrder: 2,
  },
  {
    id: 'exide-inverterz-star-1125va',
    name: 'Exide Inverterz Star 1125VA',
    category: 'inverter-ups',
    brand: 'Exide',
    availability: 'In Stock',
    price: 6450,
    image: 'inverter',
    badgeLabel: 'Popular',
    badgeTone: 'red',
    popularity: 8,
    fitment: 'Best for 2–3 BHK Power Backup',
    warranty: '24 Months Manufacturer Warranty',
    serviceNote: 'Free Setup & Load Testing',
    priceNote: 'Pure sine wave digital UPS',
    isFeatured: true,
    featuredOrder: 3,
  },
  {
    id: 'exide-mileage-car-battery',
    name: 'Exide Mileage Car Battery',
    category: 'car',
    brand: 'Exide',
    availability: 'In Stock',
    price: 4950,
    image: 'locomotive',
    badgeLabel: 'Best Seller',
    badgeTone: 'red',
    popularity: 7,
    fitment: 'Best for Hatchbacks & Sedans',
    warranty: '55 Months Total Warranty',
    serviceNote: 'Free 30-Min Doorstep Fitting',
    priceNote: 'With old battery swap',
    isFeatured: false,
    featuredOrder: 0,
  },
  {
    id: 'exide-xplore-bike-battery',
    name: 'Exide Xplore Bike Battery',
    category: 'bike',
    brand: 'Exide',
    availability: 'In Stock',
    price: 1850,
    image: 'ups',
    badgeLabel: 'New',
    badgeTone: 'dark',
    popularity: 6,
    fitment: 'Best for Commuter & Sports Bikes',
    warranty: '48 Months Total Warranty',
    serviceNote: 'Zero-Maintenance AGM Seal',
    priceNote: 'Inclusive of fitting',
    isFeatured: false,
    featuredOrder: 0,
  },
  {
    id: 'sf-batteries-car-pro',
    name: 'SF Sonic Automotive Battery',
    category: 'car',
    brand: 'SF Batteries',
    availability: 'In Stock',
    price: 4450,
    image: 'locomotive',
    badgeLabel: null,
    badgeTone: null,
    popularity: 5,
    fitment: 'Best for Compact & Sedan Cars',
    warranty: '48 Months Total Warranty',
    serviceNote: 'Quick Store Installation',
    priceNote: 'With old battery swap',
    isFeatured: false,
    featuredOrder: 0,
  },
  {
    id: 'exide-erickshaw-heavy',
    name: 'Exide E-Rickshaw Heavy Duty',
    category: 'autorickshaw',
    brand: 'Exide',
    availability: 'In Stock',
    price: 8200,
    image: 'industrial',
    badgeLabel: null,
    badgeTone: null,
    popularity: 4,
    fitment: 'Best for E-Rickshaw & 3-Wheelers',
    warranty: '18 Months Warranty',
    serviceNote: 'High-Cycle Tubular Plates',
    priceNote: 'Per battery unit',
    isFeatured: false,
    featuredOrder: 0,
  },
  {
    id: 'exide-solar-tubular-battery',
    name: 'Exide Solar Battery 150Ah',
    category: 'solar',
    brand: 'Exide',
    availability: 'In Stock',
    price: 14200,
    image: 'solar',
    badgeLabel: null,
    badgeTone: null,
    popularity: 3,
    fitment: 'Best for Solar Hybrid Systems',
    warranty: '60 Months Total Warranty',
    serviceNote: 'Deep-Cycle C10 Rated',
    priceNote: 'Free delivery & check',
    isFeatured: false,
    featuredOrder: 0,
  },
  {
    id: 'exide-lift-backup-system',
    name: 'Exide Lift Backup Battery',
    category: 'lift',
    brand: 'Exide',
    availability: 'Pre Order',
    price: 11500,
    image: 'lift',
    badgeLabel: null,
    badgeTone: null,
    popularity: 2,
    fitment: 'Best for Residential & Office Lifts',
    warranty: '36 Months Total Warranty',
    serviceNote: 'On-Site Load Verification',
    priceNote: 'Commercial quote available',
    isFeatured: false,
    featuredOrder: 0,
  },
  {
    id: 'exide-genset-power-battery',
    name: 'Exide Genset Power Battery',
    category: 'generator',
    brand: 'Exide',
    availability: 'In Stock',
    price: 9400,
    image: 'genset',
    badgeLabel: null,
    badgeTone: null,
    popularity: 1,
    fitment: 'Best for DG Sets & Generators',
    warranty: '24 Months Total Warranty',
    serviceNote: 'High Cranking Power',
    priceNote: 'With old battery swap',
    isFeatured: false,
    featuredOrder: 0,
  },
]

export const ensureProductsTableAndSeed = async (): Promise<void> => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`products\` (
      \`id\` VARCHAR(100) NOT NULL PRIMARY KEY,
      \`name\` VARCHAR(160) NOT NULL,
      \`category\` VARCHAR(64) NOT NULL,
      \`brand\` VARCHAR(80) NOT NULL,
      \`availability\` ENUM('In Stock', 'Out of Stock', 'Pre Order') NOT NULL DEFAULT 'In Stock',
      \`price\` INT UNSIGNED NOT NULL,
      \`image\` VARCHAR(512) NOT NULL DEFAULT 'locomotive',
      \`badge_label\` VARCHAR(48) NULL,
      \`badge_tone\` ENUM('red', 'dark') NULL,
      \`popularity\` INT NOT NULL DEFAULT 0,
      \`fitment\` VARCHAR(160) NOT NULL DEFAULT '',
      \`warranty\` VARCHAR(120) NOT NULL DEFAULT '',
      \`service_note\` VARCHAR(120) NOT NULL DEFAULT '',
      \`price_note\` VARCHAR(120) NOT NULL DEFAULT '',
      \`is_featured\` TINYINT(1) NOT NULL DEFAULT 0,
      \`featured_order\` INT NOT NULL DEFAULT 0,
      \`created_at\` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      \`updated_at\` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      INDEX \`idx_products_category\` (\`category\`),
      INDEX \`idx_products_featured\` (\`is_featured\`, \`featured_order\`),
      INDEX \`idx_products_popularity\` (\`popularity\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `)

  const [countRows] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS count FROM `products`')
  const existingCount = Number(countRows[0]?.count ?? 0)

  if (existingCount > 0) {
    console.log(`Products table already populated (${existingCount} products).`)
    return
  }

  for (const product of INITIAL_PRODUCTS) {
    await pool.query(
      `INSERT INTO \`products\` (
        \`id\`, \`name\`, \`category\`, \`brand\`, \`availability\`, \`price\`, \`image\`,
        \`badge_label\`, \`badge_tone\`, \`popularity\`,
        \`fitment\`, \`warranty\`, \`service_note\`, \`price_note\`,
        \`is_featured\`, \`featured_order\`
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        product.id,
        product.name,
        product.category,
        product.brand,
        product.availability,
        product.price,
        product.image,
        product.badgeLabel,
        product.badgeTone,
        product.popularity,
        product.fitment,
        product.warranty,
        product.serviceNote,
        product.priceNote,
        product.isFeatured ? 1 : 0,
        product.featuredOrder,
      ]
    )
  }

  console.log(`Seeded ${INITIAL_PRODUCTS.length} initial products (3 featured on home).`)
}
