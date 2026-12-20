import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard, { type ProductItem } from '@/components/ui/product-card.tsx'
import {
  fetchFeaturedProducts,
  formatInr,
  getCategoryLabel,
  resolveProductImage,
  type ProductRecord,
} from '@/lib/products-api.ts'
import './featured-products.css'

const toProductCardItem = (product: ProductRecord): ProductItem => ({
  id: product.id,
  name: product.name,
  fitment: product.fitment || `${product.brand} • ${getCategoryLabel(product.category)}`,
  image: resolveProductImage(product.image),
  warranty: product.warranty || 'Manufacturer Warranty Included',
  serviceNote: product.serviceNote || 'Store & Doorstep Support',
  price: formatInr(product.price),
  priceNote: product.priceNote || product.availability,
  href: `/products?selected=${encodeURIComponent(product.id)}`,
})

const FeaturedProducts = () => {
  const [products, setProducts] = useState<ProductRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    fetchFeaturedProducts()
      .then((list) => {
        if (active) {
          setProducts(list)
          setError('')
        }
      })
      .catch(() => {
        if (active) {
          setError('Unable to load featured products right now.')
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

  return (
    <section className="featured-section" id="featured-products" aria-label="Featured Products">
      <div className="featured-container">
        <div className="featured-header">
          <h2 className="featured-title">Featured Products</h2>
          <Link to="/products" className="featured-see-all">
            <span>See All</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>

        {isLoading ? (
          <p className="featured-state-message">Loading featured products...</p>
        ) : error ? (
          <p className="featured-state-message">{error}</p>
        ) : products.length === 0 ? (
          <p className="featured-state-message">
            No featured products selected yet. Check out our full catalog.
          </p>
        ) : (
          <div className="featured-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={toProductCardItem(product)} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default FeaturedProducts
