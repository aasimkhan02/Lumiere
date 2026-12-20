import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import "./hero.css"
import heroImg from '@/assets/products.webp'
import heroBg from '@/assets/hero background.png'



const getStoreStatus = () => {
  const now = new Date()
  const day = now.getDay()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()

  const isFriday = day === 5

  const openMinutes = 600
  const closeMinutes = 1290

  const isOpen = !isFriday && currentMinutes >= openMinutes && currentMinutes < closeMinutes

  return {
    isOpen,
    label: isFriday ? 'Closed Today' : isOpen ? 'Open Now' : 'Closed',
    detail: isFriday
      ? 'Opens Saturday 10:00 AM'
      : isOpen
        ? 'Closes at 9:30 PM'
        : currentMinutes < openMinutes
          ? 'Opens today 10:00 AM'
          : 'Opens tomorrow 10:00 AM',
  }
}



const Hero = () => {
  const [status, setStatus] = useState(getStoreStatus)

  useEffect(() => {
    const timer = setInterval(() => {
      setStatus(getStoreStatus())
    }, 60000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="hero" style={{ backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.8)), url("${heroBg}")` }}>
      <div className="hero-container">
        <div className="hero-content">
          <div className={`hero-status ${status.isOpen ? 'open' : 'closed'}`}>
            <span className="status-dot" />
            <span className="status-label">{status.label}</span>
            <span className="status-divider">•</span>
            <span className="status-detail">{status.detail}</span>
          </div>

          <h1 className="hero-title">
            Complete Power Solutions.<br />
            <span className="highlight">All Under One Roof.</span>
          </h1>

          <p className="hero-description">
            Power solutions for every need, from automotive and home to industrial and lift applications, with reliable inverter, generator and solar systems.          </p>

          <div className="hero-actions">
            <Link to="/products" className="hero-btn-primary">
              Shop Products &rarr;
            </Link>
            <a href="#find-battery" className="hero-btn-secondary">
              Find Your Battery
            </a>
          </div>
        </div>

        <div className="hero-image-wrapper">
          <img className="hero-image" src={heroImg} alt="Complete Power Solutions" />
        </div>
      </div>
    </div>
  )
}

export default Hero
