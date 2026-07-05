import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { NextResponse } from 'next/server'

let clientPromise
async function connectToMongo() {
  if (!clientPromise) {
    const c = new MongoClient(process.env.MONGO_URL)
    clientPromise = c.connect().then(() => c)
  }
  const c = await clientPromise
  return c.db(process.env.DB_NAME)
}
function cors(r) {
  r.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGINS || '*')
  r.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  r.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  return r
}
const j = (data, status = 200) => cors(NextResponse.json(data, { status }))
const clean = (arr) => arr.map(({ _id, ...r }) => r)
export async function OPTIONS() { return cors(new NextResponse(null, { status: 200 })) }

// --- Seed data ---
const SEED_CATEGORIES = [
  { id: 'cat-fashion', slug: 'fashion', name: 'Fashion', icon: 'Shirt', description: 'Curated apparel & style', image: 'https://images.pexels.com/photos/4227116/pexels-photo-4227116.jpeg' },
  { id: 'cat-electronics', slug: 'electronics', name: 'Electronics', icon: 'Cpu', description: 'Cutting-edge gadgets', image: 'https://images.pexels.com/photos/7772548/pexels-photo-7772548.jpeg' },
  { id: 'cat-home', slug: 'home', name: 'Home & Living', icon: 'Home', description: 'Elevated home essentials', image: 'https://images.unsplash.com/photo-1584589167171-541ce45f1eea' },
  { id: 'cat-beauty', slug: 'beauty', name: 'Beauty', icon: 'Sparkles', description: 'Glow & self-care', image: 'https://images.pexels.com/photos/4482931/pexels-photo-4482931.jpeg' },
  { id: 'cat-accessories', slug: 'accessories', name: 'Accessories', icon: 'Watch', description: 'Refined details', image: 'https://images.pexels.com/photos/380782/pexels-photo-380782.jpeg' },
  { id: 'cat-footwear', slug: 'footwear', name: 'Footwear', icon: 'Footprints', description: 'Step into premium', image: 'https://images.pexels.com/photos/4901935/pexels-photo-4901935.jpeg' },
]

// Attribute schema definitions per category
const SEED_ATTR_SCHEMAS = [
  { id: 'as-fashion', category: 'fashion', fields: [
    { key: 'size', label: 'Size', type: 'select', options: ['XS','S','M','L','XL','XXL'], variant: true },
    { key: 'color', label: 'Color', type: 'color', options: ['Ivory','Sand','Olive','Black','White','Camel'], variant: true },
    { key: 'material', label: 'Material', type: 'text' },
    { key: 'fit', label: 'Fit', type: 'select', options: ['Slim','Regular','Relaxed','Oversized'] },
    { key: 'care', label: 'Care', type: 'text' },
  ]},
  { id: 'as-footwear', category: 'footwear', fields: [
    { key: 'size', label: 'Size', type: 'select', options: ['6','7','8','9','10','11','12'], variant: true },
    { key: 'color', label: 'Color', type: 'color', options: ['White','Black','Sand','Cream'], variant: true },
    { key: 'material', label: 'Material', type: 'text' },
    { key: 'sole', label: 'Sole Type', type: 'select', options: ['Rubber','Cupsole','EVA','Vibram'] },
    { key: 'gender', label: 'Gender', type: 'select', options: ['Men','Women','Unisex'] },
  ]},
  { id: 'as-electronics', category: 'electronics', fields: [
    { key: 'color', label: 'Color', type: 'color', options: ['Black','White','Silver','Space Gray'], variant: true },
    { key: 'warranty', label: 'Warranty', type: 'select', options: ['1 Year','2 Years','3 Years'] },
    { key: 'model', label: 'Model', type: 'text' },
  ]},
  { id: 'as-home', category: 'home', fields: [
    { key: 'size', label: 'Size', type: 'select', options: ['S','M','L'], variant: true },
    { key: 'color', label: 'Color', type: 'color', options: ['Oat','Sage','Rust','Ink','White','Wood'], variant: true },
    { key: 'material', label: 'Material', type: 'text' },
  ]},
  { id: 'as-beauty', category: 'beauty', fields: [
    { key: 'size', label: 'Volume', type: 'select', options: ['30ml','50ml','100ml'], variant: true },
    { key: 'skin_type', label: 'Skin Type', type: 'select', options: ['All','Oily','Dry','Combination'] },
  ]},
  { id: 'as-accessories', category: 'accessories', fields: [
    { key: 'color', label: 'Color', type: 'color', options: ['Gold','Silver','Rose Gold','Black','Cream','Camel'], variant: true },
    { key: 'material', label: 'Material', type: 'text' },
  ]},
]

