import { Link } from 'react-router-dom'
import './product-card.css'

export interface ProductItem {
  id: string
  name: string
  fitment: string
  image: string
  warranty: string
  serviceNote: string
  price: string
  priceNote: string
  href: string
}

interface ProductCardProps {
  product: ProductItem
}

const ProductCard = ({ product }: ProductCardProps) => {
  return (
    <article className="product-card">
      <div className="product-card-media">
        <img
          src={product.image}
          alt={product.name}
          className="product-card-img"
          loading="lazy"
        />
      </div>

      <span className="product-card-fitment">{product.fitment}</span>
      <h3 className="product-card-title">{product.name}</h3>

      <ul className="product-card-specs">
        <li className="product-card-spec">
          <svg
            className="product-spec-icon product-spec-icon-warranty"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <polyline points="9 12 11 14 15 10" />
          </svg>
          <span>{product.warranty}</span>
        </li>

        <li className="product-card-spec">
          <svg
            className="product-spec-icon product-spec-icon-delivery"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="1" y="3" width="15" height="13" />
            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
            <circle cx="5.5" cy="18.5" r="2.5" />
            <circle cx="18.5" cy="18.5" r="2.5" />
          </svg>
          <span>{product.serviceNote}</span>
        </li>
      </ul>

      <div className="product-card-divider" />

      <div className="product-card-footer">
        <div className="product-card-price-group">
          <span className="product-card-price">{product.price}</span>
          <span className="product-card-price-note">{product.priceNote}</span>
        </div>

        <Link to={product.href} className="product-card-cta">
          Select &amp; Book
        </Link>
      </div>
    </article>
  )
}

export default ProductCard
