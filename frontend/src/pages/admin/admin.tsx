import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  PRODUCT_AVAILABILITY,
  PRODUCT_BRANDS,
  PRODUCT_CATEGORIES,
  PRODUCT_IMAGE_PRESETS,
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminProducts,
  formatInr,
  getCategoryLabel,
  resolveProductImage,
  toggleAdminProductFeatured,
  updateAdminProduct,
  uploadAdminProductImage,
  type AvailabilityStatus,
  type BadgeTone,
  type ProductPayload,
  type ProductRecord,
} from '@/lib/products-api.ts'
import '@/components/ui/auth-page.css'
import './admin.css'

const EMPTY_FORM: ProductPayload = {
  id: '',
  name: '',
  category: 'car',
  brand: 'Exide',
  availability: 'In Stock',
  price: 0,
  image: 'locomotive',
  galleryImages: [],
  badgeLabel: '',
  badgeTone: 'red',
  popularity: 0,
  fitment: '',
  warranty: '',
  serviceNote: '',
  priceNote: '',
  shortDescription: '',
  description: '',
  tags: '',
  isFeatured: false,
  featuredOrder: 0,
}

const toFormState = (product: ProductRecord): ProductPayload => ({
  id: product.id,
  name: product.name,
  category: product.category,
  brand: product.brand,
  availability: product.availability,
  price: product.price,
  image: product.image,
  galleryImages: product.galleryImages ?? [],
  badgeLabel: product.badge?.label ?? '',
  badgeTone: product.badge?.tone ?? 'red',
  popularity: product.popularity,
  fitment: product.fitment,
  warranty: product.warranty,
  serviceNote: product.serviceNote,
  priceNote: product.priceNote,
  shortDescription: product.shortDescription ?? '',
  description: product.description ?? '',
  tags: product.tags ?? '',
  isFeatured: product.isFeatured,
  featuredOrder: product.featuredOrder,
})