const SEED_PRODUCTS = [
  { id: 'p1', slug: 'linen-oversized-shirt', name: 'Linen Oversized Shirt', price: 129, mrp: 179, category: 'fashion', brand: 'Aurora Basics', rating: 4.7, reviews: 128, stock: 42, tag: 'new', description: 'Breathable pure linen with a relaxed oversized silhouette. Perfect for everyday elevated wear.', images: ['https://images.pexels.com/photos/10619446/pexels-photo-10619446.jpeg', 'https://images.pexels.com/photos/4227116/pexels-photo-4227116.jpeg', 'https://images.pexels.com/photos/5560194/pexels-photo-5560194.jpeg'], variants: { size: ['S','M','L','XL'], color: ['Ivory','Sand','Olive'] }, specs: { material: '100% Linen', fit: 'Oversized', care: 'Machine wash cold' } },
  { id: 'p2', slug: 'wool-blend-coat', name: 'Wool Blend Overcoat', price: 349, mrp: 449, category: 'fashion', brand: 'Nordwood', rating: 4.9, reviews: 89, stock: 18, tag: 'trending', description: 'Tailored wool-blend overcoat with a minimal silhouette and premium interior lining.', images: ['https://images.pexels.com/photos/4227116/pexels-photo-4227116.jpeg', 'https://images.pexels.com/photos/10619446/pexels-photo-10619446.jpeg'], variants: { size: ['S','M','L','XL'], color: ['Camel','Charcoal'] }, specs: { material: '80% Wool, 20% Polyester', fit: 'Regular', care: 'Dry clean only' } },
  { id: 'p3', slug: 'silk-scarf-set', name: 'Botanica Silk Scarf', price: 79, mrp: 99, category: 'fashion', brand: 'Maison Vera', rating: 4.6, reviews: 214, stock: 62, tag: 'trending', description: 'Hand-rolled 100% mulberry silk scarf with a botanical print inspired by 1920s illustrations.', images: ['https://images.pexels.com/photos/5560194/pexels-photo-5560194.jpeg'], variants: { color: ['Ivory','Rose','Sage'] }, specs: { material: '100% Mulberry Silk', size: '90x90cm' } },
  { id: 'p4', slug: 'wireless-headphones-pro', name: 'Sonic Pro Wireless Headphones', price: 299, mrp: 379, category: 'electronics', brand: 'Sonic Labs', rating: 4.8, reviews: 1204, stock: 74, tag: 'trending', description: 'Studio-grade active noise cancellation, 40h battery life, and spatial audio.', images: ['https://images.pexels.com/photos/7772548/pexels-photo-7772548.jpeg', 'https://images.pexels.com/photos/210927/pexels-photo-210927.jpeg', 'https://images.pexels.com/photos/6893890/pexels-photo-6893890.jpeg'], variants: { color: ['Matte Black','Ivory','Sand'] }, specs: { battery: '40 hours', driver: '40mm', bluetooth: '5.3', anc: 'Adaptive ANC', warranty: '2 Years' } },
  { id: 'p5', slug: 'vintage-film-camera', name: 'Rangefinder Camera R7', price: 899, mrp: 1099, category: 'electronics', brand: 'Optika', rating: 4.9, reviews: 342, stock: 12, tag: 'new', description: 'Premium 35mm rangefinder with all-manual controls and titanium body.', images: ['https://images.pexels.com/photos/210927/pexels-photo-210927.jpeg', 'https://images.pexels.com/photos/7772548/pexels-photo-7772548.jpeg'], variants: {}, specs: { sensor: '35mm Full Frame', lens: 'Interchangeable Mount', weight: '580g' } },
  { id: 'p6', slug: 'smart-hub-display', name: 'Aurora Smart Hub', price: 249, mrp: 299, category: 'electronics', brand: 'Aurora', rating: 4.5, reviews: 561, stock: 33, tag: 'trending', description: '10-inch smart display with ambient sensor and voice-first UX.', images: ['https://images.pexels.com/photos/11129922/pexels-photo-11129922.jpeg'], variants: { color: ['Chalk','Slate'] }, specs: { screen: '10 inch AMOLED', assistant: 'Aurora AI', speakers: 'Stereo 2x5W' } },
  { id: 'p7', slug: 'mechanical-keyboard', name: 'Onyx Mechanical Keyboard', price: 189, mrp: 229, category: 'electronics', brand: 'KeyForge', rating: 4.7, reviews: 428, stock: 55, description: 'Hot-swappable, wireless mechanical keyboard with aluminum body.', images: ['https://images.pexels.com/photos/6893890/pexels-photo-6893890.jpeg'], variants: { color: ['Black','White'] }, specs: { switches: 'Hot-swap', layout: '75%', battery: '8 weeks' } },
  { id: 'p8', slug: 'ceramic-planter-set', name: 'Terra Ceramic Planter', price: 59, mrp: 79, category: 'home', brand: 'Casa Verde', rating: 4.6, reviews: 187, stock: 88, tag: 'trending', description: 'Hand-thrown ceramic planter with drainage tray and matte glaze.', images: ['https://images.unsplash.com/photo-1633505899118-4ca6bd143043'], variants: { size: ['S','M','L'] }, specs: { material: 'Stoneware Ceramic', finish: 'Matte' } },
  { id: 'p9', slug: 'linen-throw-pillow', name: 'Softweave Throw Pillow', price: 45, mrp: 65, category: 'home', brand: 'Nordhaus', rating: 4.5, reviews: 302, stock: 120, description: 'Belgian linen throw pillow with feather down insert.', images: ['https://images.unsplash.com/photo-1584589167171-541ce45f1eea'], variants: { color: ['Oat','Sage','Rust','Ink'] }, specs: { size: '50x50cm', fill: 'Feather Down' } },
  { id: 'p10', slug: 'sculptural-vase', name: 'Sculptural Vase', price: 129, mrp: 179, category: 'home', brand: 'Studio Arc', rating: 4.8, reviews: 96, stock: 24, tag: 'new', description: 'Contemporary sculptural vase inspired by brutalist architecture.', images: ['https://images.unsplash.com/photo-1582643381669-4ad3e9cdac73'], variants: { color: ['Cream','Terracotta'] }, specs: { material: 'Stoneware', height: '32cm' } },
  { id: 'p11', slug: 'aroma-diffuser', name: 'Mist Aroma Diffuser', price: 89, mrp: 119, category: 'home', brand: 'Casa Verde', rating: 4.4, reviews: 421, stock: 66, description: 'Ultrasonic aroma diffuser with mood lighting and 8h runtime.', images: ['https://images.unsplash.com/photo-1560463244-0957d93b2a64'], variants: { color: ['White','Wood'] }, specs: { capacity: '300ml', runtime: '8 hours' } },
  { id: 'p12', slug: 'radiance-serum', name: 'Radiance Vitamin C Serum', price: 65, mrp: 85, category: 'beauty', brand: 'GlowLab', rating: 4.9, reviews: 2103, stock: 200, tag: 'trending', description: '15% stabilized Vitamin C serum for brightening and even skin tone.', images: ['https://images.pexels.com/photos/8990585/pexels-photo-8990585.jpeg'], variants: { size: ['30ml','50ml'] }, specs: { skin_type: 'All', volume: '30ml' } },
  { id: 'p13', slug: 'botanical-perfume', name: 'Botanica Eau de Parfum', price: 149, mrp: 189, category: 'beauty', brand: 'Maison Vera', rating: 4.7, reviews: 512, stock: 44, tag: 'new', description: 'A warm floral fragrance with notes of jasmine, cedar, and vanilla.', images: ['https://images.pexels.com/photos/4482931/pexels-photo-4482931.jpeg'], variants: { size: ['50ml','100ml'] }, specs: { notes: 'Jasmine, Cedar, Vanilla', longevity: '8-10 hours' } },
  { id: 'p14', slug: 'chrono-watch', name: 'Chronograph Steel Watch', price: 449, mrp: 549, category: 'accessories', brand: 'Meridian', rating: 4.8, reviews: 273, stock: 22, tag: 'trending', description: 'Swiss-inspired chronograph with sapphire crystal and steel bracelet.', images: ['https://images.pexels.com/photos/380782/pexels-photo-380782.jpeg', 'https://images.pexels.com/photos/1697570/pexels-photo-1697570.jpeg'], variants: { color: ['Silver','Gold','Black'] }, specs: { case: '42mm Steel', movement: 'Automatic', water: '10 ATM' } },
  { id: 'p15', slug: 'leather-watch', name: 'Heritage Leather Watch', price: 259, mrp: 329, category: 'accessories', brand: 'Meridian', rating: 4.6, reviews: 141, stock: 38, description: 'Minimalist watch with Italian leather strap and slim profile.', images: ['https://images.pexels.com/photos/37547216/pexels-photo-37547216.jpeg'], variants: { color: ['Tan','Black','Cognac'] }, specs: { case: '38mm', strap: 'Italian Leather' } },
  { id: 'p16', slug: 'diver-watch', name: 'Ocean Diver Automatic', price: 599, mrp: 749, category: 'accessories', brand: 'Meridian', rating: 4.9, reviews: 88, stock: 14, tag: 'new', description: 'Professional dive watch with ceramic bezel and 300m water resistance.', images: ['https://images.pexels.com/photos/1697570/pexels-photo-1697570.jpeg'], variants: { color: ['Navy','Green'] }, specs: { case: '42mm Steel', movement: 'Automatic', water: '300m' } },
  { id: 'p17', slug: 'minimal-watch', name: 'Minimal Slim Watch', price: 179, mrp: 219, category: 'accessories', brand: 'Nordwood', rating: 4.4, reviews: 209, stock: 71, description: 'Ultra-thin watch with clean dial and mesh strap.', images: ['https://images.pexels.com/photos/2532053/pexels-photo-2532053.jpeg'], variants: { color: ['Silver','Rose Gold'] }, specs: { case: '36mm', thickness: '6mm' } },
  { id: 'p18', slug: 'aviator-sunglasses', name: 'Voyage Aviator Sunglasses', price: 129, mrp: 169, category: 'accessories', brand: 'Solar', rating: 4.5, reviews: 356, stock: 90, tag: 'trending', description: 'Polarized aviator sunglasses with gradient lens and titanium frame.', images: ['https://images.pexels.com/photos/5202048/pexels-photo-5202048.jpeg'], variants: { color: ['Gold/Green','Silver/Blue'] }, specs: { lens: 'Polarized', frame: 'Titanium' } },
  { id: 'p19', slug: 'square-sunglasses', name: 'Modernist Square Sunglasses', price: 99, mrp: 139, category: 'accessories', brand: 'Solar', rating: 4.3, reviews: 178, stock: 60, description: 'Acetate square-frame sunglasses with UV400 protection.', images: ['https://images.pexels.com/photos/15735139/pexels-photo-15735139.jpeg'], variants: { color: ['Tortoise','Black','Amber'] }, specs: { lens: 'UV400', frame: 'Acetate' } },
  { id: 'p20', slug: 'leather-tote', name: 'Everyday Leather Tote', price: 289, mrp: 359, category: 'accessories', brand: 'Maison Vera', rating: 4.8, reviews: 421, stock: 27, tag: 'trending', description: 'Handcrafted vegetable-tanned leather tote with suede lining.', images: ['https://images.pexels.com/photos/7953286/pexels-photo-7953286.jpeg'], variants: { color: ['Camel','Black','Cognac'] }, specs: { material: 'Full-grain Leather', size: '38x30x14cm' } },
  { id: 'p21', slug: 'crossbody-bag', name: 'Petite Crossbody Bag', price: 189, mrp: 229, category: 'accessories', brand: 'Maison Vera', rating: 4.6, reviews: 267, stock: 52, description: 'Structured crossbody with gold hardware and adjustable strap.', images: ['https://images.pexels.com/photos/5352628/pexels-photo-5352628.jpeg'], variants: { color: ['Cream','Black','Terracotta'] }, specs: { material: 'Leather', size: '22x16x8cm' } },
  { id: 'p22', slug: 'gold-hoop-earrings', name: 'Hoop Earrings 14K', price: 219, mrp: 269, category: 'accessories', brand: 'Lumen', rating: 4.9, reviews: 189, stock: 40, tag: 'new', description: 'Solid 14K gold classic hoop earrings, medium size.', images: ['https://images.pexels.com/photos/7314466/pexels-photo-7314466.jpeg'], variants: { size: ['S','M','L'] }, specs: { material: '14K Gold', weight: '2.4g' } },
  { id: 'p23', slug: 'pearl-necklace', name: 'Freshwater Pearl Necklace', price: 179, mrp: 229, category: 'accessories', brand: 'Lumen', rating: 4.7, reviews: 132, stock: 34, description: 'Cultured freshwater pearl necklace with sterling silver clasp.', images: ['https://images.pexels.com/photos/5301351/pexels-photo-5301351.jpeg'], variants: {}, specs: { material: 'Pearl + 925 Silver', length: '45cm' } },
  { id: 'p24', slug: 'runner-sneakers', name: 'Cloud Runner Sneakers', price: 159, mrp: 199, category: 'footwear', brand: 'Aurora', rating: 4.7, reviews: 903, stock: 110, tag: 'trending', description: 'Ultralight everyday sneakers with responsive foam midsole.', images: ['https://images.pexels.com/photos/4901935/pexels-photo-4901935.jpeg', 'https://images.pexels.com/photos/5560288/pexels-photo-5560288.jpeg'], variants: { size: ['7','8','9','10','11','12'], color: ['White','Black','Sand'] }, specs: { weight: '240g', material: 'Recycled Knit', sole: 'EVA' } },
  { id: 'p25', slug: 'classic-sneakers', name: 'Court Classic Sneakers', price: 139, mrp: 179, category: 'footwear', brand: 'Aurora', rating: 4.5, reviews: 512, stock: 88, tag: 'trending', description: 'Timeless court-inspired leather sneakers with rubber cupsole.', images: ['https://images.pexels.com/photos/5560288/pexels-photo-5560288.jpeg'], variants: { size: ['7','8','9','10','11','12'], color: ['White','Cream'] }, specs: { material: 'Full-grain Leather', sole: 'Rubber' } },
]

