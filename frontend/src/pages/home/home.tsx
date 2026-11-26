import './home.css'
import Hero from '../../components/sections/hero/hero.tsx'
import FeaturesBand from '../../components/sections/features-band/features-band.tsx'

const Home = () => {
  return (
    <main className="home">
      <Hero />
      <FeaturesBand />
    </main>
  )
}

export default Home
