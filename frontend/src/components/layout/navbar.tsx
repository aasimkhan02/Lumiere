import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { isAdminUser, signOut, useSession } from '@/lib/auth-client.ts'
import './navbar.css'
import logo from '@/assets/Logo.png'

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
    href: '/products',
    subItems: [
      { label: 'Automotive Batteries', href: '/products?category=car' },
      { label: 'Inverter & UPS Batteries', href: '/products?category=inverter-ups' },
      { label: 'Solar Solutions', href: '/products?category=solar' },
      { label: 'Commercial Vehicle Batteries', href: '/products' },
    ],
  },
  {
    label: 'Services',
    href: '/#services',
    subItems: [
      { label: 'Battery Health Check', href: '/#services' },
      { label: 'Doorstep Installation', href: '/#services' },
      { label: 'Emergency Jumpstart', href: '/#services' },
      { label: 'Battery Recycling', href: '/#services' },
    ],
  },
  { label: 'Know Your Battery', href: '/#know-your-battery' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
]

const Navbar = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { data: session, isPending } = useSession()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [expandedMobileDropdowns, setExpandedMobileDropdowns] = useState<Record<string, boolean>>({})
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement | null>(null)
  const centerNavRef = useRef<HTMLUListElement | null>(null)

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 861px)')
    const handleViewportChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsMobileMenuOpen(false)
      }
    }
    mediaQuery.addEventListener('change', handleViewportChange)
    return () => {
      mediaQuery.removeEventListener('change', handleViewportChange)
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false)
        setActiveDropdown(null)
        setIsUserMenuOpen(false)
      }
    }
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setIsUserMenuOpen(false)
      }
      if (centerNavRef.current && !centerNavRef.current.contains(target)) {
        setActiveDropdown(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const isRouteActive = (href: string): boolean => {
    if (href.startsWith('/#')) {
      return location.pathname === '/' && location.hash === href.slice(1)
    }
    return location.pathname === href
  }

  const handleLogout = async () => {
    try {
      await signOut()
    } finally {
      setIsUserMenuOpen(false)
      setIsMobileMenuOpen(false)
      navigate('/', { replace: true })
    }
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev)
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  const closeDesktopMenus = () => {
    setActiveDropdown(null)
    setIsUserMenuOpen(false)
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
        <div className="navbar-left">
          <Link
            to="/"
            className="navbar-brand"
            onClick={() => {
              closeMobileMenu()
              closeDesktopMenus()
            }}
          >
            <img src={logo} alt="Lumiere Logo" className="navbar-logo-img" />
            <span className="navbar-brand-name">Lumiere</span>
          </Link>
        </div>

        <ul className="navbar-center" ref={centerNavRef}>
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(item.href)
            return (
              <li
                key={item.label}
                className={`navbar-item ${item.subItems ? 'has-dropdown' : ''}`}
                onMouseEnter={() => item.subItems && setActiveDropdown(item.label)}
                onMouseLeave={() => item.subItems && setActiveDropdown(null)}
                onFocus={() => item.subItems && setActiveDropdown(item.label)}
                onBlur={(e) => {
                  if (item.subItems && !e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setActiveDropdown(null)
                  }
                }}
              >
                <Link
                  to={item.href}
                  className={`navbar-link ${active ? 'active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  aria-expanded={item.subItems ? activeDropdown === item.label : undefined}
                  aria-haspopup={item.subItems ? 'true' : undefined}
                  onClick={closeDesktopMenus}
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
                      aria-hidden="true"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  )}
                </Link>
                {item.subItems && activeDropdown === item.label && (
                  <ul className="navbar-dropdown">
                    {item.subItems.map((sub) => (
                      <li key={sub.label}>
                        <Link
                          to={sub.href}
                          className="dropdown-link"
                          onClick={closeDesktopMenus}
                        >
                          {sub.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>

        <div className="navbar-right">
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
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>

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
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </a>

          {isPending ? (
            <span className="navbar-auth-placeholder desktop-login" aria-hidden="true" />
          ) : session?.user ? (
            <div className="navbar-user-menu" ref={userMenuRef}>
              <button
                type="button"
                className={`navbar-icon-btn navbar-user-btn ${isUserMenuOpen ? 'active' : ''}`}
                onClick={() => setIsUserMenuOpen((prev) => !prev)}
                aria-label="Account Menu"
                aria-expanded={isUserMenuOpen}
                aria-haspopup="true"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </button>

              {isUserMenuOpen && (
                <div className="navbar-user-dropdown">
                  <div className="user-dropdown-header">
                    <span className="user-dropdown-name">{session.user.name}</span>
                    <span className="user-dropdown-email">{session.user.email}</span>
                  </div>
                  <Link
                    to="/account"
                    className="user-dropdown-link"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    My Account
                  </Link>
                  {isAdminUser(session.user) && (
                    <Link
                      to="/admin"
                      className="user-dropdown-link"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    className="user-dropdown-logout"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="navbar-login-btn desktop-login">
              Login
            </Link>
          )}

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

      <div
        className={`navbar-overlay ${isMobileMenuOpen ? 'visible' : ''}`}
        onClick={closeMobileMenu}
        aria-hidden="true"
      />

      <aside
        className={`navbar-mobile-drawer ${isMobileMenuOpen ? 'open' : ''}`}
        aria-label="Mobile Navigation"
        aria-hidden={!isMobileMenuOpen}
      >
        <div className="drawer-header">
          <Link to="/" className="drawer-brand" onClick={closeMobileMenu}>
            <img src={logo} alt="Lumiere Logo" className="navbar-logo-img" />
            <span className="navbar-brand-name">Lumiere</span>
          </Link>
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
              aria-hidden="true"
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
                      className={`drawer-link-btn ${isRouteActive(item.href) ? 'active' : ''}`}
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
                        aria-hidden="true"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>
                    {expandedMobileDropdowns[item.label] && (
                      <ul className="drawer-sublinks">
                        {item.subItems.map((sub) => (
                          <li key={sub.label}>
                            <Link
                              to={sub.href}
                              className="drawer-sublink"
                              onClick={closeMobileMenu}
                            >
                              {sub.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  <Link
                    to={item.href}
                    className={`drawer-link ${isRouteActive(item.href) ? 'active' : ''}`}
                    aria-current={isRouteActive(item.href) ? 'page' : undefined}
                    onClick={closeMobileMenu}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="drawer-footer">
          {isPending ? null : session?.user ? (
            <div className="drawer-auth-actions">
              <Link
                to="/account"
                className="drawer-account-link"
                onClick={closeMobileMenu}
              >
                My Account ({session.user.name})
              </Link>
              {isAdminUser(session.user) && (
                <Link
                  to="/admin"
                  className="drawer-account-link"
                  onClick={closeMobileMenu}
                >
                  Admin Dashboard
                </Link>
              )}
              <button
                type="button"
                className="drawer-logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="drawer-login-btn"
              onClick={closeMobileMenu}
            >
              Login
            </Link>
          )}
        </div>
      </aside>
    </header>
  )
}

export default Navbar
