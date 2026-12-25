import express, { Router, type NextFunction, type Request, type Response } from 'express'
import { requireAdmin } from '../config/auth.js'
import { pool } from '../config/db.js'
import {
  MAX_PRODUCT_IMAGE_BYTES,
  deleteUnusedProductImage,
  saveProductImageBuffer,
} from '../config/uploads.js'
import {
  mapProductRow,
  parseGalleryImages,
  slugifyProductId,
  validateProductInput,
  type ProductRow,
} from '../db/products.js'

const router = Router()

router.use(requireAdmin)

const isDuplicateEntryError = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && (error as { code?: string }).code === 'ER_DUP_ENTRY'

const rawImageParser = express.raw({
  type: ['image/png', 'image/jpeg', 'image/webp'],
  limit: MAX_PRODUCT_IMAGE_BYTES,
})

router.post(
  '/products/upload-image',
  (req: Request, res: Response, next: NextFunction) => {
    rawImageParser(req, res, (err: unknown) => {
      if (err) {
        const status = (err as { status?: number }).status
        if (status === 413) {
          res.status(413).json({
            success: false,
            message: 'Image must be 5 MB or smaller.',
          })
          return
        }
        res.status(400).json({
          success: false,
          message: 'Unsupported image upload. Please use PNG, JPG, or WebP.',
        })
        return
      }
      next()
    })
  },
  async (req: Request, res: Response) => {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Please attach a valid PNG, JPG, or WebP image file.',
      })
      return
    }

    try {
      const imageUrl = await saveProductImageBuffer(req.body)
      if (!imageUrl) {
        res.status(400).json({
          success: false,
          message: 'Invalid image file contents. Only real PNG, JPG, or WebP images are allowed.',
        })
        return
      }

      res.status(201).json({
        success: true,
        imageUrl,
      })
    } catch (error) {
      console.error('Admin failed to save uploaded image:', error)
      res.status(500).json({
        success: false,
        message: 'Failed to save uploaded image.',
      })
    }
  }
)

router.get('/products', async (_req, res) => {
  try {
    const [rows] = await pool.query<ProductRow[]>(
      'SELECT * FROM `products` ORDER BY `is_featured` DESC, `featured_order` ASC, `popularity` DESC, `created_at` DESC'
    )

    res.json({
      success: true,
      products: rows.map(mapProductRow),
    })
  } catch (error) {
    console.error('Admin failed to list products:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to load products.',
    })
  }
})

router.post('/products', async (req, res) => {
  const validated = validateProductInput(req.body, { requireAll: true })
  if (!validated.ok) {
    res.status(400).json({
      success: false,
      message: validated.message,
    })
    return
  }

  const data = validated.data
  const productId = data.id || slugifyProductId(data.name || '')

  if (!productId || productId.length < 2) {
    res.status(400).json({
      success: false,
      message: 'Could not generate a valid product ID from the name.',
    })
    return
  }

  try {
    let featuredOrder = data.featuredOrder ?? 0
    if (data.isFeatured && featuredOrder === 0) {
      const [maxRows] = await pool.query<ProductRow[]>(
        'SELECT COALESCE(MAX(`featured_order`), 0) AS maxOrder FROM `products` WHERE `is_featured` = 1'
      )
      const maxOrder = Number((maxRows[0] as unknown as { maxOrder?: number })?.maxOrder ?? 0)
      featuredOrder = maxOrder + 1
    }

    await pool.query(
      `INSERT INTO \`products\` (
        \`id\`, \`name\`, \`category\`, \`brand\`, \`availability\`, \`price\`, \`image\`,
        \`gallery_images\`, \`badge_label\`, \`badge_tone\`, \`popularity\`,
        \`fitment\`, \`warranty\`, \`service_note\`, \`price_note\`,
        \`short_description\`, \`description\`, \`tags\`,
        \`is_featured\`, \`featured_order\`
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        productId,
        data.name,
        data.category,
        data.brand,
        data.availability,
        data.price,
        data.image,
        JSON.stringify(data.galleryImages ?? []),
        data.badgeLabel ?? null,
        data.badgeTone ?? null,
        data.popularity ?? 0,
        data.fitment ?? '',
        data.warranty ?? '',
        data.serviceNote ?? '',
        data.priceNote ?? '',
        data.shortDescription ?? '',
        data.description ?? '',
        data.tags ?? '',
        data.isFeatured ? 1 : 0,
        data.isFeatured ? featuredOrder : 0,
      ]
    )

    const [rows] = await pool.query<ProductRow[]>(
      'SELECT * FROM `products` WHERE `id` = ? LIMIT 1',
      [productId]
    )

    res.status(201).json({
      success: true,
      product: mapProductRow(rows[0]),
    })
  } catch (error) {
    if (isDuplicateEntryError(error)) {
      res.status(409).json({
        success: false,
        message: 'A product with this ID already exists. Please choose a different name or ID.',
      })
      return
    }

    console.error('Admin failed to create product:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create product.',
    })
  }
})

const handleProductUpdate = async (productId: string, body: unknown, res: Response) => {
  const validated = validateProductInput(body, { requireAll: false })
  if (!validated.ok) {
    res.status(400).json({
      success: false,
      message: validated.message,
    })
    return
  }

  const data = validated.data
  const updates: string[] = []
  const params: unknown[] = []

  const columnMap: Array<[keyof typeof data, string, (val: unknown) => unknown]> = [
    ['name', 'name', (v) => v],
    ['category', 'category', (v) => v],
    ['brand', 'brand', (v) => v],
    ['availability', 'availability', (v) => v],
    ['price', 'price', (v) => v],
    ['image', 'image', (v) => v],
    ['galleryImages', 'gallery_images', (v) => JSON.stringify(v)],
    ['badgeLabel', 'badge_label', (v) => v],
    ['badgeTone', 'badge_tone', (v) => v],
    ['popularity', 'popularity', (v) => v],
    ['fitment', 'fitment', (v) => v],
    ['warranty', 'warranty', (v) => v],
    ['serviceNote', 'service_note', (v) => v],
    ['priceNote', 'price_note', (v) => v],
    ['shortDescription', 'short_description', (v) => v],
    ['description', 'description', (v) => v],
    ['tags', 'tags', (v) => v],
    ['isFeatured', 'is_featured', (v) => (v ? 1 : 0)],
    ['featuredOrder', 'featured_order', (v) => v],
  ]

  for (const [key, column, transform] of columnMap) {
    if (key in data && data[key] !== undefined) {
      updates.push(`\`${column}\` = ?`)
      params.push(transform(data[key]))
    }
  }

  if (updates.length === 0) {
    res.status(400).json({
      success: false,
      message: 'No valid fields provided for update.',
    })
    return
  }

  try {
    const [existingRows] = await pool.query<ProductRow[]>(
      'SELECT * FROM `products` WHERE `id` = ? LIMIT 1',
      [productId]
    )
    if (!existingRows[0]) {
      res.status(404).json({
        success: false,
        message: 'Product not found.',
      })
      return
    }

    if (data.isFeatured === true && !('featuredOrder' in data) && !existingRows[0].is_featured) {
      const [maxRows] = await pool.query<ProductRow[]>(
        'SELECT COALESCE(MAX(`featured_order`), 0) AS maxOrder FROM `products` WHERE `is_featured` = 1'
      )
      const maxOrder = Number((maxRows[0] as unknown as { maxOrder?: number })?.maxOrder ?? 0)
      updates.push('`featured_order` = ?')
      params.push(maxOrder + 1)
    }

    if (data.isFeatured === false && !('featuredOrder' in data)) {
      updates.push('`featured_order` = ?')
      params.push(0)
    }

    const previousImage = existingRows[0].image
    const previousGallery = parseGalleryImages(existingRows[0].gallery_images)

    params.push(productId)
    await pool.query(
      `UPDATE \`products\` SET ${updates.join(', ')} WHERE \`id\` = ?`,
      params
    )

    const removedImages = new Set<string>()
    if (data.image && data.image !== previousImage) {
      removedImages.add(previousImage)
    }
    if (data.galleryImages) {
      for (const oldImg of previousGallery) {
        if (!data.galleryImages.includes(oldImg)) {
          removedImages.add(oldImg)
        }
      }
    }
    for (const img of removedImages) {
      await deleteUnusedProductImage(img)
    }

    const [updatedRows] = await pool.query<ProductRow[]>(
      'SELECT * FROM `products` WHERE `id` = ? LIMIT 1',
      [productId]
    )

    res.json({
      success: true,
      product: mapProductRow(updatedRows[0]),
    })
  } catch (error) {
    console.error('Admin failed to update product:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update product.',
    })
  }
}

router.patch('/products/:id', async (req, res) => {
  await handleProductUpdate(req.params.id, req.body, res)
})

router.put('/products/:id', async (req, res) => {
  await handleProductUpdate(req.params.id, req.body, res)
})

router.patch('/products/:id/featured', async (req, res) => {
  const { isFeatured, featuredOrder } = (req.body || {}) as {
    isFeatured?: unknown
    featuredOrder?: unknown
  }

  if (typeof isFeatured !== 'boolean') {
    res.status(400).json({
      success: false,
      message: 'isFeatured must be a boolean.',
    })
    return
  }

  const payload: Record<string, unknown> = { isFeatured }
  if (featuredOrder !== undefined) {
    payload.featuredOrder = featuredOrder
  }

  await handleProductUpdate(req.params.id, payload, res)
})

router.delete('/products/:id', async (req, res) => {
  try {
    const [existingRows] = await pool.query<ProductRow[]>(
      'SELECT `image`, `gallery_images` FROM `products` WHERE `id` = ? LIMIT 1',
      [req.params.id]
    )
    const previousImage = existingRows[0]?.image
    const previousGallery = parseGalleryImages(existingRows[0]?.gallery_images)

    const [result] = await pool.query<{ affectedRows: number } & import('mysql2/promise').ResultSetHeader>(
      'DELETE FROM `products` WHERE `id` = ?',
      [req.params.id]
    )

    if (result.affectedRows === 0) {
      res.status(404).json({
        success: false,
        message: 'Product not found.',
      })
      return
    }

    const cleanupImages = new Set<string>(previousGallery)
    if (previousImage) cleanupImages.add(previousImage)
    for (const img of cleanupImages) {
      await deleteUnusedProductImage(img)
    }

    res.json({
      success: true,
      deletedId: req.params.id,
    })
  } catch (error) {
    console.error('Admin failed to delete product:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete product.',
    })
  }
})

export default router
