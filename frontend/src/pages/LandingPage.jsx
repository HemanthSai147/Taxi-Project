import { Link } from 'react-router-dom'
import { MapPin, Shield, Star, Clock, Smartphone, CreditCard, ChevronRight } from 'lucide-react'
import './LandingPage.css'

const features = [
  { icon: '⚡', title: 'Instant Booking', desc: 'Book a ride in under 30 seconds with smart location detection.' },
  { icon: '🗺️', title: 'Live GPS Tracking', desc: 'Track your driver in real-time on an interactive map.' },
  { icon: '🔒', title: '100% Safe', desc: 'Verified drivers, SOS button, and trip-sharing for your safety.' },
  { icon: '💳', title: 'Multiple Payments', desc: 'Cash, UPI, Card, or TaxiGo Wallet — you choose.' },
  { icon: '⭐', title: 'Top-Rated Drivers', desc: 'Only verified, background-checked drivers on our platform.' },
  { icon: '📅', title: 'Schedule Rides', desc: 'Pre-book rides up to 7 days in advance.' },
]

const categories = [
  { icon: '🚗', name: 'Mini', desc: 'Maruti Alto, Wagon R', price: '₹12/km', seats: 4 },
  { icon: '🚙', name: 'Sedan', desc: 'Swift Dzire, Honda Amaze', price: '₹16/km', seats: 4 },
  { icon: '🚐', name: 'SUV', desc: 'Innova, Ertiga', price: '₹22/km', seats: 6 },
]

export default function LandingPage() {
  return (
    <div className="landing">
      {/* Nav */}
      <nav className="landing-nav">
        <div className="nav-logo">🚕 <span>TaxiGo</span></div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#categories">Rides</a>
          <Link to="/driver/register">Drive with us</Link>
        </div>
        <div className="nav-cta">
          <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Sign Up Free</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">🇮🇳 India's Smartest Cab App</div>
          <h1>Your Ride,<br /><span className="gradient-text">Your Way</span></h1>
          <p>Book instant or scheduled rides across India. Safe, affordable, and always on time.</p>
          <div className="hero-cta">
            <Link to="/register" className="btn btn-primary btn-lg">
              Book Your First Ride <ChevronRight size={18} />
            </Link>
            <Link to="/driver/register" className="btn btn-secondary btn-lg">
              Become a Driver
            </Link>
          </div>
          <div className="hero-stats">
            <div className="stat"><strong>50K+</strong><span>Rides</span></div>
            <div className="stat-divider" />
            <div className="stat"><strong>5K+</strong><span>Drivers</span></div>
            <div className="stat-divider" />
            <div className="stat"><strong>4.8 ⭐</strong><span>Rating</span></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="phone-mockup">
            <div className="phone-screen">
              <div className="mock-map">
                <div className="mock-car">🚕</div>
                <div className="mock-route"></div>
                <div className="mock-pin pickup">📍</div>
                <div className="mock-pin drop">🏁</div>
              </div>
              <div className="mock-card">
                <div className="mock-driver-row">
                  <div className="mock-avatar">RK</div>
                  <div>
                    <div className="mock-name">Rajesh Kumar</div>
                    <div className="mock-rating">⭐ 4.9 · MH12AB1234</div>
                  </div>
                  <div className="mock-eta">3 min</div>
                </div>
                <div className="mock-otp">OTP: <strong>8472</strong></div>
              </div>
            </div>
          </div>
          <div className="hero-blob" />
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="section">
        <div className="section-header">
          <h2>Choose Your Ride</h2>
          <p>From budget-friendly to spacious — we have the right cab for every need.</p>
        </div>
        <div className="categories-grid">
          {categories.map(c => (
            <div key={c.name} className="category-card">
              <div className="cat-icon">{c.icon}</div>
              <h3>{c.name}</h3>
              <p>{c.desc}</p>
              <div className="cat-meta">
                <span className="cat-price">{c.price}</span>
                <span className="cat-seats">👤 {c.seats} seats</span>
              </div>
              <Link to="/register" className="btn btn-primary btn-sm btn-block" style={{ marginTop: 16 }}>
                Book {c.name}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="section section-alt">
        <div className="section-header">
          <h2>Why TaxiGo?</h2>
          <p>Built for India, by India — with features that make every ride better.</p>
        </div>
        <div className="features-grid">
          {features.map(f => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h4>{f.title}</h4>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-banner">
        <h2>Ready to ride?</h2>
        <p>Use code <strong>WELCOME50</strong> for ₹50 off your first ride!</p>
        <Link to="/register" className="btn btn-lg" style={{ background: '#fff', color: 'var(--primary)' }}>
          Get Started — It's Free
        </Link>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-logo">🚕 TaxiGo</div>
        <p>© 2024 TaxiGo India Pvt. Ltd. · Making every journey better.</p>
      </footer>
    </div>
  )
}