const SEED_COUPONS = [
  { id: 'c1', code: 'AURORA10', type: 'percent', value: 10, minCart: 0, expiresAt: null, usageLimit: 10000, used: 0, active: true, description: 'Welcome offer — 10% off any order' },
  { id: 'c2', code: 'WELCOME20', type: 'percent', value: 20, minCart: 150, expiresAt: null, usageLimit: 500, used: 0, active: true, description: '20% off on orders above $150' },
  { id: 'c3', code: 'FLAT50', type: 'flat', value: 50, minCart: 200, expiresAt: null, usageLimit: 1000, used: 0, active: true, description: 'Flat $50 off on orders above $200' },
]

const SEED_BANNERS = [
  { id: 'b1', title: 'Summer Collection 2025', subtitle: 'Curated for the modern life', image: 'https://images.pexels.com/photos/5845610/pexels-photo-5845610.jpeg', cta: 'Shop the Edit', link: 'shop', position: 'hero', active: true, order: 1 },
  { id: 'b2', title: 'Timeless Outerwear', subtitle: 'Winter edit', image: 'https://images.pexels.com/photos/4227116/pexels-photo-4227116.jpeg', cta: 'Explore', link: 'shop?category=fashion', position: 'promo', active: true, order: 1 },
  { id: 'b3', title: 'Sound Engineered.', subtitle: 'Tech edit', image: 'https://images.pexels.com/photos/7772548/pexels-photo-7772548.jpeg', cta: 'Explore', link: 'shop?category=electronics', position: 'promo', active: true, order: 2 },
]

const SEED_HOMEPAGE_CONFIG = {
  id: 'homepage',
  sections: [
    { key: 'hero', enabled: true, order: 1 },
    { key: 'marquee', enabled: true, order: 2 },
    { key: 'categories', enabled: true, order: 3 },
    { key: 'trending', enabled: true, order: 4 },
    { key: 'promo', enabled: true, order: 5 },
    { key: 'newArrivals', enabled: true, order: 6 },
    { key: 'topRated', enabled: true, order: 7 },
    { key: 'deals', enabled: true, order: 8 },
    { key: 'brands', enabled: true, order: 9 },
    { key: 'testimonials', enabled: true, order: 10 },
    { key: 'newsletter', enabled: true, order: 11 },
  ],
}

const SEED_SETTINGS = { id: 'site', brandName: 'Aurora', tagline: 'Curated for the modern life', currency: 'USD', currencySymbol: '$', supportEmail: 'help@aurora.shop', supportPhone: '+1 (555) 123-4567', social: { instagram: '#', twitter: '#', facebook: '#', pinterest: '#' }, freeShippingOver: 100, taxRate: 0.08 }

