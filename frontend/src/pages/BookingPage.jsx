import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Navigation, Tag, CreditCard, Clock, ChevronRight, Info } from 'lucide-react'
import { bookingAPI } from '../services/api'
import toast from 'react-hot-toast'
import './BookingPage.css'

const GOOGLE_MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY || ''

const PAYMENT_METHODS = [
  { id: 'CASH', label: 'Cash', icon: '💵' },
  { id: 'UPI',  label: 'UPI',  icon: '📱' },
  { id: 'CARD', label: 'Card', icon: '💳' },
  { id: 'WALLET', label: 'Wallet', icon: '👝' },
]

export default function BookingPage() {
  const [step, setStep] = useState(1)   // 1=locations, 2=category, 3=payment, 4=confirm
  const [pickup, setPickup] = useState({ address: '', lat: null, lng: null })
  const [drop, setDrop]     = useState({ address: '', lat: null, lng: null })
  const [estimates, setEstimates] = useState([])
  const [selected, setSelected] = useState(null)
  const [payment, setPayment] = useState('CASH')
  const [promo, setPromo] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [geoLoading, setGeoLoading] = useState(false)
  const navigate = useNavigate()

  // Google Places autocomplete refs
  const pickupRef = useRef()
  const dropRef   = useRef()

  useEffect(() => {
    if (!window.google || !GOOGLE_MAPS_KEY) return
    const autocomplete = (ref, setter) => {
      if (!ref.current) return
      const ac = new window.google.maps.places.Autocomplete(ref.current, {
        componentRestrictions: { country: 'in' },
        fields: ['formatted_address', 'geometry'],
      })
      ac.addListener('place_changed', () => {
        const place = ac.getPlace()
        if (place.geometry) {
          setter({
            address: place.formatted_address,
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          })
        }
      })
    }
    autocomplete(pickupRef, setPickup)
    autocomplete(dropRef, setDrop)
  }, [])

  const detectLocation = () => {
    setGeoLoading(true)
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const { latitude: lat, longitude: lng } = pos.coords
        // Reverse geocode via Google if key available, else show coords
        const address = GOOGLE_MAPS_KEY
          ? await reverseGeocode(lat, lng)
          : `${lat.toFixed(4)}, ${lng.toFixed(4)}`
        setPickup({ address, lat, lng })
        if (pickupRef.current) pickupRef.current.value = address
        setGeoLoading(false)
      },
      () => { toast.error('Could not detect location'); setGeoLoading(false) }
    )
  }

  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_MAPS_KEY}`
      )
      const data = await res.json()
      return data.results?.[0]?.formatted_address || `${lat}, ${lng}`
    } catch { return `${lat}, ${lng}` }
  }

  const fetchEstimates = async () => {
    if (!pickup.lat || !drop.lat) { toast.error('Please select pickup and drop locations'); return }
    setFetching(true)
    try {
      const res = await bookingAPI.fareEstimate({
        pickupLatitude: pickup.lat, pickupLongitude: pickup.lng,
        dropLatitude: drop.lat, dropLongitude: drop.lng,
        vehicleCategory: 'MINI'
      })
      setEstimates(res.data.data)
      setStep(2)
    } catch { toast.error('Could not fetch estimates') }
    finally { setFetching(false) }
  }

  const handleBook = async () => {
    if (!selected) { toast.error('Please select a cab category'); return }
    setLoading(true)
    try {
      const res = await bookingAPI.create({
        pickupAddress: pickup.address,
        pickupLatitude: pickup.lat,
        pickupLongitude: pickup.lng,
        dropAddress: drop.address,
        dropLatitude: drop.lat,
        dropLongitude: drop.lng,
        vehicleCategory: selected.category,
        paymentMethod: payment,
        promoCode: promo || null,
        notes: notes || null,
      })
      toast.success('🚕 Ride booked! Driver will be assigned shortly.')
      navigate(`/rides/${res.data.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Booking failed')
    } finally { setLoading(false) }
  }

  const stepLabels = ['Locations', 'Choose Cab', 'Payment', 'Confirm']

  return (
    <div className="booking-page fade-in">
      <div className="booking-header">
        <h2>Book a Ride</h2>
        <div className="step-indicator">
          {stepLabels.map((label, i) => (
            <div key={label} className={`step ${step > i ? 'done' : ''} ${step === i + 1 ? 'active' : ''}`}>
              <div className="step-dot">{step > i + 1 ? '✓' : i + 1}</div>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="booking-body">
        {/* Map placeholder */}
        <div className="map-area">
          {GOOGLE_MAPS_KEY
            ? <div id="booking-map" style={{ width: '100%', height: '100%', borderRadius: 16 }} />
            : (
              <div className="map-placeholder">
                <div className="map-mock">
                  <div style={{ fontSize: 64 }}>🗺️</div>
                  <p>Interactive map will display here with a valid Google Maps API key.</p>
                  {pickup.address && (
                    <div className="map-info">
                      <div>📍 <strong>Pickup:</strong> {pickup.address}</div>
                      {drop.address && <div>🏁 <strong>Drop:</strong> {drop.address}</div>}
                    </div>
                  )}
                </div>
              </div>
            )}
        </div>

        {/* Booking form panel */}
        <div className="booking-panel">
          {/* Step 1: Locations */}
          {step === 1 && (
            <div className="booking-step fade-in">
              <h3>Where are you going?</h3>

              <div className="location-inputs">
                <div className="location-input-wrap">
                  <div className="loc-indicator pickup-ind" />
                  <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                    <label className="form-label">Pickup Location</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        ref={pickupRef}
                        className="form-control"
                        placeholder="Enter pickup address"
                        value={pickup.address}
                        onChange={e => setPickup(p => ({ ...p, address: e.target.value }))}
                      />
                      <button
                        className="detect-btn" onClick={detectLocation} disabled={geoLoading}
                        title="Use current location"
                      >
                        {geoLoading ? <span className="spinner spinner-sm" /> : <Navigation size={16} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="location-connector" />

                <div className="location-input-wrap">
                  <div className="loc-indicator drop-ind" />
                  <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                    <label className="form-label">Drop Location</label>
                    <input
                      ref={dropRef}
                      className="form-control"
                      placeholder="Where to?"
                      value={drop.address}
                      onChange={e => setDrop(d => ({ ...d, address: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              <div className="form-group" style={{ marginTop: 16 }}>
                <label className="form-label">Promo Code (Optional)</label>
                <div style={{ position: 'relative' }}>
                  <Tag size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                  <input className="form-control" style={{ paddingLeft: 40 }} placeholder="e.g. WELCOME50"
                    value={promo} onChange={e => setPromo(e.target.value.toUpperCase())} />
                </div>
              </div>

              <button className="btn btn-primary btn-block btn-lg" onClick={fetchEstimates} disabled={fetching || !pickup.address || !drop.address}>
                {fetching ? <><span className="spinner spinner-sm" /> Getting estimates…</> : <>See Available Cabs <ChevronRight size={18} /></>}
              </button>
            </div>
          )}

          {/* Step 2: Choose Category */}
          {step === 2 && (
            <div className="booking-step fade-in">
              <div className="step-back">
                <button className="btn btn-secondary btn-sm" onClick={() => setStep(1)}>← Back</button>
                <h3>Choose Your Ride</h3>
              </div>
              <div className="cab-options">
                {estimates.map(est => (
                  <div
                    key={est.category}
                    className={`cab-option ${selected?.category === est.category ? 'selected' : ''}`}
                    onClick={() => setSelected(est)}
                  >
                    <div className="cab-icon">{est.categoryIcon}</div>
                    <div className="cab-info">
                      <div className="cab-name">{est.categoryLabel}</div>
                      <div className="cab-desc">{est.categoryDescription}</div>
                      <div className="cab-eta">
                        <Clock size={12} /> {est.estimatedMinutes} min away
                        {est.availableDrivers > 0
                          ? <span className="drivers-avail">· {est.availableDrivers} available</span>
                          : <span className="no-drivers">· No drivers nearby</span>}
                      </div>
                      {est.surgeMultiplier > 1 && (
                        <span className="surge-tag">⚡ {est.surgeMultiplier}x Surge</span>
                      )}
                    </div>
                    <div className="cab-fare">
                      <div className="fare-amount">₹{est.totalFare}</div>
                      <div className="fare-dist">{est.distanceKm} km</div>
                    </div>
                    <div className="cab-select-ring" />
                  </div>
                ))}
              </div>
              <button className="btn btn-primary btn-block btn-lg" onClick={() => setStep(3)} disabled={!selected}>
                Continue with {selected?.categoryLabel || 'cab'} <ChevronRight size={18} />
              </button>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <div className="booking-step fade-in">
              <div className="step-back">
                <button className="btn btn-secondary btn-sm" onClick={() => setStep(2)}>← Back</button>
                <h3>Payment Method</h3>
              </div>
              <div className="payment-methods">
                {PAYMENT_METHODS.map(m => (
                  <div key={m.id} className={`payment-option ${payment === m.id ? 'selected' : ''}`}
                    onClick={() => setPayment(m.id)}>
                    <span className="pm-icon">{m.icon}</span>
                    <span className="pm-label">{m.label}</span>
                    {payment === m.id && <span className="pm-check">✓</span>}
                  </div>
                ))}
              </div>
              <div className="form-group" style={{ marginTop: 16 }}>
                <label className="form-label">Ride Notes (Optional)</label>
                <textarea className="form-control" rows={2} placeholder="Any special instructions for the driver…"
                  value={notes} onChange={e => setNotes(e.target.value)} />
              </div>
              <button className="btn btn-primary btn-block btn-lg" onClick={() => setStep(4)}>
                Review Booking <ChevronRight size={18} />
              </button>
            </div>
          )}

          {/* Step 4: Confirm */}
          {step === 4 && selected && (
            <div className="booking-step fade-in">
              <div className="step-back">
                <button className="btn btn-secondary btn-sm" onClick={() => setStep(3)}>← Back</button>
                <h3>Confirm Booking</h3>
              </div>
              <div className="booking-summary">
                <div className="summary-row">
                  <span>📍 Pickup</span>
                  <span className="summary-val">{pickup.address?.substring(0, 40)}…</span>
                </div>
                <div className="summary-row">
                  <span>🏁 Drop</span>
                  <span className="summary-val">{drop.address?.substring(0, 40)}…</span>
                </div>
                <div className="summary-row">
                  <span>🚕 Category</span>
                  <span className="summary-val">{selected.categoryIcon} {selected.categoryLabel}</span>
                </div>
                <div className="summary-row">
                  <span>📏 Distance</span>
                  <span className="summary-val">{selected.distanceKm} km</span>
                </div>
                <div className="summary-row">
                  <span>💳 Payment</span>
                  <span className="summary-val">{payment}</span>
                </div>
                {promo && <div className="summary-row promo-row">
                  <span>🏷️ Promo</span>
                  <span className="summary-val promo-code">{promo}</span>
                </div>}
                <div className="summary-divider" />
                <div className="summary-row total-row">
                  <span>Estimated Fare</span>
                  <span className="fare-total">₹{selected.totalFare}</span>
                </div>
              </div>
              <div className="info-notice">
                <Info size={14} />
                <span>Actual fare may vary based on traffic and final distance</span>
              </div>
              <button className="btn btn-primary btn-block btn-lg" onClick={handleBook} disabled={loading}>
                {loading ? <><span className="spinner spinner-sm" /> Booking ride…</> : '🚕 Confirm Booking'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
