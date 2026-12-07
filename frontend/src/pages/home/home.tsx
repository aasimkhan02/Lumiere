import './home.css'
import Hero from './sections/hero.tsx'
import Categories from './sections/categories.tsx'
import FeaturedProducts from './sections/featured-products.tsx'
import Services from './sections/services.tsx'
import LocationBanner from './sections/location-banner.tsx'
import Testimonials from './sections/testimonials.tsx'
import exideImg from '@/assets/Exide.png'

const Home = () => {
  return (
    <main className="home">
      <Hero />
      <Categories />
      <div className="home-banner-container">
        <img className="home-banner-img" src={exideImg} alt="Exide" />
      </div>
      <FeaturedProducts />
      <Services />
      <LocationBanner />
      <Testimonials />
    </main>
  )
}

export default Home
