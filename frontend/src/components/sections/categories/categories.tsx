import './categories.css'
import inverterImg from './../../../assets/Products/inverter.png'
import automotiveImg from './../../../assets/Products/locomotive.png'
import inverterBatteryImg from './../../../assets/Products/Inverter battery.png'
import solarImg from './../../../assets/Products/solar.png'
import liftImg from './../../../assets/Products/Lift.png'
import industrialImg from './../../../assets/Products/industrial.png'
import gensetImg from './../../../assets/Products/genset.png'
import UPSImg from './../../../assets/Products/UPS.png'

interface Category {
  id: string
  name: string
  image: string
  href: string
}

const CATEGORIES: Category[] = [
  {
    id: 'inverter',
    name: 'Inverters',
    image: inverterImg,
    href: '#inverters',
  },
  {
    id: 'automotive',
    name: 'Automotive Battery',
    image: automotiveImg,
    href: '#automotive-battery',
  },
  {
    id: 'inverter-battery',
    name: 'Inverter Battery',
    image: inverterBatteryImg,
    href: '#inverter-battery',
  },
  {
    id: 'solar',
    name: 'Solar Solutions',
    image: solarImg,
    href: '#solar',
  },
  {
    id: 'lift-battery',
    name: 'Lift Battery',
    image: liftImg,
    href: '#lift-battery',
  },
  {
    id: 'industrial-battery',
    name: 'Industrial Battery',
    image: industrialImg,
    href: '#industrial-battery',
  },
  {
    id: 'genset',
    name: 'Genset',
    image: gensetImg,
    href: '#genset',
  },
  {
    id: 'UPS systems',
    name: 'UPS Systems',
    image: UPSImg,
    href: '#UPS'
  }
]

const Categories = () => {
  return (
    <section className="categories-section" id="categories" aria-label="Shop by Categories">
      <div className="categories-container">
        <div className="categories-header">
          <div className="categories-badge">
            <span className="badge-line" />
          </div>
          <h2 className="categories-title">Shop by Category</h2>
          <p className="categories-subtitle">
            Explore our comprehensive range of high-durability power and storage systems.
          </p>
        </div>

        <div className="categories-grid">
          {CATEGORIES.map((cat) => (
            <a key={cat.id} href={cat.href} className="category-card">
              <div className="category-box">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="category-image"
                  loading="lazy"
                />
              </div>
              <span className="category-name">{cat.name}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Categories
