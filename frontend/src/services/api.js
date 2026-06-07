import axios from 'axios'
import toast from 'react-hot-toast'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

// Request interceptor – attach JWT
api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor – handle errors globally
api.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true
      const refreshToken = localStorage.getItem('refreshToken')
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/refresh-token`, { refreshToken })
          const newToken = data.data.accessToken
          localStorage.setItem('accessToken', newToken)
          original.headers.Authorization = `Bearer ${newToken}`
          return api(original)
        } catch {
          localStorage.clear()
          window.location.href = '/login'
        }
      } else {
        localStorage.clear()
        window.location.href = '/login'
      }
    }
    const message = err.response?.data?.error || err.response?.data?.message || 'Something went wrong'
    if (err.response?.status !== 401) toast.error(message)
    return Promise.reject(err)
  }
)

// ---- Auth ----
export const authAPI = {
  register:       (data)            => api.post('/auth/register', data),
  login:          (data)            => api.post('/auth/login', data),
  forgotPassword: (email)           => api.post('/auth/forgot-password', { email }),
  resetPassword:  (token, password) => api.post('/auth/reset-password', { token, password }),
  refreshToken:   (token)           => api.post('/auth/refresh-token', { refreshToken: token }),
}

// ---- Users ----
export const userAPI = {
  getProfile:    ()       => api.get('/users/me'),
  updateProfile: (data)   => api.put('/users/me', data),
  uploadAvatar:  (file)   => {
    const fd = new FormData(); fd.append('file', file)
    return api.post('/users/me/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  getFavourites: ()       => api.get('/users/me/favourites'),
}

// ---- Bookings ----
export const bookingAPI = {
  fareEstimate: (data)           => api.post('/bookings/fare-estimate', data),
  create:       (data)           => api.post('/bookings', data),
  schedule:     (data)           => api.post('/bookings/schedule', data),
  getById:      (id)             => api.get(`/bookings/${id}`),
  getByRef:     (ref)            => api.get(`/bookings/ref/${ref}`),
  myBookings:   (page = 0, size = 10) => api.get(`/bookings/my?page=${page}&size=${size}`),
  cancel:       (id, reason)     => api.patch(`/bookings/${id}/cancel`, { reason }),
  accept:       (id)             => api.patch(`/bookings/${id}/accept`),
  start:        (id, otp)        => api.patch(`/bookings/${id}/start`, { otp }),
  complete:     (id)             => api.patch(`/bookings/${id}/complete`),
}

// ---- Driver ----
export const driverAPI = {
  register:         (data)      => api.post('/driver/register', data),
  getProfile:       ()          => api.get('/driver/profile'),
  toggleAvailability: ()        => api.patch('/driver/availability'),
  updateLocation:   (lat, lng)  => api.patch('/driver/location', { latitude: lat, longitude: lng }),
  myRides:          (page = 0, size = 10) => api.get(`/driver/rides?page=${page}&size=${size}`),
}

// ---- Payment ----
export const paymentAPI = {
  pay:              (data)   => api.post('/payments/pay', data),
  invoice:          (id)     => api.get(`/payments/invoice/${id}`),
  walletBalance:    ()       => api.get('/payments/wallet/balance'),
  walletTxs:        (page)   => api.get(`/payments/wallet/transactions?page=${page}`),
  addWalletMoney:   (amount) => api.post('/payments/wallet/add', { amount }),
}

// ---- Admin ----
export const adminAPI = {
  dashboard:      ()             => api.get('/admin/dashboard'),
  users:          (page = 0)     => api.get(`/admin/users?page=${page}`),
  toggleUser:     (id)           => api.patch(`/admin/users/${id}/toggle`),
  drivers:        (status, page) => api.get(`/admin/drivers?${status ? `status=${status}&` : ''}page=${page || 0}`),
  approveDriver:  (id, status, reason) => api.patch(`/admin/drivers/${id}/approval`, { status, reason }),
  bookings:       (page = 0)     => api.get(`/admin/bookings?page=${page}`),
}

// ---- Ratings ----
export const ratingAPI = {
  submit: (data) => api.post('/ratings', data),
}

// ---- Notifications ----
export const notificationAPI = {
  list:        (page = 0) => api.get(`/notifications?page=${page}`),
  unreadCount: ()         => api.get('/notifications/unread-count'),
  markAllRead: ()         => api.patch('/notifications/read-all'),
}

export default api
