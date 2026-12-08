import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import './products-catalog.css'
import locomotiveImg from '@/assets/Products/locomotive.png'
import inverterBatteryImg from '@/assets/Products/Inverter battery.png'
import inverterImg from '@/assets/Products/inverter.png'
import solarImg from '@/assets/Products/solar.png'
import industrialImg from '@/assets/Products/industrial.png'
import liftImg from '@/assets/Products/Lift.png'
import gensetImg from '@/assets/Products/genset.png'
import upsImg from '@/assets/Products/UPS.png'

type AvailabilityStatus = 'In Stock' | 'Out of Stock' | 'Pre Order'
type SortOption = 'popular' | 'price-asc' | 'price-desc'
type PricePreset = 'all' | 'under-2000' | '2000-5000' | '5000-plus'

interface CatalogProduct {
  id: string
  name: string
  category: string
  brand: string
  availability: AvailabilityStatus
  price: number
  image: string
  badge?: {
    label: string
    tone: 'red' | 'dark'
  }
  popularity: number
}

const CATEGORY_OPTIONS = [
  { id: 'car', label: 'Car' },
  { id: 'bike', label: 'Bike' },
  { id: 'autorickshaw', label: 'E-Rickshaw' },
  { id: 'inverter', label: 'Inverter' },
  { id: 'solar', label: 'Solar' },
  { id: 'lift', label: 'Lift' },
  { id: 'inverter-ups', label: 'UPS' },
  { id: 'generator', label: 'Generator' },
]

const BRAND_OPTIONS = ['Exide', 'SF Batteries', 'Amaron', 'Luminous', 'Others']

const AVAILABILITY_OPTIONS: AvailabilityStatus[] = ['In Stock', 'Out of Stock', 'Pre Order']

const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 'exide-mileage-car-battery',
    name: 'Exide Mileage Car Battery',
    category: 'car',
    brand: 'Exide',
    availability: 'In Stock',
    price: 4950,
    image: locomotiveImg,
    badge: { label: 'Best Seller', tone: 'red' },
    popularity: 9,
  },
  {
    id: 'exide-xplore-bike-battery',
    name: 'Exide Xplore Bike Battery',
    category: 'bike',
    brand: 'Exide',
    availability: 'In Stock',
    price: 1850,
    image: upsImg,
    badge: { label: 'New', tone: 'dark' },
    popularity: 8,
  },
  {
    id: 'exide-inverter-star-system',
    name: 'Exide Inverterz Star UPS',
    category: 'inverter-ups',
    brand: 'Exide',
    availability: 'In Stock',
    price: 6500,
    image: inverterImg,
    badge: { label: 'Popular', tone: 'red' },
    popularity: 7,
  },
  {
    id: 'sf-batteries-car-pro',
    name: 'SF Sonic Automotive Battery',
    category: 'car',
    brand: 'SF Batteries',
    availability: 'In Stock',
    price: 4450,
    image: locomotiveImg,
    popularity: 6,
  },
  {
    id: 'exide-erickshaw-heavy',
    name: 'Exide E-Rickshaw Heavy Duty',
    category: 'autorickshaw',
    brand: 'Exide',
    availability: 'In Stock',
    price: 8200,
    image: industrialImg,
    popularity: 5,
  },
  {
    id: 'exide-solar-tubular-battery',
    name: 'Exide Solar Battery 150Ah',
    category: 'solar',
    brand: 'Exide',
    availability: 'In Stock',
    price: 14200,
    image: solarImg,
    popularity: 4,
  },
  {
    id: 'exide-inva-tubular-150ah',
    name: 'Exide Inva Tubular 150Ah',
    category: 'inverter',
    brand: 'Exide',
    availability: 'In Stock',
    price: 13900,
    image: inverterBatteryImg,
    popularity: 3,
  },
  {
    id: 'exide-lift-backup-system',
    name: 'Exide Lift Backup Battery',
    category: 'lift',
    brand: 'Exide',
    availability: 'Pre Order',
    price: 11500,
    image: liftImg,
    popularity: 2,
  },
  {
    id: 'exide-genset-power-battery',
    name: 'Exide Genset Power Battery',
    category: 'generator',
    brand: 'Exide',
    availability: 'In Stock',
    price: 9400,
    image: gensetImg,
    popularity: 1,
  },
]

