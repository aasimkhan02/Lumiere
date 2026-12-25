import crypto from 'node:crypto'
import { Router } from 'express'
import { requireAuth, type AuthenticatedRequest } from '../config/auth.js'
import { pool } from '../config/db.js'
import {
  mapProductRow,
  mapReviewRow,
  type ProductRow,
  type ProductReviewRow,
} from '../db/products.js'

const router = Router()

const PRODUCT_SELECT_WITH_RATINGS = `
  SELECT
    p.*,
    COALESCE(r.review_count, 0) AS review_count,
    COALESCE(r.average_rating, 0) AS average_rating
  FROM \`products\` p
  LEFT JOIN (
    SELECT
      \`product_id\`,
      COUNT(*) AS review_count,
      AVG(\`rating\`) AS average_rating
    FROM \`product_reviews\`
    GROUP BY \`product_id\`
  ) r ON r.\`product_id\` = p.\`id\`
`

router.get('/', async (req, res) => {
  try {
    const conditions: string[] = []
    const params: unknown[] = []

    const category = typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : ''
    if (category) {
      conditions.push('p.`category` = ?')
      params.push(category)
    }

    if (req.query.featured === 'true') {
      conditions.push('p.`is_featured` = 1')
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
    if (search) {
      conditions.push('(p.`name` LIKE ? OR p.`brand` LIKE ? OR p.`category` LIKE ?)')
      const pattern = `%${search}%`
      params.push(pattern, pattern, pattern)
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    const orderClause =
      req.query.featured === 'true'
        ? 'ORDER BY p.`featured_order` ASC, p.`updated_at` DESC'
        : 'ORDER BY p.`popularity` DESC, p.`created_at` DESC'

    const [rows] = await pool.query<ProductRow[]>(
      `${PRODUCT_SELECT_WITH_RATINGS} ${whereClause} ${orderClause}`,
      params
    )

    res.json({
      success: true,
      products: rows.map(mapProductRow),
    })
  } catch (error) {
    console.error('Failed to fetch products:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to load products.',
    })
  }
})

router.get('/featured', async (_req, res) => {
  try {
    const [rows] = await pool.query<ProductRow[]>(
      `${PRODUCT_SELECT_WITH_RATINGS} WHERE p.\`is_featured\` = 1 ORDER BY p.\`featured_order\` ASC, p.\`updated_at\` DESC`
    )

    res.json({
      success: true,
      products: rows.map(mapProductRow),
    })
  } catch (error) {
    console.error('Failed to fetch featured products:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to load featured products.',
    })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query<ProductRow[]>(
      `${PRODUCT_SELECT_WITH_RATINGS} WHERE p.\`id\` = ? LIMIT 1`,
      [req.params.id]
    )

    const row = rows[0]
    if (!row) {
      res.status(404).json({
        success: false,
        message: 'Product not found.',
      })
      return
    }

    const product = mapProductRow(row)

    const [reviewRows] = await pool.query<ProductReviewRow[]>(
      'SELECT * FROM `product_reviews` WHERE `product_id` = ? ORDER BY `created_at` DESC',
      [product.id]
    )

    const [relatedRows] = await pool.query<ProductRow[]>(
      `${PRODUCT_SELECT_WITH_RATINGS}
       WHERE p.\`id\` != ?
       ORDER BY (p.\`category\` = ?) DESC, p.\`popularity\` DESC, p.\`created_at\` DESC
       LIMIT 4`,
      [product.id, product.category]
    )

    const [navRows] = await pool.query<ProductRow[]>(
      'SELECT `id` FROM `products` ORDER BY `popularity` DESC, `created_at` DESC'
    )
    const currentIndex = navRows.findIndex((item) => item.id === product.id)
    const prevId =
      currentIndex > 0
        ? navRows[currentIndex - 1].id
        : navRows.length > 1
          ? navRows[navRows.length - 1].id
          : null
    const nextId =
      currentIndex >= 0 && currentIndex < navRows.length - 1
        ? navRows[currentIndex + 1].id
        : navRows.length > 1
          ? navRows[0].id
          : null

    res.json({
      success: true,
      product,
      reviews: reviewRows.map(mapReviewRow),
      relatedProducts: relatedRows.map(mapProductRow),
      navigation: { prevId, nextId },
    })
  } catch (error) {
    console.error('Failed to fetch product:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to load product.',
    })
  }
})

router.post('/:id/reviews', requireAuth, async (req: AuthenticatedRequest, res) => {
  const productId = req.params.id
  const { rating, comment } = (req.body || {}) as { rating?: unknown; comment?: unknown }
  const parsedRating = Number(rating)

  if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    res.status(400).json({
      success: false,
      message: 'Rating must be a whole number between 1 and 5.',
    })
    return
  }

  if (typeof comment !== 'string' || comment.trim().length < 5 || comment.trim().length > 1000) {
    res.status(400).json({
      success: false,
      message: 'Review comment must be between 5 and 1000 characters.',
    })
    return
  }

  try {
    const [existingProduct] = await pool.query<ProductRow[]>(
      'SELECT `id` FROM `products` WHERE `id` = ? LIMIT 1',
      [productId]
    )
    if (!existingProduct[0]) {
      res.status(404).json({
        success: false,
        message: 'Product not found.',
      })
      return
    }

    const user = req.authSession!.user
    const reviewId = crypto.randomUUID()

    await pool.query(
      `INSERT INTO \`product_reviews\` (\`id\`, \`product_id\`, \`user_id\`, \`user_name\`, \`rating\`, \`comment\`)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         \`user_name\` = VALUES(\`user_name\`),
         \`rating\` = VALUES(\`rating\`),
         \`comment\` = VALUES(\`comment\`),
         \`created_at\` = CURRENT_TIMESTAMP(3)`,
      [reviewId, productId, user.id, user.name.trim().slice(0, 120), parsedRating, comment.trim()]
    )

    const [reviewRows] = await pool.query<ProductReviewRow[]>(
      'SELECT * FROM `product_reviews` WHERE `product_id` = ? ORDER BY `created_at` DESC',
      [productId]
    )

    const [productRows] = await pool.query<ProductRow[]>(
      `${PRODUCT_SELECT_WITH_RATINGS} WHERE p.\`id\` = ? LIMIT 1`,
      [productId]
    )

    res.status(201).json({
      success: true,
      reviews: reviewRows.map(mapReviewRow),
      reviewCount: Number(productRows[0]?.review_count ?? 0),
      averageRating: productRows[0]?.average_rating
        ? Math.round(Number(productRows[0].average_rating) * 10) / 10
        : 0,
    })
  } catch (error) {
    console.error('Failed to save review:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to submit review.',
    })
  }
})

export default router
