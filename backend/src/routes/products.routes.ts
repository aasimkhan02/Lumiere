import { Router } from 'express'
import { pool } from '../config/db.js'
import { mapProductRow, type ProductRow } from '../db/products.js'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const conditions: string[] = []
    const params: unknown[] = []

    const category = typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : ''
    if (category) {
      conditions.push('`category` = ?')
      params.push(category)
    }

    if (req.query.featured === 'true') {
      conditions.push('`is_featured` = 1')
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
    if (search) {
      conditions.push('(`name` LIKE ? OR `brand` LIKE ? OR `category` LIKE ?)')
      const pattern = `%${search}%`
      params.push(pattern, pattern, pattern)
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
    const orderClause =
      req.query.featured === 'true'
        ? 'ORDER BY `featured_order` ASC, `updated_at` DESC'
        : 'ORDER BY `popularity` DESC, `created_at` DESC'

    const [rows] = await pool.query<ProductRow[]>(
      `SELECT * FROM \`products\` ${whereClause} ${orderClause}`,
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
      'SELECT * FROM `products` WHERE `is_featured` = 1 ORDER BY `featured_order` ASC, `updated_at` DESC'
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
      'SELECT * FROM `products` WHERE `id` = ? LIMIT 1',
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

    res.json({
      success: true,
      product: mapProductRow(row),
    })
  } catch (error) {
    console.error('Failed to fetch product:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to load product.',
    })
  }
})

export default router