const normalizeCategoryParam = (param: string | null): string | null => {
  if (!param) return null
  if (param === 'home') return 'inverter'
  return param
}

const ProductsCatalog = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCategory = normalizeCategoryParam(searchParams.get('category'))

  const [selectedCategory, setSelectedCategory] = useState<string | null>(initialCategory)
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null)
  const [selectedAvailability, setSelectedAvailability] = useState<AvailabilityStatus | null>(null)
  const [maxPrice, setMaxPrice] = useState<number>(25000)
  const [pricePreset, setPricePreset] = useState<PricePreset>('all')
  const [sortBy, setSortBy] = useState<SortOption>('popular')
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({})
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false)

  const handleCategoryClick = (categoryId: string) => {
    const next = selectedCategory === categoryId ? null : categoryId
    setSelectedCategory(next)
    if (next) {
      setSearchParams({ category: next })
    } else {
      setSearchParams({})
    }
  }

  const handlePresetClick = (preset: PricePreset) => {
    const next = pricePreset === preset ? 'all' : preset
    setPricePreset(next)
    if (next === 'under-2000') {
      setMaxPrice(2000)
    } else {
      setMaxPrice(25000)
    }
  }

  const handleResetFilters = () => {
    setSelectedCategory(null)
    setSelectedBrand(null)
    setSelectedAvailability(null)
    setPricePreset('all')
    setMaxPrice(25000)
    setSearchParams({})
  }

  const handleAddToCart = (id: string) => {
    setAddedIds((prev) => ({ ...prev, [id]: true }))
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [id]: false }))
    }, 1500)
  }

  const hasActiveFilters = Boolean(
    selectedCategory || selectedBrand || selectedAvailability || pricePreset !== 'all' || maxPrice < 25000
  )

  const filteredProducts = useMemo(() => {
    const list = CATALOG_PRODUCTS.filter((item) => {
      if (selectedCategory && item.category !== selectedCategory) return false
      if (selectedBrand && item.brand !== selectedBrand) return false
      if (selectedAvailability && item.availability !== selectedAvailability) return false
      if (item.price > maxPrice) return false

      if (pricePreset === 'under-2000' && item.price >= 2000) return false
      if (pricePreset === '2000-5000' && (item.price < 2000 || item.price > 5000)) return false
      if (pricePreset === '5000-plus' && item.price <= 5000) return false

      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price
      if (sortBy === 'price-desc') return b.price - a.price
      return b.popularity - a.popularity
    })
  }, [selectedCategory, selectedBrand, selectedAvailability, maxPrice, pricePreset, sortBy])

  const sliderProgress = ((maxPrice - 1500) / (25000 - 1500)) * 100

  return (
    <section className="catalog-section" aria-label="Exide Batteries Catalog">
      <div className="catalog-container">
        <nav className="catalog-breadcrumb" aria-label="Breadcrumb">
          <Link to="/" className="breadcrumb-home" aria-label="Home">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
            </svg>
          </Link>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current">Products</span>
        </nav>

        <header className="catalog-header">
          <h1 className="catalog-title">
            Exide Batteries
            <br />
            <span className="catalog-title-accent">Power That Lasts</span>
          </h1>

          <div className="catalog-header-meta">
            <p className="catalog-subtitle">
              Reliable performance. Longer life. Unmatched quality.
            </p>

            <div className="catalog-controls-row">
              <button
                type="button"
                className="catalog-mobile-filter-btn"
                onClick={() => setIsMobileFilterOpen((prev) => !prev)}
                aria-expanded={isMobileFilterOpen}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="4" y1="21" x2="4" y2="14" />
                  <line x1="4" y1="10" x2="4" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12" y2="3" />
                  <line x1="20" y1="21" x2="20" y2="16" />
                  <line x1="20" y1="12" x2="20" y2="3" />
                  <line x1="1" y1="14" x2="7" y2="14" />
                  <line x1="9" y1="8" x2="15" y2="8" />
                  <line x1="17" y1="16" x2="23" y2="16" />
                </svg>
                <span>Filters</span>
              </button>

              <label className="catalog-sort-box">
                <span className="catalog-sort-label">Sort by:</span>
                <select
                  className="catalog-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort products"
                >
                  <option value="popular">Most Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </label>
            </div>
          </div>
        </header>

        <div className="catalog-layout">
          <aside className={`catalog-sidebar ${isMobileFilterOpen ? 'open' : ''}`} aria-label="Product Filters">
            <div className="filter-top-row">
              <div className="filter-heading-group">
                <span className="filter-accent-line" />
                <h2 className="filter-heading">Filter</h2>
              </div>
              {hasActiveFilters && (
                <button type="button" className="filter-reset-btn" onClick={handleResetFilters}>
                  Reset
                </button>
              )}
            </div>

            <div className="filter-group">
              <h3 className="filter-group-title">By Category</h3>
              <div className="filter-pills">
                {CATEGORY_OPTIONS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`filter-pill filter-pill-dark ${selectedCategory === cat.id ? 'active' : ''}`}
                    onClick={() => handleCategoryClick(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <h3 className="filter-group-title">Price Range</h3>
              <span className="filter-price-readout">
                ₹500 &ndash; ₹{maxPrice.toLocaleString('en-IN')}
              </span>
              <input
                type="range"
                min={1500}
                max={25000}
                step={500}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value))
                  setPricePreset('all')
                }}
                className="filter-range-slider"
                style={{
                  background: `linear-gradient(90deg, #181818 ${sliderProgress}%, #E5E7EB ${sliderProgress}%)`,
                }}
                aria-label="Maximum Price Range"
              />
              <div className="filter-pills">
                <button
                  type="button"
                  className={`filter-pill filter-pill-dark ${pricePreset === 'under-2000' ? 'active' : ''}`}
                  onClick={() => handlePresetClick('under-2000')}
                >
                  Under ₹2,000
                </button>
                <button
                  type="button"
                  className={`filter-pill filter-pill-dark ${pricePreset === '2000-5000' ? 'active' : ''}`}
                  onClick={() => handlePresetClick('2000-5000')}
                >
                  ₹2,000 &ndash; ₹5,000
                </button>
                <button
                  type="button"
                  className={`filter-pill filter-pill-dark ${pricePreset === '5000-plus' ? 'active' : ''}`}
                  onClick={() => handlePresetClick('5000-plus')}
                >
                  ₹5,000+
                </button>
              </div>
            </div>

            <div className="filter-group">
              <h3 className="filter-group-title">Brand</h3>
              <div className="filter-pills">
                {BRAND_OPTIONS.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    className={`filter-pill filter-pill-red ${selectedBrand === brand ? 'active' : ''}`}
                    onClick={() => setSelectedBrand((prev) => (prev === brand ? null : brand))}
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <h3 className="filter-group-title">Availability</h3>
              <div className="filter-pills">
                {AVAILABILITY_OPTIONS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`filter-pill filter-pill-red ${selectedAvailability === status ? 'active' : ''}`}
                    onClick={() => setSelectedAvailability((prev) => (prev === status ? null : status))}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div className="catalog-results">
            {filteredProducts.length > 0 ? (
              <div className="catalog-grid">
                {filteredProducts.map((product) => {
                  const isAdded = Boolean(addedIds[product.id])
                  return (
                    <article key={product.id} className="catalog-card">
                      {product.badge && (
                        <span className={`catalog-card-badge ${product.badge.tone}`}>
                          {product.badge.label}
                        </span>
                      )}

                      <div className="catalog-card-media">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="catalog-card-img"
                          loading="lazy"
                        />
                      </div>

                      <div className="catalog-card-info">
                        <h3 className="catalog-card-title">{product.name}</h3>
                        <span className="catalog-card-price">
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="catalog-card-footer">
                        <button
                          type="button"
                          className={`catalog-add-btn ${isAdded ? 'added' : ''}`}
                          onClick={() => handleAddToCart(product.id)}
                        >
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <circle cx="9" cy="21" r="1" />
                            <circle cx="20" cy="21" r="1" />
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                          </svg>
                          <span>{isAdded ? 'Added' : 'Add to Cart'}</span>
                        </button>

                        <span className="catalog-card-arrow" aria-hidden="true">
                          &rarr;
                        </span>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : (
              <div className="catalog-empty">
                <h3 className="catalog-empty-title">No batteries match your selection</h3>
                <p className="catalog-empty-text">
                  Try clearing one or more filters to view all available Exide and SF Batteries.
                </p>
                <button type="button" className="catalog-empty-btn" onClick={handleResetFilters}>
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ProductsCatalog
