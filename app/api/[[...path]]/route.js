import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { NextResponse } from 'next/server'

let client
let db

async function connectToMongo() {
  if (!client) {
    client = new MongoClient(process.env.MONGO_URL)
    await client.connect()
    db = client.db(process.env.DB_NAME)
  }
  return db
}

function handleCORS(response) {
  response.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGINS || '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.headers.set('Access-Control-Allow-Credentials', 'true')
  return response
}

export async function OPTIONS() {
  return handleCORS(new NextResponse(null, { status: 200 }))
}

// ---------- Seed Data ----------
const SEED_CATEGORIES = [
  { id: 'cat-fashion', slug: 'fashion', name: 'Fashion', icon: 'Shirt', description: 'Curated apparel & style' },
  { id: 'cat-electronics', slug: 'electronics', name: 'Electronics', icon: 'Cpu', description: 'Cutting-edge gadgets' },
  { id: 'cat-home', slug: 'home', name: 'Home & Living', icon: 'Home', description: 'Elevated home essentials' },
  { id: 'cat-beauty', slug: 'beauty', name: 'Beauty', icon: 'Sparkles', description: 'Glow & self-care' },
  { id: 'cat-accessories', slug: 'accessories', name: 'Accessories', icon: 'Watch', description: 'Refined details' },
  { id: 'cat-footwear', slug: 'footwear', name: 'Footwear', icon: 'Footprints', description: 'Step into premium' },
]

