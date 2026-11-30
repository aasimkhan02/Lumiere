import { useState, useEffect, useCallback } from 'react'
import './testimonials.css'

interface Testimonial {
  id: string
  name: string
  role: string
  content: string
  rating: number
  service: string
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: 'rahul-sharma',
    name: 'Rahul Sharma',
    role: 'Automotive Customer',
    service: 'On-Site Breakdown Assist',
    rating: 5,
    content: 'Got stranded on the highway with a completely dead battery. Their mobile dispatch team reached me in under 35 minutes, tested the alternator, and installed a fresh Exide battery on the spot. Absolute lifesavers!',
  },
  {
    id: 'meera-nambiar',
    name: 'Meera Nambiar',
    role: 'Homeowner, Whitefield',
    service: 'Solar Hybrid Inverter',
    rating: 5,
    content: 'Installed a 5kW rooftop solar hybrid setup for our independent home. Power backup during monsoon blackouts has been 100% seamless, and our monthly electricity bills are down by over 70%. Top-notch engineering.',
  },
  {
    id: 'rajeshwar-rao',
    name: 'Rajeshwar Rao',
    role: 'Plant Manager, Sri City',
    service: 'Industrial & Lift Batteries',
    rating: 5,
    content: 'We depend on Lumiere for heavy forklift traction batteries and warehouse emergency lift systems. Their scheduled diagnostics and pro-rata warranty service keep our operations running with zero unscheduled downtime.',
  },
  {
    id: 'sunita-verma',
    name: 'Sunita Verma',
    role: 'Residential Client',
    service: 'Inverter Battery Replacement',
    rating: 5,
    content: 'The exchange process for my old inverter battery was effortless. The team arrived promptly, tested the wiring thoroughly, credited my scrap battery value, and activated my warranty digitally on my phone.',
  },
  {
    id: 'amit-deshmukh',
    name: 'Amit Deshmukh',
    role: 'Logistics Fleet Director',
    service: 'Commercial Vehicle Fleet',
    rating: 5,
    content: 'Managing a 40+ transport vehicle fleet requires dependability. Lumiere supplies certified heavy-duty batteries with on-site quarterly health checks, significantly extending our battery lifecycle across the board.',
  },
]

const Testimonials = () => {
  const [currentIndex, setCurrentIndex] = useState(0)

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? TESTIMONIALS.length - 1 : prev - 1))
  }, [])

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === TESTIMONIALS.length - 1 ? 0 : prev + 1))
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      handleNext()
    }, 6000)
    return () => clearInterval(timer)
  }, [handleNext])

  return (
    <section className="testimonials-section" id="testimonials" aria-label="Customer Testimonials">
      <div className="testimonials-container">
        <div className="testimonials-header">
          <div className="testimonials-badge">
            <span className="badge-line" />
          </div>
          <h2 className="testimonials-title">What Our Clients Say</h2>
          <p className="testimonials-subtitle">
            Trusted by over 50,000+ drivers, homeowners, and commercial facilities across the region.
          </p>
        </div>

        <div className="testimonials-slider">
          <button
            type="button"
            className="slider-control prev"
            onClick={handlePrev}
            aria-label="Previous Testimonial"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <div className="slider-card-window">
            <div className="testimonial-card">
              <div className="testimonial-stars" aria-label={`${TESTIMONIALS[currentIndex].rating} stars`}>
                {[...Array(TESTIMONIALS[currentIndex].rating)].map((_, i) => (
                  <svg key={i} width="18" height="18" viewBox="0 0 24 24" fill="#F2C94C">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>

              <blockquote className="testimonial-quote">
                &ldquo;{TESTIMONIALS[currentIndex].content}&rdquo;
              </blockquote>

              <div className="testimonial-author">
                <div className="author-avatar">
                  {TESTIMONIALS[currentIndex].name.charAt(0)}
                </div>
                <div className="author-meta">
                  <h4 className="author-name">{TESTIMONIALS[currentIndex].name}</h4>
                  <p className="author-role">
                    {TESTIMONIALS[currentIndex].role} &bull; <span className="author-service">{TESTIMONIALS[currentIndex].service}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="slider-control next"
            onClick={handleNext}
            aria-label="Next Testimonial"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        <div className="slider-dots" aria-label="Slide Selection">
          {TESTIMONIALS.map((t, index) => (
            <button
              key={t.id}
              type="button"
              className={`slider-dot ${index === currentIndex ? 'active' : ''}`}
              onClick={() => setCurrentIndex(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default Testimonials
