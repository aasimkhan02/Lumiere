import './home.css'
import Hero from '../../components/sections/hero/hero.tsx'
import FeaturesBand from '../../components/sections/features-band/features-band.tsx'
import Categories from '../../components/sections/categories/categories.tsx'

const Home = () => {
  return (
    <main className="home">
      <Hero />
      <FeaturesBand />
      <Categories />
    </main>
  )
}

export default Home
