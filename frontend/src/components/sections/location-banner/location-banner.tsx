import './location-banner.css'

const LocationBanner = () => {
  return (
    <section className="location-section" id="location" aria-label="Store Location & Contact">
      <div className="location-container">
        <div className="location-banner">
          <div className="location-banner-glow" />

          <div className="location-grid">
            <div className="location-contact-col">
              <div className="location-badge">
                <span className="location-badge-dot" />
                <span className="location-badge-text">OFFICIAL EXIDE DEALER &bull; MUMBRA</span>
              </div>

              <h2 className="location-heading">Visit Our Mumbra Store</h2>
              <p className="location-subheading">
                Drop in for computerized battery health diagnostics, drive-in installation, or instant warranty replacement.
              </p>

              <div className="location-info-list">
                <div className="location-info-card">
                  <div className="location-info-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  <div className="location-info-body">
                    <span className="location-info-label">Address</span>
                    <p className="location-info-text">
                      Shop No. 4 &amp; 5, Royal Complex, Old Mumbai-Pune Road, Kausa, Mumbra, Thane, Maharashtra &ndash; 400612
                    </p>
                    <span className="location-info-sub">Landmark: Near Kausa Bypass Junction</span>
                  </div>
                </div>

                <div className="location-info-card">
                  <div className="location-info-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </div>
                  <div className="location-info-body">
                    <span className="location-info-label">Phone Number</span>
                    <a href="tel:+919876543210" className="location-info-link">
                      +91 98765 43210
                    </a>
                    <span className="location-info-sub">Available Mon &ndash; Sun: 8:30 AM &ndash; 9:30 PM (24/7 Breakdown Fleet)</span>
                  </div>
                </div>

                <div className="location-info-card">
                  <div className="location-info-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  </div>
                  <div className="location-info-body">
                    <span className="location-info-label">Email</span>
                    <a href="mailto:mumbra@lumierepower.com" className="location-info-link">
                      mumbra@lumierepower.com
                    </a>
                    <span className="location-info-sub">Quick responses for quotes and corporate inquiries</span>
                  </div>
                </div>
              </div>

              <div className="location-actions">
                <a
                  href="https://maps.google.com/?q=Mumbra+Thane"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="location-cta-btn location-cta-primary"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="3 11 22 2 13 21 11 13 3 11" />
                  </svg>
                  <span>Get Directions</span>
                </a>
                <a href="tel:+919876543210" className="location-cta-btn location-cta-secondary">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <span>Call Store</span>
                </a>
              </div>
            </div>

            <div className="location-map-col">
              <div className="location-map-wrapper">
                <div className="location-map-top-bar">
                  <div className="location-map-tag">
                    <span className="location-map-pin-icon">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </span>
                    <span>Lumiere Power Solutions &bull; Mumbra, Thane</span>
                  </div>
                  <a
                    href="https://maps.google.com/?q=Mumbra+Thane"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="location-map-open-link"
                  >
                    View Larger Map &rarr;
                  </a>
                </div>

                <div className="location-iframe-container">
                  <iframe
                    title="Lumiere Mumbra Store Location Map"
                    src="https://maps.google.com/maps?q=Mumbra,+Thane,+Maharashtra&t=&z=14&ie=UTF8&iwloc=&output=embed"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default LocationBanner
