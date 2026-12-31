# Retro Poshak — Official Website

**Pehno Yaadein.** — Premium oversized tees and hoodies inspired by real Indian nostalgia.

🌐 **Live site:** [www.retroposhak.com](https://www.retroposhak.com)
📸 **Instagram:** [@retro_poshak](https://www.instagram.com/retro_poshak)

A full-stack MERN e-commerce platform built for **Retro Poshak**, a premium Indian streetwear brand that turns childhood memories (gully cricket, chai tapris, school-bag swings, radio songs) into wearable art.

The stack includes a **React + Vite** storefront, **Node + Express + MongoDB** API, **Razorpay** payments (prepaid + COD), **Cloudinary** image hosting, **Shiprocket** shipping and AWB automation, **Resend** transactional email, **Google Tag Manager**, and a complete **admin dashboard**.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Monorepo Structure](#monorepo-structure)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [API Overview](#api-overview)
- [Payment Flow (Razorpay)](#payment-flow-razorpay)
- [Shipping Flow (Shiprocket)](#shipping-flow-shiprocket)
- [Admin Panel](#admin-panel)
- [Image Hosting (Cloudinary)](#image-hosting-cloudinary)
- [Email (Resend)](#email-resend)
- [Analytics (GTM)](#analytics-gtm)
- [Deployment (Vercel)](#deployment-vercel)
- [Security Notes](#security-notes)
- [Troubleshooting](#troubleshooting)
- [Developer](#developer)
- [License](#license)

---

## Features

### Customer Storefront
- 🎬 **Cinematic hero carousel** with looping videos per collection
- 📖 **Dynamic category chapters** built from product categories (Hoodies, T-Shirts, Khelo Cards, Womaniya and more)
- 🛍️ **Shop page** with pill tabs, price filter, sort dropdown and color-grouped edits ("The Light Edit", "The Midnight Edit")
- 👕 **Product pages** with color swatches, size picker, stock alerts, "Notify Me" form, gallery and admin-editable specs
- 🛒 **Cart and checkout**: guest-friendly, merge on login, coupons, COD or prepaid
- 💳 **Razorpay payments** with prepaid discount and webhook + client-side verification
- 📦 **Order tracking** at `/track?orderId=RP…` with AWB and Shiprocket events
- ❤️ **Wishlist** that persists across sessions
- ⭐ **Reviews** from verified purchasers only
- 📰 **Blog** (`/blog`) with editorial stories by category
- 🏠 **Our Story**, a scrapbook-style brand narrative
- 📞 **Contact and newsletter** with email alerts
- 🎁 **Coupons**: percent or flat, expiry, minimum order, usage limits

### Admin Panel (`/admin`)
- 📊 **Dashboard**: revenue chart, low-stock alerts, recent orders
- 📦 **Products**: CRUD, duplicate, color/size/variant matrix, editable details, image upload
- 🛒 **Orders**: status updates, manual tracking, Shiprocket auto and manual sync, AWB/courier badge
- 👥 **Customers**: search, contacts, join date
- 🎟️ **Coupons**: full CRUD
- 🔐 **Role-based auth**: admin-only routes guarded by `AdminRoute`

### Platform
- 🔒 **JWT + cookie auth**: access token (15m), refresh token (7d), silent refresh on 401
- 🖼️ **Cloudinary uploads** via `/admin/products/upload`
- 🚀 **Shiprocket**: order creation, AWB assignment, pickup request, live tracking
- 📨 **Resend**: order confirmations, password resets, newsletter welcome
- 📈 **Google Tag Manager** (`GTM-M8D8LDVR`)
- 🧭 **SEO**: canonical, Open Graph, Twitter cards, per-page meta
- 📱 **Responsive** layout with mobile menu and sticky filter bars
- ⚡ **Framer Motion** animations

---

## Tech Stack

### Frontend
| Layer | Technology |
|---|---|
| Framework | React 18 (Vite) |
| Routing | React Router v6 |
| Styling | Tailwind CSS + custom design tokens |
| Animations | Framer Motion |
| Icons | Lucide React |
| Charts | Recharts |
| Notifications | react-hot-toast |
| HTTP | Axios (auto-refresh interceptor) |

### Backend
| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (access + refresh) + httpOnly cookies |
| Password hashing | bcrypt |
| File uploads | Multer + Cloudinary |
| Payments | Razorpay (order, verify, webhook) |
| Shipping | Shiprocket API |
| Email | Resend |
| Rate limiting | express-rate-limit |
| Security | helmet, cors, cookie-parser |

---

## Monorepo Structure

```
Retro-Poshak/
├── client/                      # React + Vite storefront and admin
│   ├── public/assets/images/    # Product photos, hero videos, banners, logo
│   ├── src/
│   │   ├── components/          # common/, products/, AdminOrders.jsx
│   │   ├── context/             # Auth, Cart, Wishlist
│   │   ├── layouts/             # AdminLayout.jsx
│   │   ├── pages/               # Storefront pages and admin/
│   │   ├── routes/              # AdminRoute, ProtectedRoute
│   │   ├── services/            # api.js and feature services
│   │   ├── utils/               # formatCurrency.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── vercel.json
│   └── package.json
├── server/                      # Node + Express API
│   ├── config/                  # db, env, cloudinary, shiprocket
│   ├── controllers/             # Request handlers
│   ├── middleware/              # auth, authorize, errors, rate limit, upload, validate
│   ├── models/                  # Mongoose schemas
│   ├── routes/                  # Express routers
│   ├── services/                # cart, email, order, pricing, shiprocket, stock
│   ├── utils/                   # ApiError, asyncHandler, jwt and helpers
│   ├── validators/              # authValidator.js
│   ├── app.js
│   ├── index.js
│   ├── vercel.json
│   └── package.json
├── .gitignore
├── README.md
└── LICENSE
```

---

## Quick Start

### Prerequisites
- Node.js ≥ 18 and npm ≥ 9
- MongoDB Atlas account (or local `mongod`)
- Razorpay, Cloudinary, Shiprocket and Resend accounts

### 1. Clone the repository

```bash
git clone https://github.com/your-username/Retro-Poshak.git
cd Retro-Poshak
```

### 2. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
cd ..
```

### 3. Configure environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in your credentials. See [Environment Variables](#environment-variables).

### 4. Seed the database (optional)

Add the categories you use in `utils/constants.js`:

```js
db.categories.insertMany([
  { slug: 'hoodies', label: 'Hoodies', isActive: true, order: 1 },
  { slug: 'tshirts', label: 'T-Shirts', isActive: true, order: 2 }
])
```

To create an admin, see [Creating your first admin user](#creating-your-first-admin-user).

### 5. Start both servers

```bash
# Terminal 1: backend (http://localhost:5000)
cd server && npm run dev

# Terminal 2: frontend (http://localhost:5173)
cd client && npm run dev
```

### 6. Verify health

```bash
curl http://localhost:5000/api/health
# { "success": true, "service": "retro-poshak-api", ... }
```

---

## Environment Variables

### Backend (`server/.env`)

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | ✅ | `development` or `production` |
| `PORT` | — | Default `5000` (local only) |
| `CLIENT_ORIGIN` | ✅ | `http://localhost:5173` (dev) or `https://www.retroposhak.com` (prod) |
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `JWT_ACCESS_SECRET` | ✅ | Random secret, must stay stable across restarts |
| `JWT_REFRESH_SECRET` | ✅ | A different random secret |
| `JWT_ACCESS_EXPIRES` | — | Default `15m` |
| `JWT_REFRESH_EXPIRES` | — | Default `7d` |
| `COOKIE_DOMAIN` | — | Leave empty for localhost. Use `.retroposhak.com` only for cross-subdomain production |
| `COOKIE_SECURE` | — | `false` in dev, `true` in prod |
| `RAZORPAY_KEY_ID` | ✅ | Razorpay API key |
| `RAZORPAY_KEY_SECRET` | ✅ | Razorpay API secret |
| `RAZORPAY_WEBHOOK_SECRET` | ✅ | Razorpay webhook signing secret |
| `CLOUDINARY_CLOUD_NAME` | ✅ | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | ✅ | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | ✅ | Cloudinary API secret |
| `RESEND_API_KEY` | ✅ | Resend API key |
| `MAIL_FROM` | — | `Retro Poshak <orders@retroposhak.com>` |
| `SHIPROCKET_EMAIL` | ✅ | Shiprocket **API user** email (not dashboard login) |
| `SHIPROCKET_PASSWORD` | ✅ | Shiprocket API user password |
| `SHIPROCKET_PICKUP_LOCATION` | ✅ | Exact pickup nickname, e.g. `warehouse` |
| `SHIPROCKET_WEBHOOK_TOKEN` | — | Random token for webhook verification |

### Frontend (`client/.env`)

| Variable | Required | Description |
|---|---|---|
| `VITE_API_BASE_URL` | ✅ | Backend URL + `/api`, e.g. `http://localhost:5000/api` |

---

## Available Scripts

| Location | Command | Purpose |
|---|---|---|
| `server/` | `npm run dev` | Start with nodemon |
| `server/` | `npm start` | Start production server |
| `client/` | `npm run dev` | Vite dev server |
| `client/` | `npm run build` | Production build to `dist/` |
| `client/` | `npm run preview` | Preview production build |
| `client/` | `npm run lint` | ESLint |

---

## API Overview

All endpoints are prefixed with `/api`.

### Auth
| Method | Path | Description |
|---|---|---|
| `POST` | `/auth/register` | Create account |
| `POST` | `/auth/login` | Issue access and refresh cookies |
| `POST` | `/auth/logout` | Clear cookies |
| `POST` | `/auth/refresh` | Rotate access token |
| `GET` | `/auth/session` | Public. Returns `{ user }` or `{ user: null }` with 200 |
| `GET` | `/auth/me` | Current user (protected) |
| `PATCH` | `/auth/me` | Update profile |
| `POST` | `/auth/forgot-password` | Send reset email |
| `POST` | `/auth/reset-password` | Complete reset |

### Products
| Method | Path | Description |
|---|---|---|
| `GET` | `/products` | Paginated list. Filters: `q`, `category`, `garmentType`, `colors`, `minPrice`, `maxPrice`, `sort` |
| `GET` | `/products/:slugOrId` | Product and related items |
| `GET` | `/categories` | Active categories |
| `GET` | `/products/:productId/reviews` | List reviews |
| `POST` | `/products/:productId/reviews` | Add review (verified purchase) |

### Cart and Wishlist
| Method | Path | Description |
|---|---|---|
| `GET` | `/cart` | Get cart |
| `POST` | `/cart/items` | Add item |
| `PATCH` | `/cart/items/:productId` | Update quantity |
| `DELETE` | `/cart/items/:productId` | Remove item |
| `DELETE` | `/cart` | Clear cart |
| `POST` | `/cart/merge` | Merge guest cart |
| `GET` | `/wishlist` | Get wishlist |
| `POST` | `/wishlist/:productId` | Add |
| `DELETE` | `/wishlist/:productId` | Remove |
| `POST` | `/wishlist/merge` | Merge guest wishlist |

### Orders and Payments
| Method | Path | Description |
|---|---|---|
| `POST` | `/orders` | Place order (`COD` or `PREPAID`) |
| `GET` | `/orders` | User's orders |
| `GET` | `/orders/:orderId` | Order detail |
| `POST` | `/orders/:orderId/cancel` | Cancel and restore stock |
| `GET` | `/orders/track/:orderId` | Public tracking |
| `POST` | `/payments/create-order` | Create Razorpay order |
| `POST` | `/payments/verify` | Verify signature |
| `POST` | `/payments/webhook` | Razorpay webhook (raw body) |

### Admin (requires `role: admin`)
| Method | Path | Description |
|---|---|---|
| `GET` | `/admin/stats` | Dashboard metrics |
| `GET` | `/admin/products` | List products |
| `GET` | `/admin/products/:id` | Single product |
| `POST` | `/admin/products` | Create |
| `PATCH` | `/admin/products/:id` | Update (duplicate names allowed) |
| `DELETE` | `/admin/products/:id` | Delete |
| `POST` | `/admin/products/upload` | Upload images (multipart) |
| `GET` | `/admin/orders` | List orders |
| `PATCH` | `/admin/orders/:id/status` | Update status |
| `PATCH` | `/admin/orders/:id/tracking` | Manual tracking number |
| `POST` | `/admin/orders/:id/sync-shiprocket` | Manual sync and AWB assignment |
| `GET` | `/admin/users` | Customers |
| `GET/POST/PATCH/DELETE` | `/admin/coupons` | Coupon CRUD |

### Content
| Method | Path | Description |
|---|---|---|
| `GET` | `/posts` | Blog list |
| `GET` | `/posts/:slug` | Post and related |
| `GET` | `/policies` | Policy slugs |
| `GET` | `/policies/:slug` | Policy page |
| `POST` | `/contact` | Contact form |
| `POST` | `/newsletter` | Subscribe |
| `GET/POST` | `/coupons/:code` | Validate coupon |

---

## Payment Flow (Razorpay)

**Prepaid**
1. Customer checks out with Prepaid.
2. `POST /orders` creates a `pending` order.
3. `POST /payments/create-order` returns a Razorpay order ID.
4. Razorpay checkout opens and the customer pays.
5. `POST /payments/verify` sends `razorpay_order_id`, `razorpay_payment_id` and `razorpay_signature`.
6. The backend validates the HMAC, calls `confirmOrder()`, marks the order paid and confirmed, syncs Shiprocket and sends the email.

**COD:** `POST /orders` creates and confirms in one step, reserves stock, sends the email and syncs Shiprocket.

**Webhook:** `payment.captured` and `order.paid` also call `confirmOrder()`, which is idempotent.

---

## Shipping Flow (Shiprocket)

Runs automatically on order confirmation:

1. `POST /orders/create/adhoc` creates the Shiprocket order.
2. `POST /courier/assign/awb` assigns the AWB and courier.
3. `POST /courier/generate/pickup` schedules pickup.
4. `awbCode`, `courierName` and `trackingNumber` are saved on the order.

**Manual fallback:** in `/admin/orders`, orders without an AWB show a **Sync Shiprocket** button. Assigned orders show an AWB badge with courier name and copy button.

**Customer view:** `GET /orders/track/:orderId` returns `awbCode`, `courierName` and `shiprocketTracking` events.

---

## Admin Panel

Sign in with an admin account and go to `/admin`.

| Section | What you can do |
|---|---|
| Dashboard | Revenue chart, recent orders, low stock, average order value, best day |
| Products | Create, edit, delete, duplicate; price, stock, colors, sizes, categories, images, visibility, featured flag, details (Fabric, Fit, Care, Origin) |
| Orders | Update status, add tracking, view AWB, sync Shiprocket, cancel (restores stock) |
| Customers | Search by name or email, view contact info |
| Coupons | Percent or flat, minimum order, maximum discount, expiry, usage limits |

### Creating your first admin user

1. Register at `/signup`.
2. In `mongosh`:
   ```js
   db.users.updateOne({ email: 'you@example.com' }, { $set: { role: 'admin' } })
   ```
3. Log out, log back in and visit `/admin`.

### Duplicate product names
Duplicate names are allowed and slugs are auto-suffixed (`womaniya-hoodie`, `womaniya-hoodie-2`). Color variants are linked by exact `name` match.

---

## Image Hosting (Cloudinary)

- Product images are uploaded through `POST /admin/products/upload` (Multer to Cloudinary, returns `secure_url`).
- Static brand assets live in `client/public/assets/`.
- Product image paths can be full Cloudinary URLs or local paths such as `assets/images/products/Womaniya Hoodie/tee.jpg`.
- An inline SVG fallback prevents broken image cards.

---

## Email (Resend)

Set the sender with `MAIL_FROM`. Templates live in `services/emailService.js`:

- ✉️ Order confirmation (COD and prepaid)
- 🔐 Password reset (10-minute link)
- 📬 Newsletter welcome and admin alert
- 📩 Contact form alert to admin

---

## Analytics (GTM)

Container `GTM-M8D8LDVR` is installed in `client/index.html`. For per-route page views in the SPA, add this in `App.jsx` if it is not already there:

```jsx
const location = useLocation();

useEffect(() => {
  window.dataLayer?.push({
    event: 'page_view',
    page_path: location.pathname + location.search,
  });
}, [location]);
```

Then create a matching trigger in GTM for your GA4 page view tag. Use either this custom event or a History Change trigger, not both, to avoid double counting.

---

## Deployment (Vercel)

### Backend
1. Import `server/` as a Vercel project.
2. Set all backend environment variables.
3. Set `NODE_ENV=production`, `CLIENT_ORIGIN=https://www.retroposhak.com`, `COOKIE_SECURE=true`.
4. Leave `COOKIE_DOMAIN` empty unless you need cross-subdomain cookies.
5. Allow Vercel in MongoDB Atlas Network Access (`0.0.0.0/0`, with a strong database password).
6. Point the Razorpay webhook to `https://<your-api-domain>/api/payments/webhook`.

### Frontend
1. Import `client/` as a Vercel project.
2. Set `VITE_API_BASE_URL=https://<your-api-domain>/api`.
3. Keep the SPA rewrites in `vercel.json`:
   ```json
   {
     "rewrites": [
       { "source": "/assets/(.*)", "destination": "/assets/$1" },
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

### Custom domain
- Frontend: `retroposhak.com` and `www.retroposhak.com`
- Backend: `api.retroposhak.com` (recommended)
- Update `CLIENT_ORIGIN`, `VITE_API_BASE_URL` and the Razorpay webhook URL to match.

---

## Security Notes

- **Cookies:** `httpOnly`; `secure` in prod; `sameSite` is `lax` in dev and `none` in cross-domain prod; `partitioned` in prod (CHIPS).
- **JWT:** separate access and refresh secrets, rotated on refresh.
- **Rate limiting:** stricter limits on auth (`authLimiter`, `passwordResetLimiter`).
- **Passwords:** bcrypt hashed.
- **Stock:** atomic `$inc` reservation, restored on cancel.
- **Webhooks:** Razorpay HMAC-SHA256 verification on `req.rawBody`.
- **CORS:** exact origin allowlist with `credentials: true`.
- Never commit `.env` files.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `401` on `/auth/me` as guest | The frontend should call `/auth/session`. Update `AuthContext` and `authService` |
| `401` on `/admin/*` | Check cookies exist, `COOKIE_DOMAIN` is empty and `COOKIE_SECURE=false` in dev, JWT secrets are unchanged, your role is `admin`, and credentials are enabled in CORS and Axios |
| `502` on `/api/*` | Check the backend logs and `/api/health`. In production, check Vercel deployments, logs, env variables and the Atlas allowlist |
| `Cannot redeclare block-scoped variable 'session'` | Keep only one `session` export in `authController.js` |
| Wrong pickup location | `SHIPROCKET_PICKUP_LOCATION` must exactly match the Shiprocket address nickname (case-sensitive) |
| Shiprocket wallet error | Keep at least ₹100 balance (minimum recharge ₹500), then sync again |
| No AWB after confirmation | Check the pincode, correct it and re-sync |
| Images not loading | Keep files in `client/public/assets/` and use full paths, not bare filenames |
| Categories are empty | Seed them as shown in [Quick Start](#quick-start) |
| "Invalid code" for a coupon | Check `isActive`, `expiresAt`, usage limit and `minOrderValue` |
| Requests go to `/api` and fail | Set `VITE_API_BASE_URL` in `client/.env` and restart Vite |

---

## Developer

**Developed by Ashish Kumar Mishra**

- 💻 GitHub: [@Ash1912](https://github.com/Ash1912)
- 💼 LinkedIn: [Ashish Kumar Mishra](https://www.linkedin.com/in/ashish-kumar-mishra-616321206)

---

## License

© 2026 **Retro Poshak**. All rights reserved.

Built with ♡ in India. *Pehno Yaadein.*