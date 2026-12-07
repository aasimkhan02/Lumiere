import { Link } from 'react-router-dom'
import './categories.css'
import carIcon from '@/assets/Icons/car.png'
import bikeIcon from '@/assets/Icons/bike.png'
import rickshawIcon from '@/assets/Icons/rickshaw.png'
import homeIcon from '@/assets/Icons/Home.png'
import liftIcon from '@/assets/Icons/Lift.png'
import solarIcon from '@/assets/Icons/Solar.png'
import inverterIcon from '@/assets/Icons/inverter.png'
import generatorIcon from '@/assets/Icons/Generator.png'

interface Category {
  id: string
  name: string
  icon: string
  href: string
}

const CATEGORIES: Category[] = [
  {
    id: 'car-batteries',
    name: 'Car Batteries',
    icon: carIcon,
    href: '/products?category=car',
  },
  {
    id: 'bike-batteries',
    name: 'Bike Batteries',
    icon: bikeIcon,
    href: '/products?category=bike',
  },
  {
    id: 'autorickshaw-batteries',
    name: 'Autorickshaw Batteries',
    icon: rickshawIcon,
    href: '/products?category=autorickshaw',
  },
  {
    id: 'home-batteries',
    name: 'Home Batteries',
    icon: homeIcon,
    href: '/products?category=home',
  },
  {
    id: 'lift-batteries',
    name: 'Lift Batteries',
    icon: liftIcon,
    href: '/products?category=lift',
  },
  {
    id: 'solar-panels',
    name: 'Solar Panels',
    icon: solarIcon,
    href: '/products?category=solar',
  },
  {
    id: 'inverters-ups',
    name: 'Inverters & UPS Systems',
    icon: inverterIcon,
    href: '/products?category=inverter-ups',
  },
  {
    id: 'generators',
    name: 'Generators',
    icon: generatorIcon,
    href: '/products?category=generator',
  },
]

const Categories = () => {
  return (
    <section className="categories-band" id="categories" aria-label="Product Categories">
      <div className="categories-band-container">
        {CATEGORIES.map((cat) => (
          <Link key={cat.id} to={cat.href} className="category-band-item">
            <div className="category-band-icon-box">
              <img
                src={cat.icon}
                alt={cat.name}
                className="category-band-icon"
                loading="lazy"
              />
            </div>
            <span className="category-band-name">{cat.name}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default Categories
