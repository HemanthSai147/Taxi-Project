# 🚕 TaxiGo — Production Taxi Booking Application

India's full-stack taxi booking platform built with **Java 21 + Spring Boot 3.5** and **React 19 + Vite**.

---

## 🏗️ Tech Stack

| Layer        | Technology                                       |
|--------------|--------------------------------------------------|
| Backend      | Java 21, Spring Boot 3.5, Maven 3.9              |
| Security     | Spring Security 6, JWT (jjwt 0.12), BCrypt       |
| Database     | MySQL 8.0+, Hibernate JPA                        |
| Frontend     | React 19, Vite 5, React Router 6                 |
| Charts       | Recharts                                         |
| Maps         | Google Maps JS API, Places API, Distance Matrix  |
| Email        | JavaMailSender (Gmail SMTP)                      |
| API Docs     | SpringDoc OpenAPI (Swagger UI)                   |

---

## 📁 Project Structure

```
taxigo/
├── backend/                   # Spring Boot application
│   ├── src/main/java/com/taxigo/
│   │   ├── config/            # SecurityConfig, OpenApiConfig, AppConfig
│   │   ├── controller/        # REST controllers (Auth, Booking, Driver, Admin…)
│   │   ├── dto/               # Request & Response DTOs
│   │   ├── entity/            # JPA entities + enums
│   │   ├── exception/         # GlobalExceptionHandler + custom exceptions
│   │   ├── repository/        # Spring Data JPA repositories
│   │   ├── security/          # JwtUtil, JwtAuthFilter, UserDetailsService
│   │   ├── service/           # Service interfaces + implementations
│   │   └── util/              # GeoUtil (Haversine distance)
│   └── src/main/resources/
│       └── application.properties
├── frontend/                  # React 19 + Vite app
│   └── src/
│       ├── components/common/ # Layout, Sidebar, Header, ProtectedRoute
│       ├── context/           # AuthContext
│       ├── pages/             # All page components
│       │   └── admin/         # Admin panel pages
│       └── services/          # Axios API client (api.js)
├── sql/
│   ├── schema.sql             # Full database schema
│   └── sample_data.sql        # Test data
└── docs/
    └── API_DOCUMENTATION.md   # Complete REST API reference
```

---

## ⚡ Quick Start

### Prerequisites
- Java 21 LTS
- Node.js 20+
- MySQL 8.0+
- Maven 3.9+

### 1. Database Setup
```bash
mysql -u root -p < sql/schema.sql
mysql -u root -p taxigo < sql/sample_data.sql
```

### 2. Backend Configuration
Edit `backend/src/main/resources/application.properties`:
```properties
spring.datasource.password=your_mysql_password
app.google.maps.api-key=YOUR_GOOGLE_MAPS_API_KEY
spring.mail.username=your-gmail@gmail.com
spring.mail.password=your-gmail-app-password
```

### 3. Start Backend
```bash
cd backend
mvn spring-boot:run
```
Backend runs at: `http://localhost:8080`  
Swagger UI: `http://localhost:8080/api/swagger-ui.html`

### 4. Frontend Configuration
```bash
cd frontend
cp .env.example .env
# Edit .env: add your Google Maps API key
```

### 5. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at: `http://localhost:5173`

---

## 🔑 Default Credentials

| Role     | Email                | Password    |
|----------|----------------------|-------------|
| Admin    | admin@taxigo.in      | Admin@123   |
| Customer | priya@example.com    | Test@1234   |
| Driver   | ravi.driver@example.com | Test@1234 |

---

## 🗺️ Google Maps Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable these APIs:
   - **Maps JavaScript API**
   - **Places API**
   - **Geocoding API**
   - **Distance Matrix API**
   - **Directions API**
4. Create an API Key with HTTP referrer restrictions
5. Add key to:
   - `backend/src/main/resources/application.properties` → `app.google.maps.api-key`
   - `frontend/.env` → `VITE_GOOGLE_MAPS_KEY`
6. Add this script to `frontend/index.html` `<head>`:
```html
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_KEY&libraries=places" async defer></script>
```