const SEED_PAGES = [
  { id: 'about', slug: 'about', title: 'About Aurora', content: 'Aurora was founded in 2023 with one simple idea: modern life deserves better designed, more sustainable products. From our studio in Copenhagen we curate the most thoughtful brands and independent makers across fashion, tech, home and beauty. Every product is chosen for its craftsmanship, materials, and story.\n\nOur promise:\n• Only the best — no filler, no compromises\n• Sustainable materials and packaging\n• Fair pricing with transparent margins\n• 30-day easy returns' },
  { id: 'contact', slug: 'contact', title: 'Contact Us', content: 'Have a question, feedback or wholesale inquiry? We would love to hear from you.\n\nEmail: help@aurora.shop\nPhone: +1 (555) 123-4567\nAddress: 42 Nyhavn, Copenhagen 1051, Denmark\nHours: Mon–Fri 9:00–18:00 CET' },
  { id: 'privacy', slug: 'privacy', title: 'Privacy Policy', content: 'We respect your privacy. Aurora only collects the information required to fulfil your orders, personalize your experience and communicate with you about products you have shown interest in.\n\nWhat we collect: name, contact details, shipping addresses, payment tokens (never card numbers), and browsing behavior on our site.\n\nWhat we do not do: sell your data, share with third-party marketers, or store payment card numbers.\n\nContact privacy@aurora.shop with any request under GDPR or CCPA.' },
  { id: 'terms', slug: 'terms', title: 'Terms & Conditions', content: 'By using aurora.shop you agree to the following:\n\n1. Product images are for illustration and colors may vary slightly.\n2. Prices are in USD unless otherwise stated. Taxes may apply based on your region.\n3. Free shipping applies to orders above $100 within contiguous US.\n4. All content on this site is © Aurora 2025 unless otherwise noted.\n5. You must be 18+ to purchase alcohol-adjacent items where applicable.' },
  { id: 'returns', slug: 'returns', title: 'Returns & Refunds', content: 'We want you to love what you buy. If you don\u2019t, return it within 30 days for a full refund.\n\nHow it works:\n1. Go to Account → Orders → Return\n2. Select items and reason\n3. Print prepaid label, drop at any carrier\n4. Refund issued within 5 business days of receipt\n\nExclusions: personal care, opened beauty, custom orders.' },
  { id: 'shipping', slug: 'shipping', title: 'Shipping Information', content: 'Standard shipping is free on orders above $100. Under $100, a flat $12 fee applies within the US.\n\nDelivery estimates:\n• Standard: 3–5 business days\n• Express: 1–2 business days ($15 upgrade)\n• International: 5–14 business days\n\nWe ship to 60+ countries. All orders are trackable with real-time updates.' },
  { id: 'faq', slug: 'faq', title: 'Frequently Asked Questions', content: 'Do you ship internationally? Yes, to 60+ countries.\n\nWhat payment methods do you accept? All major cards, Apple Pay, Google Pay, UPI and Cash-on-Delivery in select regions.\n\nCan I change my order after placing it? Yes, contact us within 1 hour and we will do our best.\n\nHow do I track my order? Sign in and go to Account → Orders. You will get real-time tracking updates.\n\nDo you offer gift wrap? Yes, at checkout select "Gift Wrap" for $5 extra.\n\nWhere are you based? Our studio and warehouse are in Copenhagen, Denmark with a US fulfilment center in New Jersey.' },
  { id: 'careers', slug: 'careers', title: 'Careers at Aurora', content: 'We are hiring! Join a small, passionate team building the future of curated commerce.\n\nOpen roles:\n• Senior Product Designer (Copenhagen or remote)\n• Full-stack Engineer (remote)\n• Buyer, Home & Living (Copenhagen)\n• Customer Care Lead (remote)\n\nEmail careers@aurora.shop with a link to your portfolio.' },
  { id: 'help', slug: 'help', title: 'Help Center', content: 'Need help? Choose the topic that best matches your question:\n\n• Orders & Shipping — track, modify, cancel\n• Returns & Refunds — start a return, refund status\n• Payments — accepted methods, failed payments\n• Account — password, addresses, security\n• Products — sizing, materials, warranties\n\nStill need help? Email help@aurora.shop and we typically respond within 4 hours during business days.' },
]

const SEED_FAQS = [
  { id: 'f1', question: 'How long does shipping take?', answer: 'Standard shipping is 3–5 business days within the US. Express is 1–2 days.', category: 'Shipping', order: 1 },
  { id: 'f2', question: 'What is your return policy?', answer: '30 days no-questions-asked returns with a prepaid label.', category: 'Returns', order: 2 },
  { id: 'f3', question: 'Do you ship internationally?', answer: 'Yes, to 60+ countries. Duties may apply.', category: 'Shipping', order: 3 },
  { id: 'f4', question: 'How do I track my order?', answer: 'Sign in and visit Account → Orders → Track.', category: 'Orders', order: 4 },
  { id: 'f5', question: 'Are the products authentic?', answer: 'Yes, we source directly from brands or authorized distributors.', category: 'Products', order: 5 },
  { id: 'f6', question: 'Can I cancel my order?', answer: 'Yes, within 1 hour of placement from Account → Orders.', category: 'Orders', order: 6 },
]

const SEED_BLOGS = [
  { id: 'blog1', slug: 'winter-outerwear-guide', title: 'The Only Winter Outerwear Guide You Need', excerpt: 'From technical shells to classic wool coats — a curated guide to staying warm without sacrificing style.', cover: 'https://images.pexels.com/photos/4227116/pexels-photo-4227116.jpeg', content: 'Winter has arrived and with it comes the eternal question: how do you stay warm without looking like a marshmallow? We asked our head of merchandising to share her curated picks and layering tips...', author: 'Emma Rose', date: '2025-02-14', tags: ['fashion','winter','guide'] },
  { id: 'blog2', slug: 'sustainable-materials-2025', title: 'Sustainable Materials to Look For in 2025', excerpt: 'A quick primer on regenerative wool, recycled polyester and mushroom leather.', cover: 'https://images.unsplash.com/photo-1584589167171-541ce45f1eea', content: 'The fashion industry is finally waking up. Here are the materials leading the change...', author: 'Marcus L.', date: '2025-01-28', tags: ['sustainability','materials'] },
  { id: 'blog3', slug: 'behind-the-lens-r7', title: 'Behind the Lens: The Rangefinder Camera R7', excerpt: 'How Optika built the most anticipated film camera of the decade.', cover: 'https://images.pexels.com/photos/210927/pexels-photo-210927.jpeg', content: 'For 3 years, a small team in Kyoto worked on a project many said was impossible...', author: 'Sofia K.', date: '2025-03-02', tags: ['electronics','feature'] },
]

const SEED_NAV = { id: 'nav', primary: [{ label: 'Shop', route: 'shop' }, { label: 'New', route: 'shop', params: { tag: 'new' } }, { label: 'Trending', route: 'shop', params: { tag: 'trending' } }, { label: 'Blog', route: 'blog' }] }

