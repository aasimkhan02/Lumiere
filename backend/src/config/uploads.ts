import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { RowDataPacket } from 'mysql2/promise'
import { pool } from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export const PRODUCT_UPLOADS_DIR = path.resolve(__dirname, '../../uploads/products')
export const PRODUCT_UPLOAD_URL_PREFIX = '/uploads/products/'
export const MAX_PRODUCT_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB

export const UPLOAD_PATH_REGEX = /^\/uploads\/products\/[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/i

export type SupportedImageExt = 'png' | 'jpg' | 'webp'

export const detectImageExtension = (buffer: Buffer): SupportedImageExt | null => {
  if (buffer.length < 12) return null

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png'
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg'
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp'
  }

  return null
}

export const isLocalUploadedProductImage = (value: string): boolean =>
  UPLOAD_PATH_REGEX.test(value.trim())

export const saveProductImageBuffer = async (buffer: Buffer): Promise<string | null> => {
  const ext = detectImageExtension(buffer)
  if (!ext) {
    return null
  }

  await fs.mkdir(PRODUCT_UPLOADS_DIR, { recursive: true })
  const filename = `${crypto.randomUUID()}.${ext}`
  const targetPath = path.resolve(PRODUCT_UPLOADS_DIR, filename)

  // Defense-in-depth: ensure target stays inside uploads directory
  if (!targetPath.startsWith(`${PRODUCT_UPLOADS_DIR}${path.sep}`)) {
    throw new Error('Invalid upload target path.')
  }

  await fs.writeFile(targetPath, buffer, { flag: 'wx' })
  return `${PRODUCT_UPLOAD_URL_PREFIX}${filename}`
}

export const deleteUnusedProductImage = async (imagePath: string): Promise<void> => {
  if (!isLocalUploadedProductImage(imagePath)) {
    return
  }

  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT COUNT(*) AS count FROM `products` WHERE `image` = ? OR `gallery_images` LIKE ?',
    [imagePath, `%${imagePath}%`]
  )
  const refCount = Number(rows[0]?.count ?? 0)
  if (refCount > 0) {
    return
  }

  const filename = path.basename(imagePath)
  const targetPath = path.resolve(PRODUCT_UPLOADS_DIR, filename)
  if (!targetPath.startsWith(`${PRODUCT_UPLOADS_DIR}${path.sep}`)) {
    return
  }

  await fs.unlink(targetPath).catch((err: NodeJS.ErrnoException) => {
    if (err.code !== 'ENOENT') {
      console.warn('Failed to remove unused product image:', err.message)
    }
  })
}
