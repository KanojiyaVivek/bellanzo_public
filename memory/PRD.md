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
- Shop listing with filters (category, brand, price, tag), sort, pagination
- Product Detail Page with:
  - Image gallery, price/MRP/discount, rating, stock badge
  - **Dynamic variant selector** — driven by `attribute_schemas` per category (color renders as swatches with hex mapping, size as pills, size-chart CTA)
  - **Schema-driven Specifications** — non-variant fields displayed in labeled order
  - Related products, frequently-bought-together, review list
- Cart with coupon validation
- Checkout (address form + saved addresses, order summary)
- Wishlist, Login/Register, Order success, Order history
- CMS pages (About, Contact, Privacy, Terms, Returns, Shipping, FAQ, Careers, Help) with markdown rendering
- Blog list + detail

### Admin CMS
- Dashboard with KPIs & 7-day sales chart
- Products CRUD with **dynamic category-driven attribute schema form**
- Orders panel with status updates, timeline
  - **Invoice**, **Shipping Label** (with SVG barcode + QR), **Packing Slip** (printable) — all HTML print-ready
- Users management (suspend, delete, reset password)
- Brands CRUD
- Categories management
- Attribute Schema editor (per-category custom fields)
- CMS Pages editor
- FAQs editor
- Blog editor
- Banners
- Site settings (branding, announcement, currency, social, tax, shipping)
- Analytics (advanced metrics)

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
