# 🍽 Food District  
### Real-Time Food Ordering System (Firebase)

Food District is a serverless, real-time food ordering and admin management web application built using Firebase and modern JavaScript architecture.

---

## 🚀 Live Demo

Public URL: https://food-district-c405f.web.app

---

## 🏗 Architecture Overview

- **Frontend:** HTML5, CSS3, ES6 JavaScript
- **Hosting:** Firebase Hosting (HTTPS enforced)
- **Database:** Cloud Firestore (Real-time NoSQL)
- **Authentication:** Firebase Authentication (Google Sign-In)
- **Security:** Custom Claims + Firestore Security Rules
- **Deployment Tier:** Firebase Spark Plan (Free Tier)

This application follows a fully serverless architecture — no backend server maintained.

---

## 🔄 Core Features

### 👨‍💼 Employee Side
- Browse categorized menu
- Add items with quantity controls
- Smart floating cart
- Queue-based ETA calculation
- Real-time order tracking
- WhatsApp order sharing
- Performance-adaptive themes

### 👨‍🍳 Admin Dashboard
- Secure Google-based authentication
- Role-based access control
- Live Firestore order listener
- Order status management:
  - PLACED
  - PREPARING
  - READY
  - COMPLETED
  - CANCELLED
- Real-time analytics
- Kitchen queue management

---

## 🔐 Security Design

- HTTPS/TLS encryption
- Firestore server-side security rules
- Admin role via Custom Claims
- Restricted write/update permissions
- No exposed backend credentials

---

## ⏱ ETA Logic

ETA =
(Orders Ahead × 15 mins)
(Current Order Items × 15 mins)
Rounded to nearest 5 minutes.

---
## 📂 Project Structure

index.html
cart.html
track.html
success.html

/css
/js
/data
/admin
/admin-role (local utility scripts only)

---

## 🛠 Run Locally

Install Firebase CLI:
npm install -g firebase-tools
Login:
firebase login
Run locally:
Deploy:

---

## 📈 Future Enhancements

- Payment gateway integration
- Push notifications
- Multi-branch system support
- Advanced analytics dashboard

---

## 📌 License

For educational and portfolio demonstration purposes.

---