const AdminDashboard = () => {
  const [products, setProducts] = useState<ProductRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [featuredOnly, setFeaturedOnly] = useState(false)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<ProductPayload>(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const galleryInputRef = useRef<HTMLInputElement | null>(null)

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const loadProducts = async () => {
    try {
      const list = await fetchAdminProducts()
      setProducts(list)
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load products.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    fetchAdminProducts()
      .then((list) => {
        if (active) {
          setProducts(list)
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load products.')
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!isModalOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isModalOpen])

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return products.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false
      if (featuredOnly && !item.isFeatured) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        getCategoryLabel(item.category).toLowerCase().includes(q)
      )
    })
  }, [products, searchQuery, categoryFilter, featuredOnly])

  const featuredCount = products.filter((p) => p.isFeatured).length
  const inStockCount = products.filter((p) => p.availability === 'In Stock').length

  const showNotice = (msg: string) => {
    setNotice(msg)
    setError('')
  }

  const openCreateModal = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setIsModalOpen(true)
  }

  const openEditModal = (product: ProductRecord) => {
    setEditingId(product.id)
    setForm(toFormState(product))
    setFormError('')
    setIsModalOpen(true)
  }

  const closeModal = () => {
    if (isSaving || isUploadingImage) return
    setIsModalOpen(false)
  }

  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setFormError('')
    setIsUploadingImage(true)
    try {
      const imageUrl = await uploadAdminProductImage(file)
      setForm((prev) => ({ ...prev, image: imageUrl }))
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to upload image.')
    } finally {
      setIsUploadingImage(false)
    }
  }

  const handleGalleryFilesChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length === 0) return

    const remainingSlots = 8 - form.galleryImages.length
    if (remainingSlots <= 0) {
      setFormError('You can add up to 8 gallery images per product.')
      return
    }

    setFormError('')
    setIsUploadingImage(true)
    try {
      const uploadedUrls: string[] = []
      for (const file of files.slice(0, remainingSlots)) {
        const url = await uploadAdminProductImage(file)
        uploadedUrls.push(url)
      }
      setForm((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, ...uploadedUrls].slice(0, 8),
      }))
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to upload gallery image.')
    } finally {
      setIsUploadingImage(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError('')

    if (form.name.trim().length < 2) {
      setFormError('Product name must be at least 2 characters.')
      return
    }

    if (!Number.isInteger(Number(form.price)) || Number(form.price) < 0) {
      setFormError('Price must be a valid whole number (0 or higher).')
      return
    }

    setIsSaving(true)

    try {
      const payload: ProductPayload = {
        ...form,
        name: form.name.trim(),
        brand: form.brand.trim(),
        price: Number(form.price),
        popularity: Number(form.popularity) || 0,
        featuredOrder: Number(form.featuredOrder) || 0,
        image: form.image.trim() || 'locomotive',
        badgeLabel: form.badgeLabel.trim(),
        fitment: form.fitment.trim(),
        warranty: form.warranty.trim(),
        serviceNote: form.serviceNote.trim(),
        priceNote: form.priceNote.trim(),
        shortDescription: form.shortDescription.trim(),
        description: form.description.trim(),
        tags: form.tags.trim(),
        galleryImages: form.galleryImages,
      }

      if (editingId) {
        const { id: _ignored, ...updateBody } = payload
        void _ignored
        await updateAdminProduct(editingId, updateBody)
        showNotice(`Updated "${payload.name}".`)
      } else {
        await createAdminProduct(payload)
        showNotice(`Added "${payload.name}" to the catalog.`)
      }

      await loadProducts()
      setIsModalOpen(false)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save product.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleFeatured = async (product: ProductRecord) => {
    setBusyId(product.id)
    setError('')
    try {
      const updated = await toggleAdminProductFeatured(product.id, !product.isFeatured)
      await loadProducts()
      showNotice(
        updated.isFeatured
          ? `"${updated.name}" is now featured on the home page.`
          : `"${updated.name}" was removed from featured products.`
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update featured status.')
    } finally {
      setBusyId(null)
    }
  }

  const handleOrderChange = async (product: ProductRecord, value: string) => {
    const parsed = Number(value)
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 1000) return
    setBusyId(product.id)
    try {
      await toggleAdminProductFeatured(product.id, true, parsed)
      await loadProducts()
      showNotice(`Updated featured order for "${product.name}".`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update featured order.')
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (product: ProductRecord) => {
    setBusyId(product.id)
    setError('')
    try {
      await deleteAdminProduct(product.id)
      setConfirmDeleteId(null)
      await loadProducts()
      showNotice(`Removed "${product.name}" from the catalog.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete product.')
    } finally {
      setBusyId(null)
    }
  }

  const isPresetImage = PRODUCT_IMAGE_PRESETS.some((p) => p.key === form.image)

  return (
    <main className="admin-page">
      <div className="admin-container">
        <header className="admin-header">
          <div>
            <div className="admin-eyebrow">
              <span className="admin-eyebrow-bar" />
              <span className="admin-eyebrow-text">ADMIN DASHBOARD</span>
            </div>
            <h1 className="admin-title">Manage Products &amp; Featured Home Items</h1>
            <p className="admin-subtitle">
              Add, edit, or delete catalog products and control which items appear in Featured Products on the home page.
            </p>
          </div>

          <div className="admin-header-actions">
            <Link to="/products" className="admin-secondary-btn">
              View Catalog
            </Link>
            <button type="button" className="admin-primary-btn" onClick={openCreateModal}>
              + Add Product
            </button>
          </div>
        </header>

        <section className="admin-stats" aria-label="Product Summary">
          <div className="admin-stat-card">
            <span className="admin-stat-label">Total Products</span>
            <span className="admin-stat-value">{products.length}</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-label">Featured on Home</span>
            <span className="admin-stat-value accent">{featuredCount}</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-label">In Stock</span>
            <span className="admin-stat-value">{inStockCount}</span>
          </div>
        </section>

        {error && <div className="auth-alert auth-alert-error admin-alert">{error}</div>}
        {notice && <div className="auth-alert auth-alert-success admin-alert">{notice}</div>}

        <section className="admin-toolbar" aria-label="Filter Products">
          <input
            type="search"
            className="auth-input admin-search"
            placeholder="Search by name, brand, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search products"
          />

          <select
            className="auth-input admin-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={`admin-filter-toggle ${featuredOnly ? 'active' : ''}`}
            onClick={() => setFeaturedOnly((prev) => !prev)}
          >
            {featuredOnly ? '★ Featured Only' : '☆ Featured Only'}
          </button>
        </section>

        <section className="admin-table-card" aria-label="Products List">
          {isLoading ? (
            <div className="admin-empty-state">Loading products...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="admin-empty-state">
              No products found. Try clearing filters or add a new product.
            </div>
          ) : (
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category &amp; Brand</th>
                    <th>Price</th>
                    <th>Availability</th>
                    <th>Home Featured</th>
                    <th className="admin-actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => {
                    const isBusy = busyId === product.id
                    const isConfirming = confirmDeleteId === product.id
                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="admin-product-cell">
                            <img
                              src={resolveProductImage(product.image)}
                              alt={product.name}
                              className="admin-product-thumb"
                            />
                            <div className="admin-product-meta">
                              <span className="admin-product-name">{product.name}</span>
                              <span className="admin-product-id">{product.id}</span>
                              {product.badge && (
                                <span className={`admin-mini-badge ${product.badge.tone}`}>
                                  {product.badge.label}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="admin-stack-cell">
                            <span>{getCategoryLabel(product.category)}</span>
                            <span className="admin-muted">{product.brand}</span>
                          </div>
                        </td>
                        <td>
                          <div className="admin-stack-cell">
                            <span className="admin-price">{formatInr(product.price)}</span>
                            <span className="admin-muted">Pop: {product.popularity}</span>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`admin-status-pill ${product.availability
                              .toLowerCase()
                              .replaceAll(' ', '-')}`}
                          >
                            {product.availability}
                          </span>
                        </td>
                        <td>
                          <div className="admin-featured-cell">
                            <button
                              type="button"
                              className={`admin-featured-btn ${product.isFeatured ? 'active' : ''}`}
                              onClick={() => handleToggleFeatured(product)}
                              disabled={isBusy}
                            >
                              {product.isFeatured ? '★ Featured' : '☆ Feature'}
                            </button>
                            {product.isFeatured && (
                              <label className="admin-order-label" title="Home page display order">
                                <span>#</span>
                                <input
                                  key={`${product.id}-${product.featuredOrder}`}
                                  type="number"
                                  min={0}
                                  max={1000}
                                  defaultValue={product.featuredOrder}
                                  className="admin-order-input"
                                  disabled={isBusy}
                                  onBlur={(e) => {
                                    if (Number(e.target.value) !== product.featuredOrder) {
                                      handleOrderChange(product, e.target.value)
                                    }
                                  }}
                                />
                              </label>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-row-btn"
                              onClick={() => openEditModal(product)}
                              disabled={isBusy}
                            >
                              Edit
                            </button>
                            <Link
                              to={`/products/${encodeURIComponent(product.id)}`}
                              className="admin-row-btn"
                              style={{ textDecoration: 'none' }}
                            >
                              View
                            </Link>
                            {isConfirming ? (
                              <>
                                <button
                                  type="button"
                                  className="admin-row-btn danger-solid"
                                  onClick={() => handleDelete(product)}
                                  disabled={isBusy}
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  className="admin-row-btn"
                                  onClick={() => setConfirmDeleteId(null)}
                                  disabled={isBusy}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                className="admin-row-btn danger"
                                onClick={() => setConfirmDeleteId(product.id)}
                                disabled={isBusy}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {isModalOpen && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit Product' : 'Add Product'}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal()
          }}
        >
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button
                type="button"
                className="admin-modal-close"
                onClick={closeModal}
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            {formError && <div className="auth-alert auth-alert-error">{formError}</div>}

            <form className="admin-form" onSubmit={handleSubmit}>
              <div className="admin-form-grid">
                <div className="auth-field admin-span-2">
                  <label htmlFor="prod-name" className="auth-label">
                    Product Name *
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    className="auth-input"
                    value={form.name}
                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Exide Mileage Red 45Ah"
                    minLength={2}
                    maxLength={160}
                    required
                  />
                </div>

                {!editingId && (
                  <div className="auth-field admin-span-2">
                    <label htmlFor="prod-id" className="auth-label">
                      Custom ID / Slug (optional)
                    </label>
                    <input
                      id="prod-id"
                      type="text"
                      className="auth-input"
                      value={form.id}
                      onChange={(e) => setForm((prev) => ({ ...prev, id: e.target.value }))}
                      placeholder="Auto-generated from product name"
                      maxLength={96}
                    />
                  </div>
                )}

                <div className="auth-field">
                  <label htmlFor="prod-category" className="auth-label">
                    Category *
                  </label>
                  <select
                    id="prod-category"
                    className="auth-input"
                    value={form.category}
                    onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="auth-field">
                  <label htmlFor="prod-brand" className="auth-label">
                    Brand *
                  </label>
                  <input
                    id="prod-brand"
                    type="text"
                    list="brand-suggestions"
                    className="auth-input"
                    value={form.brand}
                    onChange={(e) => setForm((prev) => ({ ...prev, brand: e.target.value }))}
                    required
                    maxLength={80}
                  />
                  <datalist id="brand-suggestions">
                    {PRODUCT_BRANDS.map((brand) => (
                      <option key={brand} value={brand} />
                    ))}
                  </datalist>
                </div>

                <div className="auth-field">
                  <label htmlFor="prod-price" className="auth-label">
                    Price (₹) *
                  </label>
                  <input
                    id="prod-price"
                    type="number"
                    min={0}
                    max={10000000}
                    step={1}
                    className="auth-input"
                    value={form.price}
                    onChange={(e) => setForm((prev) => ({ ...prev, price: Number(e.target.value) }))}
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="prod-availability" className="auth-label">
                    Availability
                  </label>
                  <select
                    id="prod-availability"
                    className="auth-input"
                    value={form.availability}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        availability: e.target.value as AvailabilityStatus,
                      }))
                    }
                  >
                    {PRODUCT_AVAILABILITY.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="auth-field">
                  <label htmlFor="prod-badge-label" className="auth-label">
                    Badge Label (optional)
                  </label>
                  <input
                    id="prod-badge-label"
                    type="text"
                    className="auth-input"
                    value={form.badgeLabel}
                    onChange={(e) => setForm((prev) => ({ ...prev, badgeLabel: e.target.value }))}
                    placeholder="e.g. Best Seller, New"
                    maxLength={48}
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="prod-badge-tone" className="auth-label">
                    Badge Style
                  </label>
                  <select
                    id="prod-badge-tone"
                    className="auth-input"
                    value={form.badgeTone}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, badgeTone: e.target.value as BadgeTone }))
                    }
                  >
                    <option value="red">Red</option>
                    <option value="dark">Dark</option>
                  </select>
                </div>

                <div className="auth-field">
                  <label htmlFor="prod-popularity" className="auth-label">
                    Popularity Score
                  </label>
                  <input
                    id="prod-popularity"
                    type="number"
                    min={0}
                    max={100000}
                    className="auth-input"
                    value={form.popularity}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, popularity: Number(e.target.value) }))
                    }
                  />
                </div>

                <div className="auth-field admin-featured-box">
                  <label className="admin-checkbox-label">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, isFeatured: e.target.checked }))
                      }
                    />
                    <span>Show on Home Page as Featured</span>
                  </label>
                  {form.isFeatured && (
                    <div className="admin-inline-order">
                      <label htmlFor="prod-featured-order" className="auth-label">
                        Display Order
                      </label>
                      <input
                        id="prod-featured-order"
                        type="number"
                        min={0}
                        max={1000}
                        className="auth-input"
                        value={form.featuredOrder}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, featuredOrder: Number(e.target.value) }))
                        }
                      />
                    </div>
                  )}
                </div>

                <div className="auth-field admin-span-2">
                  <span className="auth-label">Product Image</span>
                  <div className="admin-upload-panel">
                    <div className="admin-upload-preview">
                      <img src={resolveProductImage(form.image)} alt="Product preview" />
                    </div>
                    <div className="admin-upload-controls">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="admin-file-input-hidden"
                        onChange={handleImageFileChange}
                      />
                      <div className="admin-upload-btn-row">
                        <button
                          type="button"
                          className="admin-primary-btn"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isUploadingImage || isSaving}
                        >
                          {isUploadingImage
                            ? 'Uploading...'
                            : isPresetImage
                              ? 'Upload Image'
                              : 'Replace Image'}
                        </button>
                        {!isPresetImage && (
                          <button
                            type="button"
                            className="admin-secondary-btn"
                            onClick={() => setForm((prev) => ({ ...prev, image: 'locomotive' }))}
                            disabled={isUploadingImage || isSaving}
                          >
                            Reset to Preset
                          </button>
                        )}
                      </div>
                      <span className="admin-upload-hint">
                        PNG, JPG, or WebP &bull; Max 5 MB. Stored securely for this product.
                      </span>
                      {form.image.startsWith('/uploads/products/') && (
                        <span className="admin-upload-status">Custom uploaded image ready</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="auth-field admin-span-2">
                  <span className="auth-label">Or Choose a Placeholder Preset</span>
                  <div className="admin-image-grid">
                    {PRODUCT_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.key}
                        type="button"
                        className={`admin-image-option ${form.image === preset.key ? 'selected' : ''}`}
                        onClick={() => setForm((prev) => ({ ...prev, image: preset.key }))}
                      >
                        <img src={preset.src} alt={preset.label} />
                        <span>{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="auth-field admin-span-2">
                  <label htmlFor="prod-image-url" className="auth-label">
                    Or Paste External Image URL (https://)
                  </label>
                  <input
                    id="prod-image-url"
                    type="text"
                    className="auth-input"
                    value={
                      isPresetImage || form.image.startsWith('/uploads/products/') ? '' : form.image
                    }
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        image: e.target.value.trim() || 'locomotive',
                      }))
                    }
                    placeholder="Leave blank to keep uploaded image or preset"
                  />
                </div>

                <div className="auth-field admin-span-2">
                  <span className="auth-label">Extra Gallery Images (for Product Page carousel, max 8)</span>
                  <div className="admin-gallery-row">
                    <input
                      ref={galleryInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      multiple
                      className="admin-file-input-hidden"
                      onChange={handleGalleryFilesChange}
                    />
                    {form.galleryImages.map((imgUrl, idx) => (
                      <div key={`${imgUrl}-${idx}`} className="admin-gallery-thumb">
                        <img src={resolveProductImage(imgUrl)} alt={`Gallery ${idx + 1}`} />
                        <button
                          type="button"
                          className="admin-gallery-remove"
                          aria-label={`Remove gallery image ${idx + 1}`}
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              galleryImages: prev.galleryImages.filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                    {form.galleryImages.length < 8 && (
                      <button
                        type="button"
                        className="admin-gallery-add"
                        onClick={() => galleryInputRef.current?.click()}
                        disabled={isUploadingImage || isSaving}
                      >
                        + Add Image
                      </button>
                    )}
                  </div>
                </div>

                <div className="auth-field admin-span-2">
                  <span className="admin-section-divider">Product Page &amp; Featured Details</span>
                </div>

                <div className="auth-field admin-span-2">
                  <label htmlFor="prod-short-desc" className="auth-label">
                    Short Description (shown beside image)
                  </label>
                  <textarea
                    id="prod-short-desc"
                    rows={2}
                    className="auth-input"
                    value={form.shortDescription}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, shortDescription: e.target.value }))
                    }
                    placeholder="Concise summary displayed under the price on the product page"
                    maxLength={500}
                  />
                </div>

                <div className="auth-field admin-span-2">
                  <label htmlFor="prod-full-desc" className="auth-label">
                    Full Description (Description tab)
                  </label>
                  <textarea
                    id="prod-full-desc"
                    rows={4}
                    className="auth-input"
                    value={form.description}
                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Full details, specs, compatibility, and highlights (blank lines create paragraphs)"
                    maxLength={5000}
                  />
                </div>

                <div className="auth-field admin-span-2">
                  <label htmlFor="prod-tags" className="auth-label">
                    Tags (comma-separated)
                  </label>
                  <input
                    id="prod-tags"
                    type="text"
                    className="auth-input"
                    value={form.tags}
                    onChange={(e) => setForm((prev) => ({ ...prev, tags: e.target.value }))}
                    placeholder="e.g. Swift, i20, 35Ah, Maintenance-Free"
                    maxLength={255}
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="prod-fitment" className="auth-label">
                    Fitment / Subtitle
                  </label>
                  <input
                    id="prod-fitment"
                    type="text"
                    className="auth-input"
                    value={form.fitment}
                    onChange={(e) => setForm((prev) => ({ ...prev, fitment: e.target.value }))}
                    placeholder="Best for Swift, i20 & Baleno"
                    maxLength={160}
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="prod-warranty" className="auth-label">
                    Warranty
                  </label>
                  <input
                    id="prod-warranty"
                    type="text"
                    className="auth-input"
                    value={form.warranty}
                    onChange={(e) => setForm((prev) => ({ ...prev, warranty: e.target.value }))}
                    placeholder="55 Months Total Warranty"
                    maxLength={120}
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="prod-service" className="auth-label">
                    Service Note
                  </label>
                  <input
                    id="prod-service"
                    type="text"
                    className="auth-input"
                    value={form.serviceNote}
                    onChange={(e) => setForm((prev) => ({ ...prev, serviceNote: e.target.value }))}
                    placeholder="Free 30-Min Doorstep Fitting"
                    maxLength={120}
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="prod-price-note" className="auth-label">
                    Price Note
                  </label>
                  <input
                    id="prod-price-note"
                    type="text"
                    className="auth-input"
                    value={form.priceNote}
                    onChange={(e) => setForm((prev) => ({ ...prev, priceNote: e.target.value }))}
                    placeholder="With old battery swap"
                    maxLength={120}
                  />
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-secondary-btn"
                  onClick={closeModal}
                  disabled={isSaving || isUploadingImage}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-primary-btn"
                  disabled={isSaving || isUploadingImage}
                >
                  {isSaving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}

export default AdminDashboard