---

## 📧 Email Setup (Gmail)

1. Enable 2-Factor Authentication on your Gmail account
2. Go to Google Account → Security → App Passwords
3. Generate an app password for "Mail"
4. Set in `application.properties`:
```properties
spring.mail.username=your-email@gmail.com
spring.mail.password=xxxx-xxxx-xxxx-xxxx
```

---

## 🚀 Features Implemented

### Customer
- [x] Registration & Login with JWT
- [x] Password reset via email
- [x] Dark mode & language toggle (EN/HI)
- [x] Profile management & avatar upload
- [x] Interactive booking with 4-step wizard
- [x] Fare estimation for Mini/Sedan/SUV
- [x] Night/peak surcharge calculation
- [x] Promo code application
- [x] Ride scheduling (advance booking)
- [x] Real-time OTP for ride start
- [x] Booking cancellation
- [x] Ride history with filtering
- [x] Ratings & reviews
- [x] Wallet top-up & payments
- [x] Multiple payment methods (Cash/UPI/Card/Wallet)
- [x] Invoice generation
- [x] Push notifications
- [x] Favourite locations

### Driver
- [x] Driver registration with vehicle details
- [x] Admin approval workflow
- [x] Online/offline toggle
- [x] GPS location update
- [x] Accept/reject rides
- [x] OTP-verified ride start
- [x] Earnings dashboard
- [x] Ride history

### Admin
- [x] Platform dashboard with live stats
- [x] Recharts bar & pie charts
- [x] User management (activate/deactivate)
- [x] Driver approval/rejection/suspension
- [x] All bookings overview
- [x] Revenue analytics

### Security
- [x] JWT access + refresh token
- [x] BCrypt password hashing (strength 12)
- [x] Role-based access control (CUSTOMER/DRIVER/ADMIN)
- [x] Spring Security filter chain
- [x] CORS configuration
- [x] Input validation (Bean Validation)
- [x] Global exception handling
- [x] SQL injection protection via JPA

---

## 🧪 Test API Requests

### Register
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","phone":"9876500001","password":"Test@1234"}'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@taxigo.in","password":"Admin@123"}'
```

### Fare Estimate
```bash
curl -X POST http://localhost:8080/api/bookings/fare-estimate \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "pickupLatitude":18.9398,"pickupLongitude":72.8355,
    "dropLatitude":19.0596,"dropLongitude":72.8295,
    "vehicleCategory":"MINI"
  }'
```

### Create Booking
```bash
curl -X POST http://localhost:8080/api/bookings \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "pickupAddress":"CST Station, Mumbai",
    "pickupLatitude":18.9398,"pickupLongitude":72.8355,
    "dropAddress":"Bandra West, Mumbai",
    "dropLatitude":19.0596,"dropLongitude":72.8295,
    "vehicleCategory":"SEDAN",
    "paymentMethod":"CASH"
  }'
```

### Admin Dashboard
```bash
curl http://localhost:8080/api/admin/dashboard \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

---

## 🌐 Deployment

### Backend (JAR)
```bash
cd backend
mvn clean package -DskipTests
java -jar target/taxigo-backend-1.0.0.jar \
  --spring.datasource.url=jdbc:mysql://prod-db:3306/taxigo \
  --spring.datasource.password=prod_password \
  --app.jwt.secret=prod_secret_key
```

### Frontend (Static)
```bash
cd frontend
VITE_API_URL=https://api.taxigo.in npm run build
# Deploy dist/ to Nginx / Vercel / Netlify
```

### Nginx Sample Config
```nginx
server {
    listen 80;
    server_name taxigo.in;
    root /var/www/taxigo/dist;
    index index.html;

    location / { try_files $uri $uri/ /index.html; }

    location /api/ {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 📊 Indian Fare Logic

```
Base Fare + (Distance × Per-KM Rate) × Surge Multiplier ≥ Minimum Fare
Rounded to nearest ₹5

GST = 5% on final fare
```

---

*Built for India 🇮🇳 · TaxiGo v1.0*
