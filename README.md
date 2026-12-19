# D'VERA CAFE — Full-Stack Food Ordering & Table Reservation Platform

Modern single-cafe **MERN** web application for **D'VERA CAFE** combining **online food ordering** (Delivery & Pickup with Razorpay/COD) and **Lunch/Dinner table reservations** (double-booking safe), plus a dedicated **Admin Operations Console**.

- **Address:** Vijay Nagar, Indore, Madhya Pradesh
- **Hours:** Daily · 9:00 AM – 11:30 PM
- **Phone:** `+91 8839903548`
- **Catalog:** **107 unique Veg & Non-Veg dishes** (56 Veg + 51 Non-Veg across Signature Drinks, Chicken, Mutton & Lamb, Fish & Seafood, Egg Specials, Sandwiches & Toasts, Burgers, Pasta Corner, Snacks & Desserts) — every dish has its own unique image.

---

## Project Structure

```text
D'VERA-CAFE/
├── client/          # React 18 + Vite + Tailwind CSS + Axios + Lucide React
│   ├── public/images/   # 107 unique dish images + hero photography
│   ├── vercel.json      # SPA deep-link rewrites for Vercel
│   └── .env.example
├── server/          # Node.js + Express + MongoDB (Mongoose) + JWT + Razorpay + Cloudinary + Nodemailer
│   ├── src/
│   │   ├── config/      # env, db, cloudinary, razorpay, mailer
│   │   ├── models/      # 10 Mongoose schemas & indexes
│   │   ├── services/    # pricing engine, branded emails
│   │   ├── controllers/ # auth, menu, search, cart, order, payment, reservation, report, admin
│   │   ├── routes/      # /api/v1/* modular routers
│   │   ├── middlewares/ # auth, rbac, zod validate, rate limits, multer, error handler
│   │   ├── validators/  # Zod schemas
│   │   ├── utils/       # ApiError, ApiResponse, JWT, state machine, IST slot utils
│   │   └── seeds/       # Idempotent seed script (admin + 107 items + settings + tables + coupons)
│   └── .env.example
├── render.yaml      # One-click Render blueprint for backend API
└── .gitignore
```

---

## Local Quick Start

### 1. Frontend (`client/`)
```powershell
cd client
npm install
npm run dev          # Opens http://localhost:5173
```
Optional `client/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
```
*(Without `VITE_API_BASE_URL`, the frontend runs smoothly in `localStorage` preview mode.)*

### 2. Backend (`server/`)
```powershell
cd server
npm install
copy .env.example .env   # Fill MONGODB_URI and strong JWT secrets
npm run seed             # Seeds admin, 107 dishes, 10 categories, 8 tables, 3 coupons & Indore settings
npm run dev              # Starts API on http://localhost:5000/api/v1
```

---

## Key API Endpoints (`/api/v1`)

| Group | Routes |
| :--- | :--- |
| **Health** | `GET /health` |
| **Auth & Profile** | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/forgot-password`, `POST /auth/reset-password/:token`, `GET/PATCH /auth/me`, `PATCH /auth/me/password`, `POST/PATCH/DELETE /auth/me/addresses/:id?` |
| **Catalog & Search** | `GET /settings/public`, `GET /categories`, `GET /search?q=&diet=&limit=`, `GET /menu`, `GET /menu/:slug`, `GET /coupons/active`, `GET/POST /reviews` |
| **Cart & Coupons** | `GET /cart`, `POST /cart/items`, `PATCH/DELETE /cart/items/:foodItemId`, `DELETE /cart`, `POST /cart/merge`, `POST /coupons/validate` |
| **Orders & Payments** | `POST /orders`, `GET /orders/my`, `GET /orders/:orderNumber`, `PATCH /orders/:orderNumber/cancel`, `POST /orders/:orderNumber/reorder`, `POST /payments/razorpay/verify`, `POST /payments/razorpay/webhook` |
| **Reservations** | `GET /reservations/availability`, `POST /reservations`, `GET /reservations/my`, `PATCH /reservations/:bookingNumber/cancel` |
| **Admin (`role=admin`)** | `GET /admin/dashboard/stats`, `POST/DELETE /admin/uploads/*`, CRUD `/admin/categories`, `/admin/food-items`, `/admin/tables`, `/admin/coupons`, `/admin/settings`, `GET/PATCH /admin/orders/*`, `POST /admin/orders/:id/refund`, `GET/PATCH /admin/reservations/*`, `GET /admin/tables/status`, `GET /admin/customers`, `GET /admin/reports/sales`, `GET /admin/reports/export` |

---

## Deployment Checklist

1. **Database — MongoDB Atlas:** Create a cluster (replica set enabled), whitelist IP / network access, copy `MONGODB_URI`, and run `npm run seed` once against it.
2. **Backend — Render / Railway:** Deploy using [render.yaml](render.yaml) (`rootDir: server`). Set `CLIENT_URL` to your deployed Vercel URL and configure `CLOUDINARY_*`, `RAZORPAY_*`, and `SMTP_*` keys.
   - Register Razorpay Webhook URL: `https://<your-api-domain>/api/v1/payments/razorpay/webhook` for `payment.captured`, `payment.failed`, and `refund.processed`.
3. **Frontend — Vercel:** Import `client/` directory (`Framework: Vite`, `Build: npm run build`, `Output: dist`). Add `VITE_API_BASE_URL` and `VITE_RAZORPAY_KEY_ID`. [client/vercel.json](client/vercel.json) handles SPA route refreshes.

---

## Security Highlights
- `helmet`, strict `cors` allowlist, rate limiting (`apiLimiter` + stricter `authLimiter`).
- `bcrypt` (cost 12) password hashing, short-lived access JWT + rotated `httpOnly` refresh cookies, SHA-256 hashed reset tokens.
- Server-side pricing, coupon & state-machine enforcement (`DELIVERY` vs `PICKUP`).
- `crypto.timingSafeEqual` HMAC-SHA256 verification for Razorpay payments and raw-body webhooks.
- Partial unique compound MongoDB index + overlap check preventing concurrent double-booked tables.
