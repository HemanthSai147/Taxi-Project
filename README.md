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

## ⚡ Quick Start

### Prerequisites
- Java 21 LTS
- Node.js 20+
- MySQL 8.0+
- Maven 3.9+

---
<img width="1440" height="1240" alt="image" src="https://github.com/user-attachments/assets/bf9e7db6-9ec3-492f-87ae-ea570235a6c8" />




## 📊 Indian Fare Logic

```
Base Fare + (Distance × Per-KM Rate) × Surge Multiplier ≥ Minimum Fare
Rounded to nearest ₹5

GST = 5% on final fare
```

---

*Built for India 🇮🇳 · TaxiGo v1.0*