const SEED_PRODUCTS = [
  // Fashion
  { id: 'p1', slug: 'linen-oversized-shirt', name: 'Linen Oversized Shirt', price: 129, mrp: 179, category: 'fashion', brand: 'Aurora Basics', rating: 4.7, reviews: 128, stock: 42, tag: 'new', description: 'Breathable pure linen with a relaxed oversized silhouette. Perfect for everyday elevated wear.', images: ['https://images.pexels.com/photos/10619446/pexels-photo-10619446.jpeg'], variants: { size: ['S','M','L','XL'], color: ['Ivory','Sand','Olive'] }, specs: { material: '100% Linen', fit: 'Oversized', care: 'Machine wash cold' } },
  { id: 'p2', slug: 'wool-blend-coat', name: 'Wool Blend Overcoat', price: 349, mrp: 449, category: 'fashion', brand: 'Nordwood', rating: 4.9, reviews: 89, stock: 18, tag: 'bestseller', description: 'Tailored wool-blend overcoat with a minimal silhouette and premium interior lining.', images: ['https://images.pexels.com/photos/4227116/pexels-photo-4227116.jpeg'], variants: { size: ['S','M','L','XL'], color: ['Camel','Charcoal'] }, specs: { material: '80% Wool, 20% Polyester', fit: 'Regular', care: 'Dry clean only' } },
  { id: 'p3', slug: 'silk-scarf-set', name: 'Botanica Silk Scarf', price: 79, mrp: 99, category: 'fashion', brand: 'Maison Vera', rating: 4.6, reviews: 214, stock: 62, tag: 'trending', description: 'Hand-rolled 100% mulberry silk scarf with a botanical print inspired by 1920s illustrations.', images: ['https://images.pexels.com/photos/5560194/pexels-photo-5560194.jpeg'], variants: { color: ['Ivory','Rose','Sage'] }, specs: { material: '100% Mulberry Silk', size: '90x90cm' } },
  // Electronics
  { id: 'p4', slug: 'wireless-headphones-pro', name: 'Sonic Pro Wireless Headphones', price: 299, mrp: 379, category: 'electronics', brand: 'Sonic Labs', rating: 4.8, reviews: 1204, stock: 74, tag: 'bestseller', description: 'Studio-grade active noise cancellation, 40h battery life, and spatial audio.', images: ['https://images.pexels.com/photos/7772548/pexels-photo-7772548.jpeg'], variants: { color: ['Matte Black','Ivory','Sand'] }, specs: { battery: '40 hours', driver: '40mm', bluetooth: '5.3', anc: 'Adaptive ANC' } },
  { id: 'p5', slug: 'vintage-film-camera', name: 'Rangefinder Camera R7', price: 899, mrp: 1099, category: 'electronics', brand: 'Optika', rating: 4.9, reviews: 342, stock: 12, tag: 'new', description: 'Premium 35mm rangefinder with all-manual controls and titanium body.', images: ['https://images.pexels.com/photos/210927/pexels-photo-210927.jpeg'], variants: {}, specs: { sensor: '35mm Full Frame', lens: 'Interchangeable Mount', weight: '580g' } },
  { id: 'p6', slug: 'smart-hub-display', name: 'Aurora Smart Hub', price: 249, mrp: 299, category: 'electronics', brand: 'Aurora', rating: 4.5, reviews: 561, stock: 33, tag: 'trending', description: '10-inch smart display with ambient sensor and voice-first UX.', images: ['https://images.pexels.com/photos/11129922/pexels-photo-11129922.jpeg'], variants: { color: ['Chalk','Slate'] }, specs: { screen: '10" AMOLED', assistant: 'Aurora AI', speakers: 'Stereo 2x5W' } },
  { id: 'p7', slug: 'mechanical-keyboard', name: 'Onyx Mechanical Keyboard', price: 189, mrp: 229, category: 'electronics', brand: 'KeyForge', rating: 4.7, reviews: 428, stock: 55, description: 'Hot-swappable, wireless mechanical keyboard with aluminum body.', images: ['https://images.pexels.com/photos/6893890/pexels-photo-6893890.jpeg'], variants: { color: ['Black','White'] }, specs: { switches: 'Hot-swap', layout: '75%', battery: '8 weeks' } },
  // Home
  { id: 'p8', slug: 'ceramic-planter-set', name: 'Terra Ceramic Planter', price: 59, mrp: 79, category: 'home', brand: 'Casa Verde', rating: 4.6, reviews: 187, stock: 88, tag: 'trending', description: 'Hand-thrown ceramic planter with drainage tray and matte glaze.', images: ['https://images.unsplash.com/photo-1633505899118-4ca6bd143043'], variants: { size: ['S','M','L'] }, specs: { material: 'Stoneware Ceramic', finish: 'Matte' } },
  { id: 'p9', slug: 'linen-throw-pillow', name: 'Softweave Throw Pillow', price: 45, mrp: 65, category: 'home', brand: 'Nordhaus', rating: 4.5, reviews: 302, stock: 120, description: 'Belgian linen throw pillow with feather down insert.', images: ['https://images.unsplash.com/photo-1584589167171-541ce45f1eea'], variants: { color: ['Oat','Sage','Rust','Ink'] }, specs: { size: '50x50cm', fill: 'Feather Down' } },
  { id: 'p10', slug: 'sculptural-vase', name: 'Sculptural Vase', price: 129, mrp: 179, category: 'home', brand: 'Studio Arc', rating: 4.8, reviews: 96, stock: 24, tag: 'new', description: 'Contemporary sculptural vase inspired by brutalist architecture.', images: ['https://images.unsplash.com/photo-1582643381669-4ad3e9cdac73'], variants: { color: ['Cream','Terracotta'] }, specs: { material: 'Stoneware', height: '32cm' } },
  { id: 'p11', slug: 'aroma-diffuser', name: 'Mist Aroma Diffuser', price: 89, mrp: 119, category: 'home', brand: 'Casa Verde', rating: 4.4, reviews: 421, stock: 66, description: 'Ultrasonic aroma diffuser with mood lighting and 8h runtime.', images: ['https://images.unsplash.com/photo-1560463244-0957d93b2a64'], variants: { color: ['White','Wood'] }, specs: { capacity: '300ml', runtime: '8 hours' } },
  // Beauty
  { id: 'p12', slug: 'radiance-serum', name: 'Radiance Vitamin C Serum', price: 65, mrp: 85, category: 'beauty', brand: 'GlowLab', rating: 4.9, reviews: 2103, stock: 200, tag: 'bestseller', description: '15% stabilized Vitamin C serum for brightening and even skin tone.', images: ['https://images.pexels.com/photos/8990585/pexels-photo-8990585.jpeg'], variants: { size: ['30ml','50ml'] }, specs: { skin_type: 'All', volume: '30ml' } },
  { id: 'p13', slug: 'botanical-perfume', name: 'Botanica Eau de Parfum', price: 149, mrp: 189, category: 'beauty', brand: 'Maison Vera', rating: 4.7, reviews: 512, stock: 44, tag: 'new', description: 'A warm floral fragrance with notes of jasmine, cedar, and vanilla.', images: ['https://images.pexels.com/photos/4482931/pexels-photo-4482931.jpeg'], variants: { size: ['50ml','100ml'] }, specs: { notes: 'Jasmine, Cedar, Vanilla', longevity: '8-10 hours' } },
  // Accessories - watches
  { id: 'p14', slug: 'chrono-watch', name: 'Chronograph Steel Watch', price: 449, mrp: 549, category: 'accessories', brand: 'Meridian', rating: 4.8, reviews: 273, stock: 22, tag: 'bestseller', description: 'Swiss-inspired chronograph with sapphire crystal and steel bracelet.', images: ['https://images.pexels.com/photos/380782/pexels-photo-380782.jpeg'], variants: { color: ['Silver','Gold','Black'] }, specs: { case: '42mm Steel', movement: 'Automatic', water: '10 ATM' } },
  { id: 'p15', slug: 'leather-watch', name: 'Heritage Leather Watch', price: 259, mrp: 329, category: 'accessories', brand: 'Meridian', rating: 4.6, reviews: 141, stock: 38, description: 'Minimalist watch with Italian leather strap and slim profile.', images: ['https://images.pexels.com/photos/37547216/pexels-photo-37547216.jpeg'], variants: { color: ['Tan','Black','Cognac'] }, specs: { case: '38mm', strap: 'Italian Leather' } },
  { id: 'p16', slug: 'diver-watch', name: 'Ocean Diver Automatic', price: 599, mrp: 749, category: 'accessories', brand: 'Meridian', rating: 4.9, reviews: 88, stock: 14, tag: 'new', description: 'Professional dive watch with ceramic bezel and 300m water resistance.', images: ['https://images.pexels.com/photos/1697570/pexels-photo-1697570.jpeg'], variants: { color: ['Navy','Green'] }, specs: { case: '42mm Steel', movement: 'Automatic', water: '300m' } },
  { id: 'p17', slug: 'minimal-watch', name: 'Minimal Slim Watch', price: 179, mrp: 219, category: 'accessories', brand: 'Nordwood', rating: 4.4, reviews: 209, stock: 71, description: 'Ultra-thin watch with clean dial and mesh strap.', images: ['https://images.pexels.com/photos/2532053/pexels-photo-2532053.jpeg'], variants: { color: ['Silver','Rose Gold'] }, specs: { case: '36mm', thickness: '6mm' } },
  // Sunglasses
  { id: 'p18', slug: 'aviator-sunglasses', name: 'Voyage Aviator Sunglasses', price: 129, mrp: 169, category: 'accessories', brand: 'Solar', rating: 4.5, reviews: 356, stock: 90, tag: 'trending', description: 'Polarized aviator sunglasses with gradient lens and titanium frame.', images: ['https://images.pexels.com/photos/5202048/pexels-photo-5202048.jpeg'], variants: { color: ['Gold/Green','Silver/Blue'] }, specs: { lens: 'Polarized', frame: 'Titanium' } },
  { id: 'p19', slug: 'square-sunglasses', name: 'Modernist Square Sunglasses', price: 99, mrp: 139, category: 'accessories', brand: 'Solar', rating: 4.3, reviews: 178, stock: 60, description: 'Acetate square-frame sunglasses with UV400 protection.', images: ['https://images.pexels.com/photos/15735139/pexels-photo-15735139.jpeg'], variants: { color: ['Tortoise','Black','Amber'] }, specs: { lens: 'UV400', frame: 'Acetate' } },
  // Handbags
  { id: 'p20', slug: 'leather-tote', name: 'Everyday Leather Tote', price: 289, mrp: 359, category: 'accessories', brand: 'Maison Vera', rating: 4.8, reviews: 421, stock: 27, tag: 'bestseller', description: 'Handcrafted vegetable-tanned leather tote with suede lining.', images: ['https://images.pexels.com/photos/7953286/pexels-photo-7953286.jpeg'], variants: { color: ['Camel','Black','Cognac'] }, specs: { material: 'Full-grain Leather', size: '38x30x14cm' } },
  { id: 'p21', slug: 'crossbody-bag', name: 'Petite Crossbody Bag', price: 189, mrp: 229, category: 'accessories', brand: 'Maison Vera', rating: 4.6, reviews: 267, stock: 52, description: 'Structured crossbody with gold hardware and adjustable strap.', images: ['https://images.pexels.com/photos/5352628/pexels-photo-5352628.jpeg'], variants: { color: ['Cream','Black','Terracotta'] }, specs: { material: 'Leather', size: '22x16x8cm' } },
  // Jewelry
  { id: 'p22', slug: 'gold-hoop-earrings', name: 'Hoop Earrings 14K', price: 219, mrp: 269, category: 'accessories', brand: 'Lumen', rating: 4.9, reviews: 189, stock: 40, tag: 'new', description: 'Solid 14K gold classic hoop earrings, medium size.', images: ['https://images.pexels.com/photos/7314466/pexels-photo-7314466.jpeg'], variants: { size: ['S','M','L'] }, specs: { material: '14K Gold', weight: '2.4g' } },
  { id: 'p23', slug: 'pearl-necklace', name: 'Freshwater Pearl Necklace', price: 179, mrp: 229, category: 'accessories', brand: 'Lumen', rating: 4.7, reviews: 132, stock: 34, description: 'Cultured freshwater pearl necklace with sterling silver clasp.', images: ['https://images.pexels.com/photos/5301351/pexels-photo-5301351.jpeg'], variants: {}, specs: { material: 'Pearl + 925 Silver', length: '45cm' } },
  // Footwear
  { id: 'p24', slug: 'runner-sneakers', name: 'Cloud Runner Sneakers', price: 159, mrp: 199, category: 'footwear', brand: 'Aurora', rating: 4.7, reviews: 903, stock: 110, tag: 'bestseller', description: 'Ultralight everyday sneakers with responsive foam midsole.', images: ['https://images.pexels.com/photos/4901935/pexels-photo-4901935.jpeg'], variants: { size: ['7','8','9','10','11','12'], color: ['White','Black','Sand'] }, specs: { weight: '240g', material: 'Recycled Knit' } },
  { id: 'p25', slug: 'classic-sneakers', name: 'Court Classic Sneakers', price: 139, mrp: 179, category: 'footwear', brand: 'Aurora', rating: 4.5, reviews: 512, stock: 88, tag: 'trending', description: 'Timeless court-inspired leather sneakers with rubber cupsole.', images: ['https://images.pexels.com/photos/5560288/pexels-photo-5560288.jpeg'], variants: { size: ['7','8','9','10','11','12'], color: ['White','Cream'] }, specs: { material: 'Full-grain Leather' } },
]

