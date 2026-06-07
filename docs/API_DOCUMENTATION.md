# TaxiGo REST API Documentation

**Base URL:** `http://localhost:8080/api`  
**Auth:** Bearer JWT token in `Authorization` header

---

## Authentication

### POST `/auth/register`
Register a new customer account.
```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "phone": "9876543210",
  "password": "Rahul@123"
}
```
**Response:** `201` AuthResponse with JWT tokens + user profile

### POST `/auth/login`
```json
{ "email": "admin@taxigo.in", "password": "Admin@123" }
```
**Response:** `200` AuthResponse

### POST `/auth/forgot-password`
```json
{ "email": "rahul@example.com" }
```
**Response:** `200` — email sent with reset link

### POST `/auth/reset-password`
```json
{ "token": "<uuid-token>", "password": "NewPass@123" }
```

### POST `/auth/refresh-token`
```json
{ "refreshToken": "<refresh-jwt>" }
```

---

## Users (🔒 JWT Required)

### GET `/users/me`
Get authenticated user's profile.

### PUT `/users/me`
```json
{
  "name": "Rahul Sharma",
  "phone": "9876543210",
  "darkMode": false,
  "language": "EN"
}
```

### POST `/users/me/avatar`
Multipart form-data: `file` (image/*)

### GET `/users/me/favourites`
Get saved favourite locations.

---

## Bookings (🔒 JWT Required)

### POST `/bookings/fare-estimate`
```json
{
  "pickupLatitude": 19.0760,
  "pickupLongitude": 72.8777,
  "dropLatitude": 19.1136,
  "dropLongitude": 72.8697,
  "vehicleCategory": "MINI"
}
```
**Response:** Array of FareEstimateResponse for MINI, SEDAN, SUV

### POST `/bookings`
Create a new booking.
```json
{
  "pickupAddress": "CST Station, Mumbai",
  "pickupLatitude": 18.9398,
  "pickupLongitude": 72.8355,
  "dropAddress": "Bandra West, Mumbai",
  "dropLatitude": 19.0596,
  "dropLongitude": 72.8295,
  "vehicleCategory": "SEDAN",
  "paymentMethod": "UPI",
  "promoCode": "TAXIGO20",
  "notes": "Call when arrived"
}
```

### POST `/bookings/schedule`
Same as above + `"scheduledAt": "2024-12-25T10:00:00"`

### GET `/bookings/{id}`
Get booking by ID.

### GET `/bookings/ref/{ref}`
Get booking by reference (e.g. `TG1703123456`).

### GET `/bookings/my?page=0&size=10`
Get current user's booking history (paginated).

### PATCH `/bookings/{id}/cancel`
```json
{ "reason": "Plans changed" }
```

### PATCH `/bookings/{id}/accept`
Driver accepts a pending booking.

### PATCH `/bookings/{id}/start`
Driver starts ride after OTP verification.
```json
{ "otp": "8472" }
```

### PATCH `/bookings/{id}/complete`
Driver marks ride completed.

---

## Driver (🔒 JWT Required)

### POST `/driver/register`
Register as a new driver (public endpoint).
```json
{
  "name": "Ravi Kumar",
  "email": "ravi@example.com",
  "phone": "9123456789",
  "password": "Ravi@1234",
  "licenseNumber": "MH1220110012345",
  "licenseExpiry": "2028-06-30",
  "aadharNumber": "123456789012",
  "vehicleNumber": "MH12AB1234",
  "vehicleMake": "Maruti Suzuki",
  "vehicleModel": "Swift Dzire",
  "vehicleYear": 2021,
  "vehicleColor": "White",
  "vehicleCategory": "SEDAN"
}
```

### GET `/driver/profile`
Get driver profile (driver role required).

### PATCH `/driver/availability`
Toggle online/offline status.

### PATCH `/driver/location`
```json
{ "latitude": 19.0760, "longitude": 72.8777 }
```

### GET `/driver/rides?page=0&size=10`
Driver's ride history (paginated).

---

## Payments (🔒 JWT Required)

### POST `/payments/pay`
```json
{
  "bookingId": 42,
  "method": "UPI",
  "upiId": "rahul@paytm"
}
```
For CARD:
```json
{
  "bookingId": 42,
  "method": "CARD",
  "cardNumber": "4111111111111111",
  "cardExpiry": "12/26",
  "cardCvv": "123"
}
```

### GET `/payments/invoice/{bookingId}`
Generate ride invoice.

### GET `/payments/wallet/balance`
Get wallet balance.

### GET `/payments/wallet/transactions?page=0`
Paginated wallet transaction history.

### POST `/payments/wallet/add`
```json
{ "amount": 500 }
```

---

## Ratings (🔒 JWT Required)

### POST `/ratings`
```json
{
  "bookingId": 42,
  "rating": 5,
  "comment": "Excellent driver, very professional!"
}
```

---

## Notifications (🔒 JWT Required)

### GET `/notifications?page=0`
### GET `/notifications/unread-count`
### PATCH `/notifications/read-all`

---

## Admin (🔒 ADMIN role required)

### GET `/admin/dashboard`
Platform statistics.

### GET `/admin/users?page=0&size=20`
### PATCH `/admin/users/{id}/toggle`
Toggle user active/inactive.

### GET `/admin/drivers?status=PENDING&page=0`
List drivers filtered by status.

### PATCH `/admin/drivers/{id}/approval`
```json
{ "status": "APPROVED" }
```
or
```json
{ "status": "REJECTED", "reason": "Documents unclear" }
```

### GET `/admin/bookings?page=0`

---

## Error Responses

All errors follow:
```json
{
  "success": false,
  "error": "Error message here",
  "timestamp": "2024-01-15T10:30:00"
}
```

| HTTP Code | Meaning |
|-----------|---------|
| 400 | Bad Request / Validation error |
| 401 | Unauthorized – invalid/missing JWT |
| 403 | Forbidden – insufficient role |
| 404 | Resource not found |
| 409 | Conflict (duplicate email/phone) |
| 500 | Internal server error |

---

## Fare Calculation Logic

| Category | Base Fare | Per KM | Min Fare |
|----------|-----------|--------|----------|
| Mini     | ₹40       | ₹12/km | ₹80      |
| Sedan    | ₹60       | ₹16/km | ₹120     |
| SUV      | ₹90       | ₹22/km | ₹180     |

**Surcharges:**
- Night (10 PM – 6 AM): 1.25×
- Peak AM (8–10 AM): 1.15×
- Peak PM (5–8 PM): 1.15×
- GST: 5% on final fare

**Road factor:** Straight-line distance × 1.2 for road approximation.
