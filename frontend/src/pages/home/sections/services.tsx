import type { ReactNode } from 'react'
import './services.css'

interface ServiceItem {
  id: string
  number: string
  title: string
  description: string
  icon: ReactNode
}

const SERVICES: ServiceItem[] = [
  {
    id: 'battery-installation',
    number: '/01',
    title: 'Battery Installation',
    description: 'Doorstep and in-store fitment for cars, bikes, home inverters, and commercial fleets.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="16" height="10" rx="2" ry="2" />
        <line x1="22" y1="11" x2="22" y2="13" />
        <line x1="6" y1="12" x2="10" y2="12" />
        <line x1="8" y1="10" x2="8" y2="14" />
        <line x1="12" y1="12" x2="14" y2="12" />
      </svg>
    ),
  },
  {
    id: 'inverter-setup',
    number: '/02',
    title: 'Inverter Setup',
    description: 'Complete power backup planning, neat wiring, and pure sine wave inverter commissioning.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <line x1="6" y1="12" x2="18" y2="12" />
        <circle cx="8" cy="8" r="1" fill="currentColor" />
        <circle cx="12" cy="8" r="1" fill="currentColor" />
        <circle cx="16" cy="8" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'battery-charging',
    number: '/03',
    title: 'Battery Charging',
    description: 'Controlled multi-stage bench charging to revive deeply discharged batteries safely.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
  {
    id: 'battery-diagnostics',
    number: '/04',
    title: 'Battery Diagnostics',
    description: 'Digital CCA health testing, internal resistance analysis, and alternator load checks.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    ),
  },
  {
    id: 'warranty-support',
    number: '/05',
    title: 'Warranty Support',
    description: 'Paperless manufacturer claims, fast testing certification, and instant spot replacements.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <polyline points="9 12 11 14 15 10" />
      </svg>
    ),
  },
  {
    id: 'on-site-inspection',
    number: '/06',
    title: 'On-Site Inspection',
    description: 'Rapid mobile dispatch for roadside jumpstarts, home backup checks, and site surveys.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
]

const Services = () => {
  const visibleServices = SERVICES.slice(0, 6)

  return (
    <section className="services-section" id="services" aria-label="Our Services">
      <div className="services-container">
        <div className="services-header">
          <div className="services-header-left">
            <span className="services-eyebrow-pill">OUR SERVICES</span>
            <h2 className="services-title">
              Reliable Power,
              <br />
              Fewer Headaches.
            </h2>
          </div>

          <p className="services-subtitle">
            Certified battery diagnostics, installation, and warranty support under one roof — built to keep your vehicles and backup systems running without interruption.
          </p>
        </div>

        <div className="services-grid">
          {visibleServices.map((service) => (
            <div key={service.id} className="service-unit">
              <div className="service-index-strip" aria-hidden="true">
                <span className="service-index-num">{service.number}</span>
                <div className="service-index-bars">
                  <span className="service-index-bar" />
                  <span className="service-index-bar" />
                  <span className="service-index-bar" />
                  <span className="service-index-bar" />
                  <span className="service-index-bar" />
                </div>
              </div>

              <div className="service-card">
                <div className="service-icon-box">{service.icon}</div>
                <div className="service-card-body">
                  <h3 className="service-card-title">{service.title}</h3>
                  <p className="service-card-description">{service.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Services
