import './home.css'
import Hero from '../../components/sections/hero/hero.tsx'
import StatsBand from '../../components/sections/stats-band/stats-band.tsx'
import Categories from '../../components/sections/categories/categories.tsx'
import Services from '../../components/sections/services/services.tsx'
import LocationBanner from '../../components/sections/location-banner/location-banner.tsx'
import Testimonials from '../../components/sections/testimonials/testimonials.tsx'
import exideImg from './../../assets/Exide.png'

const Home = () => {
  return (
    <main className="home">
      <Hero />
      <StatsBand />
      <Categories />
      <div className="home-banner-container">
        <img className="home-banner-img" src={exideImg} alt="Exide" />
      </div>
      <Services />
      <LocationBanner />
      <Testimonials />
    </main>
  )
}

export default Home