async function ensureSeed(db) {
  const count = await db.collection('products').countDocuments()
  if (count === 0) {
    await db.collection('products').insertMany(SEED_PRODUCTS.map(p => ({ ...p, createdAt: new Date() })))
    await db.collection('categories').insertMany(SEED_CATEGORIES)
    // seed admin user
    await db.collection('users').insertOne({
      id: uuidv4(),
      email: 'admin@aurora.shop',
      password: 'admin123',
      name: 'Aurora Admin',
      role: 'admin',
      createdAt: new Date(),
    })
  }
}

async function handleRoute(request, { params }) {
  const { path = [] } = await params
  const route = `/${path.join('/')}`
  const method = request.method

  try {
    const db = await connectToMongo()
    await ensureSeed(db)

    // Root
    if ((route === '/' || route === '/root') && method === 'GET') {
      return handleCORS(NextResponse.json({ message: 'Aurora API' }))
    }

    // ---------- Categories ----------
    if (route === '/categories' && method === 'GET') {
      const cats = await db.collection('categories').find({}).toArray()
      return handleCORS(NextResponse.json(cats.map(({ _id, ...r }) => r)))
    }

    // ---------- Products ----------
    if (route === '/products' && method === 'GET') {
      const url = new URL(request.url)
      const q = url.searchParams.get('q')?.toLowerCase()
      const category = url.searchParams.get('category')
      const brand = url.searchParams.get('brand')
      const minPrice = parseFloat(url.searchParams.get('minPrice') || '0')
      const maxPrice = parseFloat(url.searchParams.get('maxPrice') || '99999')
      const rating = parseFloat(url.searchParams.get('rating') || '0')
      const sort = url.searchParams.get('sort') || 'popular'
      const tag = url.searchParams.get('tag')
      const limit = parseInt(url.searchParams.get('limit') || '100')

      const filter = { price: { $gte: minPrice, $lte: maxPrice }, rating: { $gte: rating } }
      if (category) filter.category = category
      if (brand) filter.brand = brand
      if (tag) filter.tag = tag
      if (q) filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { brand: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
      ]

      let sortObj = { reviews: -1 }
      if (sort === 'price_asc') sortObj = { price: 1 }
      else if (sort === 'price_desc') sortObj = { price: -1 }
      else if (sort === 'newest') sortObj = { createdAt: -1 }
      else if (sort === 'rating') sortObj = { rating: -1 }

      const products = await db.collection('products').find(filter).sort(sortObj).limit(limit).toArray()
      return handleCORS(NextResponse.json(products.map(({ _id, ...r }) => r)))
    }

    if (route.startsWith('/products/') && method === 'GET') {
      const id = route.split('/')[2]
      const product = await db.collection('products').findOne({ $or: [{ id }, { slug: id }] })
      if (!product) return handleCORS(NextResponse.json({ error: 'Not found' }, { status: 404 }))
      const { _id, ...rest } = product
      // related products
      const related = await db.collection('products').find({ category: product.category, id: { $ne: product.id } }).limit(4).toArray()
      return handleCORS(NextResponse.json({ ...rest, related: related.map(({ _id, ...r }) => r) }))
    }

    // ADMIN: Create product
    if (route === '/products' && method === 'POST') {
      const body = await request.json()
      const product = { id: uuidv4(), createdAt: new Date(), rating: 0, reviews: 0, ...body }
      await db.collection('products').insertOne(product)
      const { _id, ...rest } = product
      return handleCORS(NextResponse.json(rest))
    }

    // ADMIN: Update product
    if (route.startsWith('/products/') && method === 'PUT') {
      const id = route.split('/')[2]
      const body = await request.json()
      delete body._id
      await db.collection('products').updateOne({ id }, { $set: body })
      const updated = await db.collection('products').findOne({ id })
      const { _id, ...rest } = updated
      return handleCORS(NextResponse.json(rest))
    }

    // ADMIN: Delete product
    if (route.startsWith('/products/') && method === 'DELETE') {
      const id = route.split('/')[2]
      await db.collection('products').deleteOne({ id })
      return handleCORS(NextResponse.json({ success: true }))
    }

    // ---------- Auth (basic) ----------
    if (route === '/auth/login' && method === 'POST') {
      const { email, password } = await request.json()
      const user = await db.collection('users').findOne({ email })
      if (!user || user.password !== password) {
        return handleCORS(NextResponse.json({ error: 'Invalid credentials' }, { status: 401 }))
      }
      const { _id, password: _pw, ...safe } = user
      // simple session token
      const token = uuidv4()
      await db.collection('sessions').insertOne({ token, userId: user.id, createdAt: new Date() })
      return handleCORS(NextResponse.json({ token, user: safe }))
    }

    if (route === '/auth/register' && method === 'POST') {
      const { email, password, name } = await request.json()
      const exists = await db.collection('users').findOne({ email })
      if (exists) return handleCORS(NextResponse.json({ error: 'Email already registered' }, { status: 400 }))
      const user = { id: uuidv4(), email, password, name: name || email.split('@')[0], role: 'customer', createdAt: new Date() }
      await db.collection('users').insertOne(user)
      const token = uuidv4()
      await db.collection('sessions').insertOne({ token, userId: user.id, createdAt: new Date() })
      const { password: _pw, ...safe } = user
      return handleCORS(NextResponse.json({ token, user: safe }))
    }

    // ---------- Orders ----------
    if (route === '/orders' && method === 'POST') {
      const body = await request.json()
      const subtotal = body.items.reduce((s, it) => s + it.price * it.quantity, 0)
      const shipping = subtotal > 100 ? 0 : 12
      const tax = +(subtotal * 0.08).toFixed(2)
      const discount = body.discount || 0
      const total = +(subtotal + shipping + tax - discount).toFixed(2)
      const order = {
        id: uuidv4(),
        orderNumber: 'AUR-' + Math.floor(100000 + Math.random() * 900000),
        items: body.items,
        customer: body.customer,
        address: body.address,
        subtotal, shipping, tax, discount, total,
        status: 'confirmed',
        payment: { method: body.paymentMethod || 'card', status: 'paid' },
        createdAt: new Date(),
      }
      await db.collection('orders').insertOne(order)
      const { _id, ...rest } = order
      return handleCORS(NextResponse.json(rest))
    }

    if (route === '/orders' && method === 'GET') {
      const url = new URL(request.url)
      const email = url.searchParams.get('email')
      const filter = email ? { 'customer.email': email } : {}
      const orders = await db.collection('orders').find(filter).sort({ createdAt: -1 }).limit(200).toArray()
      return handleCORS(NextResponse.json(orders.map(({ _id, ...r }) => r)))
    }

    if (route.startsWith('/orders/') && method === 'GET') {
      const id = route.split('/')[2]
      const order = await db.collection('orders').findOne({ $or: [{ id }, { orderNumber: id }] })
      if (!order) return handleCORS(NextResponse.json({ error: 'Not found' }, { status: 404 }))
      const { _id, ...rest } = order
      return handleCORS(NextResponse.json(rest))
    }

    if (route.startsWith('/orders/') && method === 'PUT') {
      const id = route.split('/')[2]
      const body = await request.json()
      delete body._id
      await db.collection('orders').updateOne({ id }, { $set: body })
      return handleCORS(NextResponse.json({ success: true }))
    }

    // ---------- Coupons ----------
    if (route === '/coupons/validate' && method === 'POST') {
      const { code, subtotal } = await request.json()
      const coupons = {
        'AURORA10': { type: 'percent', value: 10, minCart: 0 },
        'WELCOME20': { type: 'percent', value: 20, minCart: 150 },
        'FLAT50': { type: 'flat', value: 50, minCart: 200 },
      }
      const c = coupons[code?.toUpperCase()]
      if (!c) return handleCORS(NextResponse.json({ error: 'Invalid coupon' }, { status: 400 }))
      if (subtotal < c.minCart) return handleCORS(NextResponse.json({ error: `Minimum cart of $${c.minCart} required` }, { status: 400 }))
      const discount = c.type === 'percent' ? +(subtotal * c.value / 100).toFixed(2) : c.value
      return handleCORS(NextResponse.json({ code: code.toUpperCase(), discount, type: c.type, value: c.value }))
    }

    // ---------- Admin Stats ----------
    if (route === '/admin/stats' && method === 'GET') {
      const [orders, products, customers] = await Promise.all([
        db.collection('orders').find({}).toArray(),
        db.collection('products').countDocuments(),
        db.collection('users').countDocuments({ role: 'customer' }),
      ])
      const revenue = orders.reduce((s, o) => s + (o.total || 0), 0)
      const lowStock = await db.collection('products').find({ stock: { $lt: 20 } }).limit(10).toArray()
      const recentOrders = orders.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8)
      // sales by day (last 7)
      const days = []
      for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0,0,0,0)
        const next = new Date(d); next.setDate(next.getDate() + 1)
        const total = orders.filter(o => new Date(o.createdAt) >= d && new Date(o.createdAt) < next).reduce((s,o) => s + o.total, 0)
        days.push({ day: d.toLocaleDateString('en-US', { weekday: 'short' }), sales: +total.toFixed(2) })
      }
      return handleCORS(NextResponse.json({
        revenue: +revenue.toFixed(2),
        orderCount: orders.length,
        productCount: products,
        customerCount: customers,
        lowStock: lowStock.map(({_id, ...r}) => r),
        recentOrders: recentOrders.map(({_id, ...r}) => r),
        salesByDay: days,
      }))
    }

    return handleCORS(NextResponse.json({ error: `Route ${route} not found` }, { status: 404 }))
  } catch (error) {
    console.error('API Error:', error)
    return handleCORS(NextResponse.json({ error: 'Internal server error', detail: error.message }, { status: 500 }))
  }
}

export const GET = handleRoute
export const POST = handleRoute
export const PUT = handleRoute
export const DELETE = handleRoute
export const PATCH = handleRoute