async function seedIfEmpty(db, coll, docs) {
  const c = await db.collection(coll).countDocuments().catch(() => 0)
  if (c === 0 && docs.length > 0) await db.collection(coll).insertMany(docs)
}
async function ensureSeed(db) {
  if (!db) return
  await seedIfEmpty(db, 'products', SEED_PRODUCTS.map(p => ({ ...p, createdAt: new Date() })))
  // Migration: rename bestseller tag to trending (per Myntra-style nav)
  await db.collection('products').updateMany({ tag: 'bestseller' }, { $set: { tag: 'trending' } }).catch(() => {})
  await seedIfEmpty(db, 'categories', SEED_CATEGORIES)
  await seedIfEmpty(db, 'attribute_schemas', SEED_ATTR_SCHEMAS)
  await seedIfEmpty(db, 'coupons', SEED_COUPONS)
  await seedIfEmpty(db, 'banners', SEED_BANNERS)
  await seedIfEmpty(db, 'pages', SEED_PAGES)
  await seedIfEmpty(db, 'faqs', SEED_FAQS)
  await seedIfEmpty(db, 'blogs', SEED_BLOGS)
  const configCount = await db.collection('config').countDocuments().catch(() => 0)
  if (configCount === 0) await db.collection('config').insertMany([SEED_HOMEPAGE_CONFIG, SEED_SETTINGS, SEED_NAV])
  const admin = await db.collection('users').findOne({ email: 'admin@aurora.shop' })
  if (!admin) await db.collection('users').insertOne({ id: uuidv4(), email: 'admin@aurora.shop', password: 'admin123', name: 'Aurora Admin', role: 'admin', createdAt: new Date(), walletBalance: 0, loyaltyPoints: 0 })
  const revCount = await db.collection('reviews').countDocuments().catch(() => 0)
  if (revCount === 0) {
    await db.collection('reviews').insertMany([
      { id: uuidv4(), productId: 'p4', userName: 'Alex M.', rating: 5, title: 'Studio-grade sound', text: 'Beautiful build and packaging. Worth every penny. The ANC quality is incredible for the price.', verified: true, helpful: 24, status: 'approved', createdAt: new Date() },
      { id: uuidv4(), productId: 'p4', userName: 'Sarah T.', rating: 4, title: 'Great overall', text: 'Exactly as described, fast shipping. Battery life is impressive.', verified: true, helpful: 12, status: 'approved', createdAt: new Date() },
      { id: uuidv4(), productId: 'p1', userName: 'Jamie K.', rating: 5, title: 'So soft', text: 'Runs a bit oversized but exactly what I wanted. Beautiful linen quality.', verified: true, helpful: 8, status: 'approved', createdAt: new Date() },
      { id: uuidv4(), productId: 'p24', userName: 'Chris L.', rating: 5, title: 'Feels like clouds', text: 'Best sneakers I have owned in years. Comfortable straight out of the box.', verified: true, helpful: 34, status: 'approved', createdAt: new Date() },
      { id: uuidv4(), productId: 'p14', userName: 'David R.', rating: 5, title: 'Elegant timepiece', text: 'The chronograph is beautifully finished. Feels premium.', verified: true, helpful: 19, status: 'approved', createdAt: new Date() },
    ])
  }
}

async function requireUser(request, db) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '')
  if (!token) return null
  const s = await db.collection('sessions').findOne({ token })
  if (!s) return null
  return db.collection('users').findOne({ id: s.userId })
}

