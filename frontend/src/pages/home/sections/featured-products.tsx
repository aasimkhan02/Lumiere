import { Link } from 'react-router-dom'
import ProductCard, { type ProductItem } from '@/components/ui/product-card.tsx'
import './featured-products.css'
import mileageBatteryImg from '@/assets/Products/locomotive.png'
import tubularBatteryImg from '@/assets/Products/Inverter battery.png'
import inverterImg from '@/assets/Products/inverter.png'

const FEATURED_PRODUCTS: ProductItem[] = [
  {
    id: 'exide-mileage-red-35ah',
    name: 'Exide Mileage Red 35Ah',
    fitment: 'Best for Swift, i20 & Baleno',
    image: mileageBatteryImg,
    warranty: '55 Months Total Warranty',
    serviceNote: 'Free 30-Min Doorstep Fitting',
    price: '₹4,850',
    priceNote: 'With old battery swap',
    href: '/products?selected=exide-mileage-red-35ah',
  },
  {
    id: 'exide-inva-tubular-150ah',
    name: 'Exide Inva Tubular 150Ah',
    fitment: 'Best for Homes, Villas & Offices',
    image: tubularBatteryImg,
    warranty: '60 Months Total Warranty',
    serviceNote: 'Free Same-Day Installation',
    price: '₹13,900',
    priceNote: 'With old battery swap',
    href: '/products?selected=exide-inva-tubular-150ah',
  },
  {
    id: 'exide-inverterz-star-1125va',
    name: 'Exide Inverterz Star 1125VA',
    fitment: 'Best for 2–3 BHK Power Backup',
    image: inverterImg,
    warranty: '24 Months Manufacturer Warranty',
    serviceNote: 'Free Setup & Load Testing',
    price: '₹6,450',
    priceNote: 'Pure sine wave digital UPS',
    href: '/products?selected=exide-inverterz-star-1125va',
  },
]

const FeaturedProducts = () => {
  const showcasedProducts = FEATURED_PRODUCTS.slice(0, 3)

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

        <div className="featured-grid">
          {showcasedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturedProducts
