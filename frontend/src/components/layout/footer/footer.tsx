import './footer.css'
import logo from '../../../assets/Logo.png'

const PRODUCT_LINKS = [
  { label: 'Automotive Batteries (Car & Bike)', href: '#automotive' },
  { label: 'Inverter & Tall Tubular Batteries', href: '#inverter-battery' },
  { label: 'Pure Sine Wave Inverters', href: '#inverters' },
  { label: 'Solar Panels & Hybrid Systems', href: '#solar' },
  { label: 'Commercial Truck & Bus Batteries', href: '#commercial' },
  { label: 'Lift & Elevator Backup Systems', href: '#lift-battery' },
  { label: 'Genset & Heavy Generator Batteries', href: '#genset' },
  { label: 'Industrial Stationary & Motive Power', href: '#industrial' },
]

const SERVICE_LINKS = [
  { label: 'Doorstep Battery Installation', href: '#services' },
  { label: '24/7 Roadside Jumpstart Fleet', href: '#services' },
  { label: 'Free Electrical & Alternator Check', href: '#services' },
  { label: 'Computerized Battery Diagnostics', href: '#services' },
  { label: 'Instant Spot Warranty Settlement', href: '#services' },
  { label: 'Solar Rooftop System Design', href: '#services' },
  { label: 'Generator Preventive Maintenance', href: '#services' },
  { label: 'Eco-Friendly Old Battery Scrap Buyback', href: '#services' },
]

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="footer-root" aria-label="Site Footer">
      <div className="footer-emergency-strip">
        <div className="footer-emergency-inner">
          <div className="footer-emergency-content">
            <div className="footer-emergency-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
            </div>
            <div className="footer-emergency-text">
              <h3 className="footer-emergency-title">Facing a Power or Battery Emergency?</h3>
              <p className="footer-emergency-subtitle">
                Our mobile technician vans arrive at your location in 60 minutes or less with heavy-duty jumpstarters and fresh batteries.
              </p>
            </div>
          </div>
          <div className="footer-emergency-actions">
            <a href="tel:+919876543210" className="footer-emergency-call-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span>+91 98765 43210</span>
            </a>
            <a href="#services" className="footer-emergency-service-btn">
              <span>View Service Centers</span>
            </a>
          </div>
        </div>
      </div>

      <div className="footer-main-container">
        <div className="footer-columns-grid">
          <div className="footer-column footer-brand-col">
            <a href="/" className="footer-brand-logo-link" aria-label="Lumiere Home">
              <img src={logo} alt="Lumiere Batteries and Inverters" className="footer-brand-logo" />
            </a>
            <p className="footer-brand-about">
              South India's leading authorized Exide energy partner and power engineering specialist. Supplying 100% factory-fresh automotive, industrial, and solar storage solutions since 2014.
            </p>
            <div className="footer-brand-credentials">
              <span className="footer-cred-badge">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <polyline points="9 12 11 14 15 10" />
                </svg>
                Authorized Exide Partner
              </span>
              <span className="footer-cred-badge">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 14 14" />
                </svg>
                ISO 9001:2015 Certified
              </span>
            </div>
            <div className="footer-social-links" aria-label="Social media links">
              <a href="https://facebook.com" className="footer-social-icon" aria-label="Facebook" target="_blank" rel="noopener noreferrer">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a href="https://instagram.com" className="footer-social-icon" aria-label="Instagram" target="_blank" rel="noopener noreferrer">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a href="https://linkedin.com" className="footer-social-icon" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect x="2" y="9" width="4" height="12" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a href="https://twitter.com" className="footer-social-icon" aria-label="X / Twitter" target="_blank" rel="noopener noreferrer">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4l11.733 16h4.267l-11.733-16z" />
                  <path d="M4 20l6.768-6.768m2.464-2.464L20 4" />
                </svg>
              </a>
            </div>
          </div>

          <div className="footer-column">
            <h4 className="footer-col-heading">Products</h4>
            <ul className="footer-nav-list">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="footer-nav-link">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-column">
            <h4 className="footer-col-heading">Our Services</h4>
            <ul className="footer-nav-list">
              {SERVICE_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="footer-nav-link">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-column footer-contact-col">
            <h4 className="footer-col-heading">Reach Us</h4>
            <address className="footer-contact-details">
              <div className="footer-contact-row">
                <div className="footer-contact-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div className="footer-contact-info">
                  <span className="footer-contact-highlight">Central Hub & Showroom</span>
                  <span>Royal Complex, Old Mumbai-Pune Road, Kausa, Mumbra, Thane &ndash; 400612</span>
                </div>
              </div>

              <div className="footer-contact-row">
                <div className="footer-contact-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
                <div className="footer-contact-info">
                  <span className="footer-contact-highlight">Customer Support</span>
                  <a href="mailto:care@lumierepower.com" className="footer-text-link">
                    care@lumierepower.com
                  </a>
                </div>
              </div>

              <div className="footer-contact-row">
                <div className="footer-contact-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div className="footer-contact-info">
                  <span className="footer-contact-highlight">Working Hours</span>
                  <span>Mon – Sat: 8:00 AM – 9:00 PM</span>
                  <span className="footer-hours-sub">Emergency Breakdown Support: 24/7</span>
                </div>
              </div>
            </address>
          </div>
        </div>
      </div>

      <div className="footer-bottom-bar">
        <div className="footer-bottom-inner">
          <p className="footer-copyright">
            &copy; {new Date().getFullYear()} Lumiere Power Solutions. All rights reserved. Authorized Exide Battery & Inverter Partner.
          </p>

          <div className="footer-legal-links">
            <a href="#privacy" className="footer-legal-link">Privacy Policy</a>
            <span className="footer-legal-sep" />
            <a href="#terms" className="footer-legal-link">Terms of Service</a>
            <span className="footer-legal-sep" />
            <a href="#warranty" className="footer-legal-link">Warranty Guidelines</a>
            <span className="footer-legal-sep" />
            <a href="#sitemap" className="footer-legal-link">Sitemap</a>
          </div>

          <button
            type="button"
            className="footer-back-to-top"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="18 15 12 9 6 15" />
            </svg>
            <span>Top</span>
          </button>
        </div>
      </div>
    </footer>
  )
}

export default Footer