async function handleRoute(request, { params }) {
  const { path = [] } = await params
  const route = `/${path.join('/')}`
  const method = request.method
  const parts = route.split('/').filter(Boolean)

  try {
    const db = await connectToMongo()
    await ensureSeed(db)

    if ((route === '/' || route === '/root') && method === 'GET') return j({ message: 'Aurora API v2' })

    // ---------- CATEGORIES ----------
    if (route === '/categories') {
      if (method === 'GET') return j(clean(await db.collection('categories').find({}).toArray()))
      if (method === 'POST') { const b = await request.json(); const cat = { id: uuidv4(), ...b }; await db.collection('categories').insertOne(cat); return j(cat) }
    }
    if (parts[0] === 'categories' && parts[1]) {
      const id = parts[1]
      if (method === 'PUT') { const b = await request.json(); delete b._id; await db.collection('categories').updateOne({ id }, { $set: b }); return j({ success: true }) }
      if (method === 'DELETE') { await db.collection('categories').deleteOne({ id }); return j({ success: true }) }
    }

    // ---------- BRANDS ----------
    if (route === '/brands' && method === 'GET') {
      const prods = await db.collection('products').find({}).toArray()
      const map = {}
      prods.forEach(p => {
        if (!map[p.brand]) map[p.brand] = { name: p.brand, count: 0, categories: new Set() }
        map[p.brand].count++
        map[p.brand].categories.add(p.category)
      })
      const brands = Object.values(map).map(b => ({ name: b.name, count: b.count, categories: [...b.categories] }))
      return j(brands)
    }

    // ---------- ATTRIBUTE SCHEMAS ----------
    if (route === '/attribute-schemas' && method === 'GET') return j(clean(await db.collection('attribute_schemas').find({}).toArray()))
    if (parts[0] === 'attribute-schemas' && parts[1] === 'category' && parts[2]) {
      const s = await db.collection('attribute_schemas').findOne({ category: parts[2] })
      return j(s ? (({ _id, ...r }) => r)(s) : { fields: [] })
    }
    if (parts[0] === 'attribute-schemas' && parts[1] && method === 'PUT') {
      const b = await request.json(); delete b._id
      await db.collection('attribute_schemas').updateOne({ id: parts[1] }, { $set: b }, { upsert: true })
      return j({ success: true })
    }

    // ---------- PRODUCTS ----------
    if (route === '/products' && method === 'GET') {
      const url = new URL(request.url)
      const q = url.searchParams.get('q')?.toLowerCase()
      const category = url.searchParams.get('category')
      const brand = url.searchParams.get('brand')
      const brands = url.searchParams.get('brands')?.split(',').filter(Boolean)
      const minPrice = parseFloat(url.searchParams.get('minPrice') || '0')
      const maxPrice = parseFloat(url.searchParams.get('maxPrice') || '99999')
      const rating = parseFloat(url.searchParams.get('rating') || '0')
      const sort = url.searchParams.get('sort') || 'popular'
      const tag = url.searchParams.get('tag')
      const inStock = url.searchParams.get('inStock')
      const limit = parseInt(url.searchParams.get('limit') || '100')
      const filter = { price: { $gte: minPrice, $lte: maxPrice }, rating: { $gte: rating } }
      if (category) filter.category = category
      if (brand) filter.brand = brand
      if (brands?.length) filter.brand = { $in: brands }
      if (tag) filter.tag = tag
      if (inStock === 'true') filter.stock = { $gt: 0 }
      if (q) filter.$or = [{ name: { $regex: q, $options: 'i' } }, { brand: { $regex: q, $options: 'i' } }, { description: { $regex: q, $options: 'i' } }, { id: q }, { slug: q }]
      let sortObj = { reviews: -1 }
      if (sort === 'price_asc') sortObj = { price: 1 }
      else if (sort === 'price_desc') sortObj = { price: -1 }
      else if (sort === 'newest') sortObj = { createdAt: -1 }
      else if (sort === 'rating') sortObj = { rating: -1 }
      else if (sort === 'discount') sortObj = { mrp: -1 } // approximate
      return j(clean(await db.collection('products').find(filter).sort(sortObj).limit(limit).toArray()))
    }
    if (parts[0] === 'products' && parts[1] && method === 'GET') {
      const id = parts[1]
      const p = await db.collection('products').findOne({ $or: [{ id }, { slug: id }] })
      if (!p) return j({ error: 'Not found' }, 404)
      const related = await db.collection('products').find({ category: p.category, id: { $ne: p.id } }).limit(6).toArray()
      const fbt = await db.collection('products').find({ id: { $ne: p.id } }).sort({ rating: -1 }).limit(3).toArray()
      const revs = await db.collection('reviews').find({ productId: p.id, status: 'approved' }).sort({ helpful: -1 }).toArray()
      const { _id, ...rest } = p
      return j({ ...rest, related: clean(related), frequentlyBoughtTogether: clean(fbt), reviewList: clean(revs) })
    }
    if (route === '/products' && method === 'POST') {
      const b = await request.json()
      const p = { id: uuidv4(), createdAt: new Date(), rating: 0, reviews: 0, ...b }
      await db.collection('products').insertOne(p)
      const { _id, ...rest } = p
      return j(rest)
    }
    if (parts[0] === 'products' && parts[1] && method === 'PUT') {
      const b = await request.json(); delete b._id
      await db.collection('products').updateOne({ id: parts[1] }, { $set: b })
      const p = await db.collection('products').findOne({ id: parts[1] })
      return j(p ? (({ _id, ...r }) => r)(p) : { success: true })
    }
    if (parts[0] === 'products' && parts[1] && method === 'DELETE') {
      await db.collection('products').deleteOne({ id: parts[1] })
      return j({ success: true })
    }

    // ---------- SEARCH ----------
    if (route === '/search/suggestions' && method === 'GET') {
      const url = new URL(request.url)
      const q = (url.searchParams.get('q') || '').toLowerCase().trim()
      if (!q) {
        const trending = await db.collection('products').find({ tag: 'trending' }).sort({ reviews: -1 }).limit(5).toArray()
        return j({ products: [], categories: [], brands: [], trending: clean(trending) })
      }
      const rgx = { $regex: q, $options: 'i' }
      const [products, cats, brandsData] = await Promise.all([
        db.collection('products').find({ $or: [{ name: rgx }, { description: rgx }, { brand: rgx }] }).limit(6).toArray(),
        db.collection('categories').find({ $or: [{ name: rgx }, { slug: rgx }] }).limit(4).toArray(),
        db.collection('products').aggregate([{ $match: { brand: rgx } }, { $group: { _id: '$brand', count: { $sum: 1 } } }, { $limit: 5 }]).toArray(),
      ])
      return j({ products: clean(products), categories: clean(cats), brands: brandsData.map(b => ({ name: b._id, count: b.count })), trending: [] })
    }

    // ---------- REVIEWS ----------
    if (route === '/reviews' && method === 'GET') {
      const url = new URL(request.url)
      const productId = url.searchParams.get('productId')
      const status = url.searchParams.get('status') || 'approved'
      const filter = status === 'all' ? {} : { status }
      if (productId) filter.productId = productId
      return j(clean(await db.collection('reviews').find(filter).sort({ createdAt: -1 }).toArray()))
    }
    if (route === '/reviews' && method === 'POST') {
      const b = await request.json()
      const r = { id: uuidv4(), createdAt: new Date(), verified: true, helpful: 0, status: 'approved', ...b }
      await db.collection('reviews').insertOne(r)
      // update product rating
      const all = await db.collection('reviews').find({ productId: b.productId, status: 'approved' }).toArray()
      const avg = all.reduce((s, x) => s + x.rating, 0) / all.length
      await db.collection('products').updateOne({ id: b.productId }, { $set: { rating: +avg.toFixed(1), reviews: all.length } })
      const { _id, ...rest } = r
      return j(rest)
    }
    if (parts[0] === 'reviews' && parts[1] && parts[2] === 'helpful' && method === 'POST') {
      await db.collection('reviews').updateOne({ id: parts[1] }, { $inc: { helpful: 1 } })
      return j({ success: true })
    }
    if (parts[0] === 'reviews' && parts[1] && method === 'PUT') {
      const b = await request.json(); delete b._id
      await db.collection('reviews').updateOne({ id: parts[1] }, { $set: b })
      return j({ success: true })
    }
    if (parts[0] === 'reviews' && parts[1] && method === 'DELETE') {
      await db.collection('reviews').deleteOne({ id: parts[1] })
      return j({ success: true })
    }

    // ---------- AUTH ----------
    if (route === '/auth/login' && method === 'POST') {
      const { email, password } = await request.json()
      const u = await db.collection('users').findOne({ email })
      if (!u || u.password !== password) return j({ error: 'Invalid credentials' }, 401)
      const token = uuidv4()
      await db.collection('sessions').insertOne({ token, userId: u.id, createdAt: new Date(), userAgent: request.headers.get('user-agent') })
      const { _id, password: _pw, ...safe } = u
      return j({ token, user: safe })
    }
    if (route === '/auth/register' && method === 'POST') {
      const { email, password, name } = await request.json()
      if (await db.collection('users').findOne({ email })) return j({ error: 'Email already registered' }, 400)
      const u = { id: uuidv4(), email, password, name: name || email.split('@')[0], role: 'customer', createdAt: new Date(), walletBalance: 100, loyaltyPoints: 0 }
      await db.collection('users').insertOne(u)
      const token = uuidv4()
      await db.collection('sessions').insertOne({ token, userId: u.id, createdAt: new Date() })
      const { password: _pw, ...safe } = u
      return j({ token, user: safe })
    }
    if (route === '/auth/logout' && method === 'POST') {
      const token = request.headers.get('authorization')?.replace('Bearer ', '')
      if (token) await db.collection('sessions').deleteOne({ token })
      return j({ success: true })
    }
    if (route === '/auth/me' && method === 'GET') {
      const u = await requireUser(request, db)
      if (!u) return j({ error: 'Not authenticated' }, 401)
      const { _id, password, ...safe } = u
      return j(safe)
    }
    if (route === '/auth/sessions' && method === 'GET') {
      const u = await requireUser(request, db)
      if (!u) return j({ error: 'Not authenticated' }, 401)
      const sessions = await db.collection('sessions').find({ userId: u.id }).toArray()
      return j(sessions.map(({ _id, token, ...r }) => ({ ...r, tokenPreview: token.slice(0, 8) + '…' })))
    }

    // ---------- USERS ----------
    if (parts[0] === 'users' && parts[1]) {
      if (method === 'PUT') {
        const b = await request.json(); delete b._id; delete b.role
        await db.collection('users').updateOne({ id: parts[1] }, { $set: b })
        const u = await db.collection('users').findOne({ id: parts[1] })
        const { _id, password, ...safe } = u
        return j(safe)
      }
      if (method === 'DELETE') {
        await db.collection('users').deleteOne({ id: parts[1] })
        await db.collection('sessions').deleteMany({ userId: parts[1] })
        return j({ success: true })
      }
      if (method === 'GET') {
        const u = await db.collection('users').findOne({ id: parts[1] })
        if (!u) return j({ error: 'Not found' }, 404)
        const { _id, password, ...safe } = u
        return j(safe)
      }
    }
    if (route === '/users' && method === 'GET') {
      const users = await db.collection('users').find({}).toArray()
      return j(users.map(({ _id, password, ...r }) => r))
    }

    // ---------- ADDRESSES ----------
    if (parts[0] === 'users' && parts[2] === 'addresses') {
      const userId = parts[1]
      if (method === 'GET') return j(clean(await db.collection('addresses').find({ userId }).toArray()))
      if (method === 'POST') { const b = await request.json(); const a = { id: uuidv4(), userId, createdAt: new Date(), ...b }; await db.collection('addresses').insertOne(a); return j(a) }
    }
    if (parts[0] === 'addresses' && parts[1]) {
      if (method === 'PUT') { const b = await request.json(); delete b._id; await db.collection('addresses').updateOne({ id: parts[1] }, { $set: b }); return j({ success: true }) }
      if (method === 'DELETE') { await db.collection('addresses').deleteOne({ id: parts[1] }); return j({ success: true }) }
    }

    // ---------- ORDERS ----------
    if (route === '/orders' && method === 'POST') {
      const b = await request.json()
      const settings = await db.collection('config').findOne({ id: 'site' }) || SEED_SETTINGS
      const subtotal = b.items.reduce((s, it) => s + it.price * it.quantity, 0)
      const shipping = subtotal > (settings.freeShippingOver || 100) ? 0 : 12
      const tax = +(subtotal * (settings.taxRate || 0.08)).toFixed(2)
      const discount = b.discount || 0
      const total = +(subtotal + shipping + tax - discount).toFixed(2)
      const order = {
        id: uuidv4(),
        orderNumber: 'AUR-' + Math.floor(100000 + Math.random() * 900000),
        items: b.items, customer: b.customer, address: b.address,
        userId: b.userId || null,
        subtotal, shipping, tax, discount, total,
        status: 'confirmed',
        timeline: [{ status: 'confirmed', at: new Date(), note: 'Order placed successfully' }],
        payment: { method: b.paymentMethod || 'card', status: 'paid' },
        couponCode: b.couponCode || null,
        estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
      }
      await db.collection('orders').insertOne(order)
      // decrement stock
      for (const it of b.items) {
        await db.collection('products').updateOne({ id: it.id }, { $inc: { stock: -it.quantity } })
      }
      // award loyalty points (1 point per $1)
      if (b.userId) {
        await db.collection('users').updateOne({ id: b.userId }, { $inc: { loyaltyPoints: Math.floor(total) } })
      }
      // notification
      await db.collection('notifications').insertOne({ id: uuidv4(), userId: b.userId, type: 'order', title: 'Order confirmed', body: `Your order ${order.orderNumber} has been placed.`, read: false, createdAt: new Date() })
      const { _id, ...rest } = order
      return j(rest)
    }
    if (route === '/orders' && method === 'GET') {
      const url = new URL(request.url)
      const email = url.searchParams.get('email')
      const userId = url.searchParams.get('userId')
      const filter = {}
      if (email) filter['customer.email'] = email
      if (userId) filter.userId = userId
      return j(clean(await db.collection('orders').find(filter).sort({ createdAt: -1 }).limit(200).toArray()))
    }
    if (parts[0] === 'orders' && parts[1] && !parts[2] && method === 'GET') {
      const o = await db.collection('orders').findOne({ $or: [{ id: parts[1] }, { orderNumber: parts[1] }] })
      if (!o) return j({ error: 'Not found' }, 404)
      const { _id, ...rest } = o
      return j(rest)
    }
    if (parts[0] === 'orders' && parts[1] && !parts[2] && method === 'PUT') {
      const b = await request.json(); delete b._id
      const existing = await db.collection('orders').findOne({ id: parts[1] })
      if (existing && b.status && b.status !== existing.status) {
        b.timeline = [...(existing.timeline || []), { status: b.status, at: new Date(), note: `Status updated to ${b.status}` }]
      }
      await db.collection('orders').updateOne({ id: parts[1] }, { $set: b })
      return j({ success: true })
    }
    if (parts[0] === 'orders' && parts[1] && parts[2] === 'cancel' && method === 'POST') {
      const b = await request.json().catch(() => ({}))
      const o = await db.collection('orders').findOne({ id: parts[1] })
      if (!o) return j({ error: 'Not found' }, 404)
      if (['delivered','cancelled','shipped'].includes(o.status)) return j({ error: 'Cannot cancel order in status ' + o.status }, 400)
      const timeline = [...(o.timeline || []), { status: 'cancelled', at: new Date(), note: b.reason || 'Customer cancelled' }]
      await db.collection('orders').updateOne({ id: parts[1] }, { $set: { status: 'cancelled', timeline, cancellation: { reason: b.reason, at: new Date() } } })
      // restore stock
      for (const it of o.items) await db.collection('products').updateOne({ id: it.id }, { $inc: { stock: it.quantity } })
      return j({ success: true })
    }
    if (parts[0] === 'orders' && parts[1] && parts[2] === 'return' && method === 'POST') {
      const b = await request.json()
      const returnReq = { id: uuidv4(), orderId: parts[1], items: b.items, reason: b.reason, status: 'requested', createdAt: new Date(), refundAmount: b.refundAmount || 0 }
      await db.collection('returns').insertOne(returnReq)
      await db.collection('orders').updateOne({ id: parts[1] }, { $set: { returnStatus: 'requested' }, $push: { timeline: { status: 'return-requested', at: new Date(), note: 'Return requested' } } })
      return j(returnReq)
    }
    if (route === '/returns' && method === 'GET') return j(clean(await db.collection('returns').find({}).sort({ createdAt: -1 }).toArray()))
    if (parts[0] === 'returns' && parts[1] && method === 'PUT') {
      const b = await request.json(); delete b._id
      await db.collection('returns').updateOne({ id: parts[1] }, { $set: b })
      return j({ success: true })
    }

    // ---------- COUPONS ----------
    if (route === '/coupons' && method === 'GET') return j(clean(await db.collection('coupons').find({}).toArray()))
    if (route === '/coupons' && method === 'POST') { const b = await request.json(); const c = { id: uuidv4(), used: 0, active: true, ...b, code: b.code.toUpperCase() }; await db.collection('coupons').insertOne(c); return j(c) }
    if (parts[0] === 'coupons' && parts[1] === 'validate' && method === 'POST') {
      const { code, subtotal } = await request.json()
      const c = await db.collection('coupons').findOne({ code: code?.toUpperCase(), active: true })
      if (!c) return j({ error: 'Invalid coupon' }, 400)
      if (c.expiresAt && new Date(c.expiresAt) < new Date()) return j({ error: 'Coupon expired' }, 400)
      if (c.usageLimit && c.used >= c.usageLimit) return j({ error: 'Coupon usage limit reached' }, 400)
      if (subtotal < (c.minCart || 0)) return j({ error: `Minimum cart of $${c.minCart} required` }, 400)
      const discount = c.type === 'percent' ? +(subtotal * c.value / 100).toFixed(2) : c.value
      return j({ code: c.code, discount, type: c.type, value: c.value })
    }
    if (parts[0] === 'coupons' && parts[1] && method === 'PUT') { const b = await request.json(); delete b._id; await db.collection('coupons').updateOne({ id: parts[1] }, { $set: b }); return j({ success: true }) }
    if (parts[0] === 'coupons' && parts[1] && method === 'DELETE') { await db.collection('coupons').deleteOne({ id: parts[1] }); return j({ success: true }) }

    // ---------- BANNERS ----------
    if (route === '/banners' && method === 'GET') {
      const url = new URL(request.url)
      const position = url.searchParams.get('position')
      const filter = { active: true }
      if (position) filter.position = position
      return j(clean(await db.collection('banners').find(filter).sort({ order: 1 }).toArray()))
    }
    if (route === '/banners' && method === 'POST') { const b = await request.json(); const bn = { id: uuidv4(), active: true, order: 999, ...b }; await db.collection('banners').insertOne(bn); return j(bn) }
    if (parts[0] === 'banners' && parts[1] && method === 'PUT') { const b = await request.json(); delete b._id; await db.collection('banners').updateOne({ id: parts[1] }, { $set: b }); return j({ success: true }) }
    if (parts[0] === 'banners' && parts[1] && method === 'DELETE') { await db.collection('banners').deleteOne({ id: parts[1] }); return j({ success: true }) }

    // ---------- CONFIG (homepage, site, nav) ----------
    if (parts[0] === 'config' && parts[1]) {
      const id = parts[1]
      if (method === 'GET') { const c = await db.collection('config').findOne({ id }); return j(c ? (({ _id, ...r }) => r)(c) : {}) }
      if (method === 'PUT') { const b = await request.json(); delete b._id; await db.collection('config').updateOne({ id }, { $set: b }, { upsert: true }); return j({ success: true }) }
    }

    // ---------- PAGES (CMS) ----------
    if (route === '/pages' && method === 'GET') return j(clean(await db.collection('pages').find({}).toArray()))
    if (parts[0] === 'pages' && parts[1] && method === 'GET') { const p = await db.collection('pages').findOne({ $or: [{ id: parts[1] }, { slug: parts[1] }] }); return j(p ? (({ _id, ...r }) => r)(p) : { error: 'Not found' }, p ? 200 : 404) }
    if (route === '/pages' && method === 'POST') { const b = await request.json(); const p = { id: b.slug || uuidv4(), ...b, createdAt: new Date() }; await db.collection('pages').insertOne(p); return j(p) }
    if (parts[0] === 'pages' && parts[1] && method === 'PUT') { const b = await request.json(); delete b._id; await db.collection('pages').updateOne({ id: parts[1] }, { $set: b }); return j({ success: true }) }
    if (parts[0] === 'pages' && parts[1] && method === 'DELETE') { await db.collection('pages').deleteOne({ id: parts[1] }); return j({ success: true }) }

    // ---------- FAQs ----------
    if (route === '/faqs' && method === 'GET') return j(clean(await db.collection('faqs').find({}).sort({ order: 1 }).toArray()))
    if (route === '/faqs' && method === 'POST') { const b = await request.json(); const f = { id: uuidv4(), order: 999, ...b }; await db.collection('faqs').insertOne(f); return j(f) }
    if (parts[0] === 'faqs' && parts[1] && method === 'PUT') { const b = await request.json(); delete b._id; await db.collection('faqs').updateOne({ id: parts[1] }, { $set: b }); return j({ success: true }) }
    if (parts[0] === 'faqs' && parts[1] && method === 'DELETE') { await db.collection('faqs').deleteOne({ id: parts[1] }); return j({ success: true }) }

    // ---------- BLOGS ----------
    if (route === '/blogs' && method === 'GET') return j(clean(await db.collection('blogs').find({}).sort({ date: -1 }).toArray()))
    if (parts[0] === 'blogs' && parts[1] && method === 'GET') { const b = await db.collection('blogs').findOne({ $or: [{ id: parts[1] }, { slug: parts[1] }] }); return j(b ? (({ _id, ...r }) => r)(b) : { error: 'Not found' }, b ? 200 : 404) }
    if (route === '/blogs' && method === 'POST') { const b = await request.json(); const bl = { id: b.slug || uuidv4(), date: new Date().toISOString().split('T')[0], ...b }; await db.collection('blogs').insertOne(bl); return j(bl) }
    if (parts[0] === 'blogs' && parts[1] && method === 'PUT') { const b = await request.json(); delete b._id; await db.collection('blogs').updateOne({ id: parts[1] }, { $set: b }); return j({ success: true }) }
    if (parts[0] === 'blogs' && parts[1] && method === 'DELETE') { await db.collection('blogs').deleteOne({ id: parts[1] }); return j({ success: true }) }

    // ---------- NOTIFICATIONS ----------
    if (route === '/notifications' && method === 'GET') {
      const url = new URL(request.url)
      const userId = url.searchParams.get('userId')
      const filter = userId ? { $or: [{ userId }, { userId: null }] } : {}
      return j(clean(await db.collection('notifications').find(filter).sort({ createdAt: -1 }).limit(50).toArray()))
    }
    if (parts[0] === 'notifications' && parts[1] === 'read-all' && method === 'POST') {
      const b = await request.json().catch(() => ({}))
      await db.collection('notifications').updateMany({ userId: b.userId }, { $set: { read: true } })
      return j({ success: true })
    }
    if (parts[0] === 'notifications' && parts[1] && method === 'PUT') {
      const b = await request.json(); await db.collection('notifications').updateOne({ id: parts[1] }, { $set: b }); return j({ success: true })
    }

    // ---------- WALLET / LOYALTY ----------
    if (parts[0] === 'wallet' && parts[1] && method === 'GET') {
      const u = await db.collection('users').findOne({ id: parts[1] })
      const txns = await db.collection('wallet_txns').find({ userId: parts[1] }).sort({ createdAt: -1 }).limit(50).toArray()
      return j({ balance: u?.walletBalance || 0, loyaltyPoints: u?.loyaltyPoints || 0, transactions: clean(txns) })
    }

    // ---------- ADMIN STATS ----------
    if (route === '/admin/stats' && method === 'GET') {
      const [orders, productCount, customerCount, pendingReturns] = await Promise.all([
        db.collection('orders').find({}).toArray(),
        db.collection('products').countDocuments(),
        db.collection('users').countDocuments({ role: 'customer' }),
        db.collection('returns').countDocuments({ status: 'requested' }),
      ])
      const revenue = orders.reduce((s, o) => s + (o.total || 0), 0)
      const lowStock = clean(await db.collection('products').find({ stock: { $lt: 20 } }).limit(10).toArray())
      const pendingOrders = orders.filter(o => o.status === 'confirmed' || o.status === 'processing').length
      const recentOrders = clean(orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8))
      const days = []
      for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0)
        const next = new Date(d); next.setDate(next.getDate() + 1)
        const total = orders.filter(o => new Date(o.createdAt) >= d && new Date(o.createdAt) < next).reduce((s, o) => s + o.total, 0)
        days.push({ day: d.toLocaleDateString('en-US', { weekday: 'short' }), sales: +total.toFixed(2) })
      }
      // top categories
      const catRev = {}
      orders.forEach(o => o.items?.forEach(it => {
        catRev[it.category || 'other'] = (catRev[it.category || 'other'] || 0) + it.price * it.quantity
      }))
      const topCategories = Object.entries(catRev).map(([name, revenue]) => ({ name, revenue: +revenue.toFixed(2) })).sort((a, b) => b.revenue - a.revenue).slice(0, 6)
      return j({ revenue: +revenue.toFixed(2), orderCount: orders.length, productCount, customerCount, pendingOrders, pendingReturns, lowStock, recentOrders, salesByDay: days, topCategories })
    }

    return j({ error: `Route ${route} not found` }, 404)
  } catch (error) {
    console.error('API Error:', error)
    return j({ error: 'Internal server error', detail: error.message }, 500)
  }
}

export const GET = handleRoute
export const POST = handleRoute
export const PUT = handleRoute
export const DELETE = handleRoute
export const PATCH = handleRoute
