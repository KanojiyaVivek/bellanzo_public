# Aurora E-Commerce — Product Requirements

## Vision
Build a modern, production-ready full-stack e-commerce platform comparable to Myntra/Amazon with a premium UI, complete customer flows, and a comprehensive Admin CMS. Every UI action must communicate with a real backend (MongoDB) — no placeholder logic.

## Stack (as-built)
- Frontend: Next.js 14 (App Router), React 18, Tailwind CSS, shadcn/ui, framer-motion, recharts, react-markdown
- Backend: Next.js API routes (unified route `/api/[[...path]]`) → MongoDB
- Currency: INR (₹) throughout
- Auth: session-token (Bearer) stored server-side

## Delivered Features
### Storefront
- Landing page (hero, marquee, categories, trending, promo, new arrivals, top-rated, deals, brands, testimonials, newsletter — all sections DB-configurable)
- Shop listing with filters (category, brand, price 0–₹1L, tag), sort, pagination
- Product Detail Page with dynamic variant selector (color swatches + size pills driven by attribute_schemas)
- **Multi-step Checkout wizard**: Address → Shipping → Payment → Review
  - Field-level validation (email regex, Indian mobile 10-digit, PIN 6-digit)
  - Live shipping estimator (Standard/Express/Same-Day) via `/api/shipping/estimate` — PIN-based zones + metro detection
  - COD auto-disabled for orders > ₹50k or restricted PIN prefixes
  - MOCKED payment: Luhn card validation, brand detection (Visa/Mastercard/Amex/RuPay), UPI regex, COD ₹49 fee
  - Order review with editable back-navigation to each step
  - Server-side total recompute (client can't tamper)
- Cart with dynamic INR summary, GST 18%, free-ship progress bar
- Wishlist, Login/Register, Order success, Order history
- CMS pages, Blog list/detail

### Admin CMS
- Dashboard, Products CRUD (dynamic attribute form), Orders (Invoice/Label/Packing print), Users (suspend/reset), Brands, Categories, Attribute Schemas, CMS Pages, FAQs, Blog, Banners, Settings, Analytics

### Security (NEW)
- **Rate limiting** — per-IP, 3 buckets (auth 15/min, write 60/min, default 120/min); returns 429 with `Retry-After`
- **Input sanitization** — recursive strip of Mongo `$` operators, dot keys, null bytes; caps string length
- **Auth validation** — email format regex, password ≥ 6 chars
- **NoSQL injection protection** — rejects non-string email/password
- **Security headers** — X-Content-Type-Options, X-XSS-Protection, Referrer-Policy on all API responses

## Data Model
- `products` {id, slug, name, brand, category, price, mrp, stock, images[], variants{}, specs{}, tag, rating, reviews}
- `attribute_schemas` {id, category, fields[{key,label,type,variant,options[]}]}
- `orders` {id, orderNumber, items[], subtotal, tax, shipping, discount, total, address, customer, payment, status, timeline[], userId}
- `users` {id, email, password, name, role, status, walletBalance, loyaltyPoints}
- `categories`, `brands`, `coupons`, `banners`, `pages`, `faqs`, `blogs`, `reviews`, `returns`, `notifications`, `sessions`, `settings`, `config`

## Test Credentials
Admin: `admin@aurora.shop` / `admin123`

## Backlog / Future
- P0 Advanced Search (autocomplete, typo tolerance, recent searches)
- P1 Complete checkout flow (address validation, shipping estimation, mocked Stripe/COD payment)
- P1 Refactor monolithic `/app/lib/aurora-*.js` into smaller modules (deferred — dev memory fix stabilised runtime)
- P1 Website builder (drag-drop homepage sections)
- P2 SEO / sitemap / image optimization / caching
