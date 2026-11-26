import { useState, useEffect } from 'react'
import './navbar.css'
import logo from './../../../assets/Logo.png'

interface SubItem {
  label: string
  href: string
}

interface NavItem {
  label: string
  href: string
  subItems?: SubItem[]
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Products',
    href: '#products',
    subItems: [
      { label: 'Automotive Batteries', href: '#automotive' },
      { label: 'Inverter & UPS Batteries', href: '#inverter-ups' },
      { label: 'Solar Solutions', href: '#solar' },
      { label: 'Commercial Vehicle Batteries', href: '#commercial' },
    ],
  },
  {
    label: 'Services',
    href: '#services',
    subItems: [
      { label: 'Battery Health Check', href: '#health-check' },
      { label: 'Doorstep Installation', href: '#installation' },
      { label: 'Emergency Jumpstart', href: '#jumpstart' },
      { label: 'Battery Recycling', href: '#recycling' },
    ],
  },
  { label: 'Know Your Battery', href: '#know-your-battery' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [expandedMobileDropdowns, setExpandedMobileDropdowns] = useState<Record<string, boolean>>({})

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false)
        setActiveDropdown(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev)
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  const toggleMobileDropdown = (label: string) => {
    setExpandedMobileDropdowns((prev) => ({
      ...prev,
      [label]: !prev[label],
    }))
  }

  return (
    <header className="navbar-wrapper">
      <nav className="navbar" aria-label="Main Navigation">
        {/* Left: Brand Logo & Title */}
        <div className="navbar-left">
          <a href="/" className="navbar-brand" onClick={closeMobileMenu}>
            <img src={logo} alt="Lumiere Logo" className="navbar-logo-img" />
            <span className="navbar-brand-name">Lumiere</span>
          </a>
        </div>

        {/* Center: Navigation Links (Desktop & Tablet) */}
        <ul className="navbar-center">
          {NAV_ITEMS.map((item) => (
            <li
              key={item.label}
              className={`navbar-item ${item.subItems ? 'has-dropdown' : ''}`}
              onMouseEnter={() => item.subItems && setActiveDropdown(item.label)}
              onMouseLeave={() => item.subItems && setActiveDropdown(null)}
            >
              <a
                href={item.href}
                className="navbar-link"
                aria-expanded={item.subItems ? activeDropdown === item.label : undefined}
                aria-haspopup={item.subItems ? 'true' : undefined}
              >
                {item.label}
                {item.subItems && (
                  <svg
                    className={`dropdown-chevron ${activeDropdown === item.label ? 'open' : ''}`}
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                )}
              </a>

              {/* Desktop Dropdown Menu */}
              {item.subItems && activeDropdown === item.label && (
                <ul className="navbar-dropdown">
                  {item.subItems.map((sub) => (
                    <li key={sub.label}>
                      <a href={sub.href} className="dropdown-link">
                        {sub.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>

        {/* Right: Actions */}
        <div className="navbar-right">
          {/* Search Icon */}
          <button type="button" className="navbar-icon-btn" aria-label="Search">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>

          {/* Cart Icon */}
          <a href="#cart" className="navbar-icon-btn" aria-label="Shopping Cart">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </a>

          {/* Desktop/Tablet CTA Button */}
          <button type="button" className="navbar-action-btn desktop-cta">
            Book a Service
          </button>

          {/* Mobile Hamburger Toggle Button */}
          <button
            type="button"
            className={`navbar-hamburger ${isMobileMenuOpen ? 'open' : ''}`}
            onClick={toggleMobileMenu}
            aria-label={isMobileMenuOpen ? 'Close Menu' : 'Open Menu'}
            aria-expanded={isMobileMenuOpen}
          >
            <span className="hamburger-line" />
            <span className="hamburger-line" />
            <span className="hamburger-line" />
          </button>
        </div>
      </nav>

      {/* Mobile Slide-Out Drawer & Backdrop Overlay */}
      <div
        className={`navbar-overlay ${isMobileMenuOpen ? 'visible' : ''}`}
        onClick={closeMobileMenu}
        aria-hidden="true"
      />

      <aside
        className={`navbar-mobile-drawer ${isMobileMenuOpen ? 'open' : ''}`}
        aria-label="Mobile Navigation"
      >
        <div className="drawer-header">
          <div className="drawer-brand">
            <img src={logo} alt="Lumiere Logo" className="navbar-logo-img" />
            <span className="navbar-brand-name">Lumiere</span>
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={closeMobileMenu}
            aria-label="Close Navigation Menu"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="drawer-body">
          <ul className="drawer-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.label} className="drawer-item">
                {item.subItems ? (
                  <div>
                    <button
                      type="button"
                      className="drawer-link-btn"
                      onClick={() => toggleMobileDropdown(item.label)}
                      aria-expanded={!!expandedMobileDropdowns[item.label]}
                    >
                      <span>{item.label}</span>
                      <svg
                        className={`drawer-chevron ${expandedMobileDropdowns[item.label] ? 'open' : ''}`}
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>
                    {expandedMobileDropdowns[item.label] && (
                      <ul className="drawer-sublinks">
                        {item.subItems.map((sub) => (
                          <li key={sub.label}>
                            <a
                              href={sub.href}
                              className="drawer-sublink"
                              onClick={closeMobileMenu}
                            >
                              {sub.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  <a
                    href={item.href}
                    className="drawer-link"
                    onClick={closeMobileMenu}
                  >
                    {item.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="drawer-footer">
          <button
            type="button"
            className="navbar-action-btn mobile-cta"
            onClick={closeMobileMenu}
          >
            Book a Service
          </button>
        </div>
      </aside>
    </header>
  )
}

export default Navbar
