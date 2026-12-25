import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSession } from '@/lib/auth-client.ts'
import {
  fetchProductDetail,
  formatInr,
  getCategoryLabel,
  resolveProductImage,
  submitProductReview,
  type ProductRecord,
  type ProductReviewRecord,
} from '@/lib/products-api.ts'
import './product-detail.css'

const WISHLIST_STORAGE_KEY = 'lumiere_wishlist_ids'

const readWishlist = (): string[] => {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

const StarRow = ({ rating, size = 14 }: { rating: number; size?: number }) => (
  <span className="pd-stars" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((star) => {
      const filled = rating >= star - 0.25
      return (
        <svg
          key={star}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={filled ? '#F2C94C' : 'none'}
          stroke={filled ? '#E0B431' : '#CCCCCC'}
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      )
    })}
  </span>
)

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>()
  if (!id) {
    return (
      <main className="pd-page">
        <div className="pd-container pd-state">
          <h1>Product Not Found</h1>
          <Link to="/products" className="pd-add-btn">
            Back to Products
          </Link>
        </div>
      </main>
    )
  }
  return <ProductDetailContent key={id} id={id} />
}

const ProductDetailContent = ({ id }: { id: string }) => {
  const { data: session } = useSession()

  const [product, setProduct] = useState<ProductRecord | null>(null)
  const [reviews, setReviews] = useState<ProductReviewRecord[]>([])
  const [relatedProducts, setRelatedProducts] = useState<ProductRecord[]>([])
  const [navigation, setNavigation] = useState<{ prevId: string | null; nextId: string | null }>({
    prevId: null,
    nextId: null,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [addedFeedback, setAddedFeedback] = useState(false)
  const [activeTab, setActiveTab] = useState<'description' | 'reviews'>('description')
  const [wishlistIds, setWishlistIds] = useState<string[]>(readWishlist)
  const [copiedLink, setCopiedLink] = useState(false)

  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewError, setReviewError] = useState('')
  const [reviewSuccess, setReviewSuccess] = useState('')
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)

  useEffect(() => {
    let active = true
    window.scrollTo({ top: 0, behavior: 'smooth' })

    fetchProductDetail(id)
      .then((data) => {
        if (!active) return
        setProduct(data.product)
        setReviews(data.reviews)
        setRelatedProducts(data.relatedProducts)
        setNavigation(data.navigation)
        setLoadError('')
      })
      .catch((err) => {
        if (!active) return
        setProduct(null)
        setLoadError(err instanceof Error ? err.message : 'Unable to load product.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  const gallery = useMemo(() => {
    if (!product) return []
    const unique = [product.image, ...product.galleryImages].filter(Boolean)
    return Array.from(new Set(unique)).map((entry) => resolveProductImage(entry))
  }, [product])

  const activeImage = gallery[activeImageIndex] ?? gallery[0] ?? ''
  const isWishlisted = product ? wishlistIds.includes(product.id) : false

  const toggleWishlist = () => {
    if (!product) return
    setWishlistIds((prev) => {
      const next = prev.includes(product.id)
        ? prev.filter((item) => item !== product.id)
        : [...prev, product.id]
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore storage errors
      }
      return next
    })
  }

  const handleAddToCart = () => {
    setAddedFeedback(true)
    setTimeout(() => setAddedFeedback(false), 1800)
  }

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 1800)
    } catch {
      setCopiedLink(false)
    }
  }

  const handlePrevImage = () => {
    if (gallery.length <= 1) return
    setActiveImageIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1))
  }

  const handleNextImage = () => {
    if (gallery.length <= 1) return
    setActiveImageIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1))
  }

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!product) return
    setReviewError('')
    setReviewSuccess('')

    if (reviewComment.trim().length < 5) {
      setReviewError('Please write at least 5 characters for your review.')
      return
    }

    setIsSubmittingReview(true)
    try {
      const result = await submitProductReview(product.id, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      })
      setReviews(result.reviews)
      setProduct((prev) =>
        prev
          ? {
              ...prev,
              reviewCount: result.reviewCount,
              averageRating: result.averageRating,
            }
          : prev
      )
      setReviewComment('')
      setReviewSuccess('Thank you! Your review has been posted.')
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to submit review.')
    } finally {
      setIsSubmittingReview(false)
    }
  }

  if (isLoading) {
    return (
      <main className="pd-page">
        <div className="pd-container pd-state">Loading product details...</div>
      </main>
    )
  }

  if (loadError || !product) {
    return (
      <main className="pd-page">
        <div className="pd-container pd-state">
          <h1>Product Not Found</h1>
          <p>{loadError || 'This product may have been removed.'}</p>
          <Link to="/products" className="pd-add-btn">
            Back to Products
          </Link>
        </div>
      </main>
    )
  }

  const shortSummary =
    product.shortDescription ||
    [product.fitment, product.warranty, product.serviceNote].filter(Boolean).join('. ') +
      (product.fitment || product.warranty || product.serviceNote ? '.' : '')

  const fullDescriptionParagraphs = product.description
    ? product.description.split(/\n{2,}/).filter((p) => p.trim())
    : [
        `${product.name} by ${product.brand} is built for dependable power and long service life in the ${getCategoryLabel(product.category)} segment.`,
        [
          product.fitment ? `Ideal fitment: ${product.fitment}.` : '',
          product.warranty ? `Warranty coverage: ${product.warranty}.` : '',
          product.serviceNote ? `Included support: ${product.serviceNote}.` : '',
          product.priceNote ? `Pricing note: ${product.priceNote}.` : '',
        ]
          .filter(Boolean)
          .join(' '),
      ]

  const shareUrl = encodeURIComponent(window.location.href)
  const shareText = encodeURIComponent(`Check out ${product.name} on Lumiere`)

  return (
    <main className="pd-page">
      <div className="pd-container">
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/products">Products</Link>
          <span>/</span>
          <Link to={`/products?category=${encodeURIComponent(product.category)}`}>
            {getCategoryLabel(product.category)}
          </Link>
          <span>/</span>
          <span className="pd-breadcrumb-current">{product.name}</span>
        </nav>

        <section className="pd-hero">
          <div className="pd-gallery-col">
            <div className="pd-main-image-box">
              {product.badge && (
                <span className={`pd-badge ${product.badge.tone}`}>{product.badge.label}</span>
              )}
              <img src={activeImage} alt={product.name} className="pd-main-image" />
            </div>

            {gallery.length > 0 && (
              <div className="pd-thumb-carousel">
                <button
                  type="button"
                  className="pd-thumb-arrow"
                  onClick={handlePrevImage}
                  disabled={gallery.length <= 1}
                  aria-label="Previous image"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>

                <div className="pd-thumb-list">
                  {gallery.map((src, index) => (
                    <button
                      key={`${src}-${index}`}
                      type="button"
                      className={`pd-thumb-btn ${index === activeImageIndex ? 'active' : ''}`}
                      onClick={() => setActiveImageIndex(index)}
                      aria-label={`View image ${index + 1}`}
                    >
                      <img src={src} alt={`${product.name} view ${index + 1}`} />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="pd-thumb-arrow"
                  onClick={handleNextImage}
                  disabled={gallery.length <= 1}
                  aria-label="Next image"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          <div className="pd-info-col">
            <div className="pd-title-row">
              <h1 className="pd-title">{product.name}</h1>
              {(navigation.prevId || navigation.nextId) && (
                <div className="pd-product-nav">
                  {navigation.prevId && (
                    <Link
                      to={`/products/${encodeURIComponent(navigation.prevId)}`}
                      className="pd-product-nav-btn"
                      aria-label="Previous product"
                      title="Previous product"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </Link>
                  )}
                  {navigation.nextId && (
                    <Link
                      to={`/products/${encodeURIComponent(navigation.nextId)}`}
                      className="pd-product-nav-btn"
                      aria-label="Next product"
                      title="Next product"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </Link>
                  )}
                </div>
              )}
            </div>

            <div className="pd-rating-row">
              <StarRow rating={product.averageRating} size={15} />
              <button
                type="button"
                className="pd-review-count-btn"
                onClick={() => setActiveTab('reviews')}
              >
                ({product.reviewCount} {product.reviewCount === 1 ? 'customer review' : 'customer reviews'})
              </button>
            </div>

            <div className="pd-price-row">
              <span className="pd-price">{formatInr(product.price)}</span>
              {product.priceNote && <span className="pd-price-note">{product.priceNote}</span>}
              <span
                className={`pd-stock-pill ${product.availability.toLowerCase().replaceAll(' ', '-')}`}
              >
                {product.availability}
              </span>
            </div>

            <div className="pd-divider" />

            {shortSummary && <p className="pd-short-desc">{shortSummary}</p>}

            <div className="pd-purchase-row">
              <input
                type="number"
                min={1}
                max={99}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(99, Number(e.target.value) || 1)))}
                className="pd-qty-input"
                aria-label="Quantity"
              />
              <button
                type="button"
                className={`pd-add-btn ${addedFeedback ? 'added' : ''}`}
                onClick={handleAddToCart}
                disabled={product.availability === 'Out of Stock'}
              >
                {product.availability === 'Out of Stock'
                  ? 'OUT OF STOCK'
                  : addedFeedback
                    ? 'ADDED TO CART'
                    : 'ADD TO CART'}
              </button>
            </div>

            <div className="pd-secondary-actions">
              <button
                type="button"
                className={`pd-action-link ${isWishlisted ? 'active' : ''}`}
                onClick={toggleWishlist}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill={isWishlisted ? '#D71920' : 'none'}
                  stroke={isWishlisted ? '#D71920' : 'currentColor'}
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                <span>{isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
              </button>

              <a href="tel:09820498048" className="pd-action-link">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>Call 09820498048</span>
              </a>
            </div>

            <div className="pd-divider" />

            <div className="pd-meta-list">
              <div className="pd-meta-row">
                <span className="pd-meta-label">Category:</span>
                <Link
                  to={`/products?category=${encodeURIComponent(product.category)}`}
                  className="pd-meta-link"
                >
                  {getCategoryLabel(product.category)}
                </Link>
              </div>
              <div className="pd-meta-row">
                <span className="pd-meta-label">Brand:</span>
                <span>{product.brand}</span>
              </div>
              {product.tags && (
                <div className="pd-meta-row">
                  <span className="pd-meta-label">Tags:</span>
                  <span>{product.tags}</span>
                </div>
              )}
              <div className="pd-meta-row pd-share-row">
                <span className="pd-meta-label">Share this product:</span>
                <div className="pd-share-icons">
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="pd-share-btn"
                    aria-label="Copy product link"
                    title={copiedLink ? 'Copied!' : 'Copy link'}
                  >
                    {copiedLink ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                      </svg>
                    )}
                  </button>
                  <a
                    href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pd-share-btn"
                    aria-label="Share on WhatsApp"
                  >
                    WA
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pd-share-btn"
                    aria-label="Share on Facebook"
                  >
                    f
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pd-share-btn"
                    aria-label="Share on X"
                  >
                    X
                  </a>
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pd-share-btn"
                    aria-label="Share on LinkedIn"
                  >
                    in
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="pd-tabs-section" aria-label="Product Details and Reviews">
          <div className="pd-tabs-bar" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'description'}
              className={`pd-tab-btn ${activeTab === 'description' ? 'active' : ''}`}
              onClick={() => setActiveTab('description')}
            >
              Description
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reviews'}
              className={`pd-tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              Reviews ({product.reviewCount})
            </button>
          </div>

          <div className="pd-tab-panel" role="tabpanel">
            {activeTab === 'description' ? (
              <div className="pd-description-content">
                {fullDescriptionParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}

                {(product.warranty || product.fitment || product.serviceNote) && (
                  <div className="pd-spec-grid">
                    {product.fitment && (
                      <div className="pd-spec-item">
                        <span className="pd-spec-label">Fitment</span>
                        <span className="pd-spec-value">{product.fitment}</span>
                      </div>
                    )}
                    {product.warranty && (
                      <div className="pd-spec-item">
                        <span className="pd-spec-label">Warranty</span>
                        <span className="pd-spec-value">{product.warranty}</span>
                      </div>
                    )}
                    {product.serviceNote && (
                      <div className="pd-spec-item">
                        <span className="pd-spec-label">Service</span>
                        <span className="pd-spec-value">{product.serviceNote}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="pd-reviews-content">
                {reviews.length === 0 ? (
                  <p className="pd-empty-reviews">
                    No customer reviews yet. Be the first to review {product.name}.
                  </p>
                ) : (
                  <ul className="pd-review-list">
                    {reviews.map((review) => (
                      <li key={review.id} className="pd-review-item">
                        <div className="pd-review-header">
                          <strong>{review.userName}</strong>
                          <span className="pd-review-date">
                            {new Date(review.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        <StarRow rating={review.rating} size={13} />
                        <p className="pd-review-text">{review.comment}</p>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="pd-review-form-box">
                  <h3>Write a Review</h3>
                  {session?.user ? (
                    <form className="pd-review-form" onSubmit={handleReviewSubmit}>
                      {reviewError && <p className="pd-form-error">{reviewError}</p>}
                      {reviewSuccess && <p className="pd-form-success">{reviewSuccess}</p>}

                      <div className="pd-rating-picker">
                        <span>Your Rating:</span>
                        <div className="pd-star-buttons">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              className="pd-star-pick-btn"
                              onClick={() => setReviewRating(star)}
                              aria-label={`Rate ${star} out of 5`}
                            >
                              <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill={star <= reviewRating ? '#F2C94C' : 'none'}
                                stroke={star <= reviewRating ? '#E0B431' : '#BBBBBB'}
                                strokeWidth="1.8"
                              >
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                              </svg>
                            </button>
                          ))}
                        </div>
                      </div>

                      <textarea
                        rows={4}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Share your experience with this product..."
                        minLength={5}
                        maxLength={1000}
                        required
                      />

                      <button type="submit" className="pd-add-btn" disabled={isSubmittingReview}>
                        {isSubmittingReview ? 'SUBMITTING...' : 'SUBMIT REVIEW'}
                      </button>
                    </form>
                  ) : (
                    <p className="pd-review-login-prompt">
                      Please{' '}
                      <Link to={`/login?redirect=${encodeURIComponent(`/products/${product.id}`)}`}>
                        sign in
                      </Link>{' '}
                      to leave a review.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className="pd-related-section" aria-label="Related products">
            <div className="pd-related-header">
              <h2 className="pd-related-title">Related products</h2>
              <svg
                className="pd-related-wave"
                width="36"
                height="8"
                viewBox="0 0 36 8"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M1 6L6 2L11 6L16 2L21 6L26 2L31 6L35 2"
                  stroke="#D71920"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="pd-related-grid">
              {relatedProducts.map((item) => (
                <Link
                  key={item.id}
                  to={`/products/${encodeURIComponent(item.id)}`}
                  className="pd-related-card"
                >
                  <div className="pd-related-media">
                    {item.badge && (
                      <span className={`pd-badge ${item.badge.tone}`}>{item.badge.label}</span>
                    )}
                    <img
                      src={resolveProductImage(item.image)}
                      alt={item.name}
                      loading="lazy"
                    />
                  </div>
                  <div className="pd-related-meta-row">
                    <span className="pd-related-cat">
                      {getCategoryLabel(item.category)}, {item.brand}
                    </span>
                    <StarRow rating={item.averageRating} size={11} />
                  </div>
                  <h3 className="pd-related-name">{item.name}</h3>
                  <span className="pd-related-price">{formatInr(item.price)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

export default ProductDetail
