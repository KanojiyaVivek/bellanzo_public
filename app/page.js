'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useTheme } from 'next-themes'
import { toast } from 'sonner'
import {
  ShoppingBag, Heart, Search, User, Sun, Moon, Menu, Star, ChevronRight,
  Package, Sparkles, Truck, ShieldCheck, RotateCcw, Award, Plus, Minus,
  Trash2, LayoutGrid, List, ArrowRight, Check, Filter,
  Users, Boxes, DollarSign, Home, Cpu, Watch, Shirt, Footprints, LogOut, Edit3,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip as RTooltip,
} from 'recharts'

const CATEGORY_ICONS = { Shirt, Cpu, Home, Sparkles, Watch, Footprints }

function useStore() {
  const [cart, setCart] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [user, setUser] = useState(null)
  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem('aurora_cart') || '[]'))
      setWishlist(JSON.parse(localStorage.getItem('aurora_wishlist') || '[]'))
      setUser(JSON.parse(localStorage.getItem('aurora_user') || 'null'))
    } catch {}
  }, [])
  useEffect(() => { localStorage.setItem('aurora_cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { localStorage.setItem('aurora_wishlist', JSON.stringify(wishlist)) }, [wishlist])
  useEffect(() => { localStorage.setItem('aurora_user', JSON.stringify(user)) }, [user])

  const addToCart = (p, qty = 1, opts = {}) => {
    setCart(prev => {
      const key = p.id + JSON.stringify(opts)
      const idx = prev.findIndex(i => i.key === key)
      if (idx >= 0) { const c = [...prev]; c[idx] = { ...c[idx], quantity: c[idx].quantity + qty }; return c }
      return [...prev, { key, id: p.id, name: p.name, price: p.price, image: p.images?.[0], slug: p.slug, quantity: qty, options: opts, brand: p.brand }]
    })
    toast.success('Added to cart', { description: p.name })
  }
  const updateQty = (k, q) => setCart(p => p.map(i => i.key === k ? { ...i, quantity: Math.max(1, q) } : i))
  const removeCart = (k) => setCart(p => p.filter(i => i.key !== k))
  const clearCart = () => setCart([])
  const toggleWish = (p) => setWishlist(prev => {
    const has = prev.find(x => x.id === p.id)
    if (has) { toast('Removed from wishlist'); return prev.filter(x => x.id !== p.id) }
    toast.success('Added to wishlist'); return [...prev, { id: p.id, name: p.name, price: p.price, image: p.images?.[0], slug: p.slug }]
  })
  return { cart, wishlist, user, setUser, addToCart, updateQty, removeCart, clearCart, toggleWish }
}

const money = (n) => '$' + Number(n || 0).toFixed(2)

async function api(path, opts = {}) {
  const res = await fetch('/api' + path, { headers: { 'Content-Type': 'application/json' }, ...opts })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'API error')
  return data
}

function Navbar({ setRoute, store }) {
  const { theme, setTheme } = useTheme()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [q, setQ] = useState('')
  useEffect(() => { const s = () => setScrolled(window.scrollY > 20); window.addEventListener('scroll', s); return () => window.removeEventListener('scroll', s) }, [])
  const nav = [
    { label: 'Shop', params: { name: 'shop' } },
    { label: 'New', params: { name: 'shop', tag: 'new' } },
    { label: 'Bestsellers', params: { name: 'shop', tag: 'bestseller' } },
  ]
  return (
    <header className={`sticky top-0 z-40 transition-all ${scrolled ? 'bg-background/85 backdrop-blur-xl border-b border-border/50' : 'bg-background/60 backdrop-blur-md'}`}>
      <div className="hidden md:block bg-primary text-primary-foreground text-xs py-2 text-center">
        Free shipping on orders over $100 · Use code <b>AURORA10</b> for 10% off
      </div>
      <nav className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <button className="lg:hidden" onClick={() => setMobileOpen(true)}><Menu className="w-5 h-5" /></button>
          <button onClick={() => setRoute({ name: 'home' })} className="font-serif text-2xl font-bold tracking-tight">Aurora<span className="text-accent">.</span></button>
          <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {nav.map((n, i) => <button key={i} onClick={() => setRoute(n.params)} className="hover:text-accent transition-colors">{n.label}</button>)}
          </div>
        </div>
        <div className="flex-1 max-w-xl hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') setRoute({ name: 'shop', q }) }}
              placeholder="Search premium products…" className="pl-11 h-11 rounded-full bg-secondary border-transparent focus-visible:ring-accent" />
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="rounded-full">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setRoute({ name: 'wishlist' })}>
            <div className="relative"><Heart className="w-4 h-4" />{store.wishlist.length > 0 && <span className="absolute -top-1.5 -right-2 text-[10px] bg-accent text-accent-foreground rounded-full w-4 h-4 flex items-center justify-center">{store.wishlist.length}</span>}</div>
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setRoute({ name: store.user ? (store.user.role === 'admin' ? 'admin' : 'account') : 'login' })}>
            <User className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full relative" onClick={() => setRoute({ name: 'cart' })}>
            <ShoppingBag className="w-4 h-4" />
            {store.cart.length > 0 && <span className="absolute top-1 right-1 text-[10px] bg-accent text-accent-foreground rounded-full w-4 h-4 flex items-center justify-center">{store.cart.reduce((s, i) => s + i.quantity, 0)}</span>}
          </Button>
        </div>
      </nav>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-80">
          <SheetHeader><SheetTitle className="font-serif text-2xl">Aurora.</SheetTitle></SheetHeader>
          <div className="mt-6 space-y-2">
            {nav.map((n, i) => <button key={i} onClick={() => { setRoute(n.params); setMobileOpen(false) }} className="block w-full text-left px-3 py-3 rounded-lg hover:bg-secondary">{n.label}</button>)}
            <button onClick={() => { setRoute({ name: 'admin' }); setMobileOpen(false) }} className="block w-full text-left px-3 py-3 rounded-lg hover:bg-secondary">Admin</button>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  )
}

function ProductCard({ product, onOpen, store }) {
  const wished = store.wishlist.find(p => p.id === product.id)
  const discount = product.mrp && product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
      <Card className="group overflow-hidden border-border/40 hover:border-accent/40 hover:shadow-xl transition-all duration-500 rounded-3xl bg-card">
        <div className="relative aspect-square overflow-hidden bg-secondary zoom-hover cursor-pointer" onClick={() => onOpen(product)}>
          <img src={product.images?.[0]} alt={product.name} className="w-full h-full object-cover" />
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            {product.tag === 'new' && <Badge className="bg-emerald-500 hover:bg-emerald-500 text-white rounded-full px-2.5">New</Badge>}
            {product.tag === 'bestseller' && <Badge className="bg-amber-500 hover:bg-amber-500 text-white rounded-full px-2.5">Bestseller</Badge>}
            {product.tag === 'trending' && <Badge className="bg-rose-500 hover:bg-rose-500 text-white rounded-full px-2.5">Trending</Badge>}
            {discount > 0 && <Badge variant="secondary" className="rounded-full">-{discount}%</Badge>}
          </div>
          <button onClick={(e) => { e.stopPropagation(); store.toggleWish(product) }} className="absolute top-3 right-3 w-9 h-9 rounded-full bg-background/90 backdrop-blur flex items-center justify-center hover:bg-background transition">
            <Heart className={`w-4 h-4 ${wished ? 'fill-accent text-accent' : ''}`} />
          </button>
          <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button size="sm" className="w-full rounded-full" onClick={(e) => { e.stopPropagation(); store.addToCart(product) }}>
              <ShoppingBag className="w-4 h-4 mr-2" /> Add to Cart
            </Button>
          </div>
        </div>
        <CardContent className="p-4">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">{product.brand}</div>
          <h3 className="font-medium leading-tight line-clamp-1 mb-2 cursor-pointer hover:text-accent" onClick={() => onOpen(product)}>{product.name}</h3>
          {product.rating > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
              <div className="flex items-center gap-0.5"><Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {product.rating}</div>
              <span>·</span><span>{product.reviews} reviews</span>
            </div>
          )}
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-base">{money(product.price)}</span>
            {product.mrp > product.price && <span className="text-xs text-muted-foreground line-through">{money(product.mrp)}</span>}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

function ProductSection({ title, subtitle, products, onOpen, store, setRoute }) {
  if (!products.length) return null
  return (
    <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
      <div className="flex items-end justify-between mb-10">
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{subtitle}</div>
          <h2 className="font-serif text-4xl lg:text-5xl font-semibold">{title}</h2>
        </div>
        <Button variant="ghost" onClick={() => setRoute({ name: 'shop' })} className="hidden md:flex">See all <ArrowRight className="w-4 h-4 ml-2" /></Button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map(p => <ProductCard key={p.id} product={p} onOpen={onOpen} store={store} />)}
      </div>
    </section>
  )
}

function HomeView({ setRoute, store, onOpen }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  useEffect(() => {
    api('/products').then(setProducts).catch(() => {})
    api('/categories').then(setCategories).catch(() => {})
  }, [])
  const trending = products.filter(p => p.tag === 'trending').slice(0, 8)
  const bestsellers = products.filter(p => p.tag === 'bestseller').slice(0, 8)
  const newArrivals = products.filter(p => p.tag === 'new').slice(0, 8)

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <Badge variant="secondary" className="mb-6 rounded-full px-4 py-1.5">
              <Sparkles className="w-3 h-3 mr-1.5 text-accent" /> Summer Collection 2025
            </Badge>
            <h1 className="font-serif text-5xl lg:text-7xl leading-[1.05] font-semibold tracking-tight">
              Curated<br />for the <span className="italic text-accent">modern</span> life.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-md">
              Discover a thoughtfully edited selection of premium fashion, tech, and home essentials. Made to last, designed to inspire.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" className="rounded-full h-12 px-8" onClick={() => setRoute({ name: 'shop' })}>Shop the Edit <ArrowRight className="w-4 h-4 ml-2" /></Button>
              <Button size="lg" variant="outline" className="rounded-full h-12 px-8" onClick={() => setRoute({ name: 'shop', tag: 'new' })}>New Arrivals</Button>
            </div>
            <div className="mt-10 flex flex-wrap gap-6 text-xs text-muted-foreground">
              <div className="flex items-center gap-2"><Truck className="w-4 h-4 text-accent" /> Free shipping $100+</div>
              <div className="flex items-center gap-2"><RotateCcw className="w-4 h-4 text-accent" /> 30-day returns</div>
              <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-accent" /> Secure checkout</div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }} className="relative">
            <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden bg-secondary">
              <img src="https://images.pexels.com/photos/5845610/pexels-photo-5845610.jpeg" alt="Hero" className="w-full h-full object-cover" />
            </div>
            <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="absolute -left-4 lg:-left-8 top-10 bg-card border border-border rounded-2xl p-4 shadow-xl w-52">
              <div className="text-xs text-muted-foreground">Rated by</div>
              <div className="font-serif text-3xl font-bold">50k+</div>
              <div className="flex items-center gap-1 text-xs">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />)}
                <span className="ml-1 text-muted-foreground">happy customers</span>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="absolute -right-4 lg:-right-8 bottom-10 bg-card border border-border rounded-2xl p-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center"><Award className="w-5 h-5 text-accent" /></div>
                <div><div className="font-semibold text-sm">Design Award</div><div className="text-xs text-muted-foreground">Best of 2025</div></div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="bg-primary text-primary-foreground py-4 overflow-hidden">
        <div className="flex whitespace-nowrap animate-marquee">
          {[...Array(2)].map((_, k) => (
            <div key={k} className="flex items-center gap-12 font-serif text-2xl px-6">
              {['Handcrafted Quality','Sustainable Materials','Fast Global Shipping','Curated Design','30-Day Returns','Free Alterations'].map((s, i) => (
                <span key={i} className="flex items-center gap-12"><span>{s}</span><span className="text-accent">✦</span></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Categories</div>
            <h2 className="font-serif text-4xl lg:text-5xl font-semibold">Shop by category</h2>
          </div>
          <Button variant="ghost" onClick={() => setRoute({ name: 'shop' })} className="hidden md:flex">View all <ArrowRight className="w-4 h-4 ml-2" /></Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat, i) => {
            const Icon = CATEGORY_ICONS[cat.icon] || Package
            return (
              <motion.button key={cat.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.05 }}
                onClick={() => setRoute({ name: 'shop', category: cat.slug })}
                className="group aspect-square bg-secondary rounded-3xl p-6 flex flex-col items-start justify-between hover:bg-accent hover:text-accent-foreground transition-all duration-300">
                <div className="w-12 h-12 rounded-2xl bg-background/50 flex items-center justify-center group-hover:bg-background/20"><Icon className="w-6 h-6" /></div>
                <div className="text-left"><div className="font-serif text-xl font-semibold">{cat.name}</div><div className="text-xs opacity-70 mt-1">{cat.description}</div></div>
              </motion.button>
            )
          })}
        </div>
      </section>

      <ProductSection title="Trending Now" subtitle="What everyone is loving" products={trending} onOpen={onOpen} store={store} setRoute={setRoute} />

      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="relative aspect-[16/9] md:aspect-auto md:h-80 rounded-3xl overflow-hidden bg-primary text-primary-foreground p-10 flex flex-col justify-end">
            <img src="https://images.pexels.com/photos/4227116/pexels-photo-4227116.jpeg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
            <div className="relative z-10">
              <div className="text-xs uppercase tracking-widest mb-2">Winter Edit</div>
              <h3 className="font-serif text-4xl font-semibold mb-4">Timeless outerwear</h3>
              <Button variant="secondary" className="rounded-full w-fit" onClick={() => setRoute({ name: 'shop', category: 'fashion' })}>Explore</Button>
            </div>
          </div>
          <div className="relative aspect-[16/9] md:aspect-auto md:h-80 rounded-3xl overflow-hidden bg-accent text-accent-foreground p-10 flex flex-col justify-end">
            <img src="https://images.pexels.com/photos/7772548/pexels-photo-7772548.jpeg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
            <div className="relative z-10">
              <div className="text-xs uppercase tracking-widest mb-2">Tech Edit</div>
              <h3 className="font-serif text-4xl font-semibold mb-4">Sound engineered.</h3>
              <Button variant="secondary" className="rounded-full w-fit" onClick={() => setRoute({ name: 'shop', category: 'electronics' })}>Explore</Button>
            </div>
          </div>
        </div>
      </section>

      <ProductSection title="Best Sellers" subtitle="Customer favorites" products={bestsellers} onOpen={onOpen} store={store} setRoute={setRoute} />
      <ProductSection title="New Arrivals" subtitle="Fresh drops this week" products={newArrivals} onOpen={onOpen} store={store} setRoute={setRoute} />

      <section className="bg-secondary py-20">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center mb-14">
            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Testimonials</div>
            <h2 className="font-serif text-4xl lg:text-5xl font-semibold">Loved by 50,000+ customers</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: 'Emma R.', text: 'The quality is unmatched. Every piece I ordered exceeded expectations.', role: 'Verified Buyer' },
              { name: 'Marcus L.', text: 'Beautiful packaging, fast shipping, and stunning sound quality.', role: 'Verified Buyer' },
              { name: 'Sofia K.', text: 'Aurora has become my daily wardrobe. Sustainable and elegant.', role: 'Verified Buyer' },
            ].map((t, i) => (
              <Card key={i} className="rounded-3xl border-border/40">
                <CardContent className="p-8">
                  <div className="flex gap-1 mb-4">{[1,2,3,4,5].map(x => <Star key={x} className="w-4 h-4 fill-amber-400 text-amber-400" />)}</div>
                  <p className="text-lg leading-relaxed mb-6">&quot;{t.text}&quot;</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center font-semibold text-accent">{t.name[0]}</div>
                    <div><div className="font-medium text-sm">{t.name}</div><div className="text-xs text-muted-foreground">{t.role}</div></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 lg:px-8 py-24 text-center">
        <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Join the club</div>
        <h2 className="font-serif text-4xl lg:text-5xl font-semibold mb-4">Get 10% off your first order</h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">Be the first to know about new drops, exclusive editions, and thoughtful stories.</p>
        <form onSubmit={(e) => { e.preventDefault(); toast.success('Subscribed!') }} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
          <Input placeholder="Your email address" type="email" required className="rounded-full h-12 px-6" />
          <Button type="submit" size="lg" className="rounded-full h-12 px-8">Subscribe</Button>
        </form>
      </section>
    </div>
  )
}

function ShopView({ setRoute, store, onOpen, initialFilters }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('grid')
  const [filters, setFilters] = useState({
    q: initialFilters.q || '', category: initialFilters.category || '',
    brand: '', minPrice: 0, maxPrice: 1000, rating: 0, sort: 'popular', tag: initialFilters.tag || '',
  })
  const [mobileFilters, setMobileFilters] = useState(false)
  useEffect(() => { api('/categories').then(setCategories).catch(() => {}) }, [])
  useEffect(() => {
    setLoading(true)
    const p = new URLSearchParams()
    Object.entries(filters).forEach(([k, v]) => { if (v !== '' && v !== 0) p.set(k, v) })
    api('/products?' + p.toString()).then(setProducts).finally(() => setLoading(false))
  }, [filters])
  const brands = useMemo(() => [...new Set(products.map(p => p.brand))], [products])

  const FiltersPanel = () => (
    <div className="space-y-8">
      <div>
        <h4 className="font-medium mb-3 text-sm">Category</h4>
        <div className="space-y-2">
          <button onClick={() => setFilters(f => ({ ...f, category: '' }))} className={`text-sm block ${!filters.category ? 'text-accent font-medium' : 'text-muted-foreground'}`}>All</button>
          {categories.map(c => <button key={c.id} onClick={() => setFilters(f => ({ ...f, category: c.slug }))} className={`text-sm block ${filters.category === c.slug ? 'text-accent font-medium' : 'text-muted-foreground'}`}>{c.name}</button>)}
        </div>
      </div>
      <Separator />
      <div>
        <h4 className="font-medium mb-3 text-sm">Price</h4>
        <Slider value={[filters.minPrice, filters.maxPrice]} min={0} max={1000} step={10} onValueChange={([mn, mx]) => setFilters(f => ({ ...f, minPrice: mn, maxPrice: mx }))} />
        <div className="flex justify-between text-xs text-muted-foreground mt-2"><span>{money(filters.minPrice)}</span><span>{money(filters.maxPrice)}</span></div>
      </div>
      <Separator />
      <div>
        <h4 className="font-medium mb-3 text-sm">Brand</h4>
        <div className="space-y-2 max-h-48 overflow-auto no-scrollbar">
          {brands.map(b => (
            <label key={b} className="flex items-center gap-2 text-sm cursor-pointer">
              <Checkbox checked={filters.brand === b} onCheckedChange={() => setFilters(f => ({ ...f, brand: f.brand === b ? '' : b }))} />{b}
            </label>
          ))}
        </div>
      </div>
      <Separator />
      <div>
        <h4 className="font-medium mb-3 text-sm">Rating</h4>
        <div className="space-y-2">
          {[4, 3, 2, 1].map(r => <button key={r} onClick={() => setFilters(f => ({ ...f, rating: r }))} className={`text-sm flex items-center gap-1 ${filters.rating === r ? 'text-accent font-medium' : 'text-muted-foreground'}`}><Star className="w-3 h-3 fill-current" /> {r}+ Stars</button>)}
        </div>
      </div>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Shop</div>
        <h1 className="font-serif text-4xl lg:text-5xl font-semibold">{filters.category ? categories.find(c => c.slug === filters.category)?.name || 'Products' : 'All Products'}</h1>
      </div>
      <div className="grid lg:grid-cols-[240px_1fr] gap-8">
        <aside className="hidden lg:block sticky top-24 self-start"><FiltersPanel /></aside>
        <div>
          <div className="flex items-center justify-between mb-6 gap-2 flex-wrap">
            <div className="text-sm text-muted-foreground">{products.length} products</div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="lg:hidden rounded-full" onClick={() => setMobileFilters(true)}><Filter className="w-4 h-4 mr-1" /> Filters</Button>
              <Select value={filters.sort} onValueChange={(v) => setFilters(f => ({ ...f, sort: v }))}>
                <SelectTrigger className="w-40 rounded-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Popular</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price_asc">Price: Low → High</SelectItem>
                  <SelectItem value="price_desc">Price: High → Low</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                </SelectContent>
              </Select>
              <div className="hidden md:flex border border-border rounded-full">
                <button onClick={() => setView('grid')} className={`p-2 ${view === 'grid' ? 'bg-secondary' : ''} rounded-l-full`}><LayoutGrid className="w-4 h-4" /></button>
                <button onClick={() => setView('list')} className={`p-2 ${view === 'list' ? 'bg-secondary' : ''} rounded-r-full`}><List className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">{[...Array(6)].map((_, i) => <div key={i} className="aspect-square bg-secondary animate-pulse rounded-3xl" />)}</div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">No products match your filters.</div>
          ) : view === 'grid' ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">{products.map(p => <ProductCard key={p.id} product={p} onOpen={onOpen} store={store} />)}</div>
          ) : (
            <div className="space-y-4">
              {products.map(p => (
                <Card key={p.id} className="rounded-3xl overflow-hidden cursor-pointer hover:shadow-lg transition" onClick={() => onOpen(p)}>
                  <div className="flex gap-4">
                    <div className="w-40 h-40 flex-shrink-0 bg-secondary"><img src={p.images[0]} className="w-full h-full object-cover" /></div>
                    <div className="flex-1 p-4 flex flex-col justify-center">
                      <div className="text-xs text-muted-foreground uppercase">{p.brand}</div>
                      <h3 className="font-medium text-lg">{p.name}</h3>
                      <div className="text-sm text-muted-foreground line-clamp-2 mt-1">{p.description}</div>
                      <div className="flex items-center gap-4 mt-3">
                        <span className="font-semibold">{money(p.price)}</span>
                        <span className="text-xs text-muted-foreground line-through">{money(p.mrp)}</span>
                        <span className="text-xs flex items-center gap-1"><Star className="w-3 h-3 fill-amber-400 text-amber-400" />{p.rating}</span>
                      </div>
                    </div>
                    <div className="p-4 flex items-center"><Button size="sm" className="rounded-full" onClick={(e) => { e.stopPropagation(); store.addToCart(p) }}>Add</Button></div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
      <Sheet open={mobileFilters} onOpenChange={setMobileFilters}>
        <SheetContent side="left" className="w-80 overflow-y-auto">
          <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
          <div className="mt-6"><FiltersPanel /></div>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function ProductDetailView({ productId, store, setRoute, onOpen }) {
  const [product, setProduct] = useState(null)
  const [selectedImg, setSelectedImg] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState({})
  const [qty, setQty] = useState(1)
  useEffect(() => {
    setProduct(null); setSelectedImg(0); setQty(1)
    api('/products/' + productId).then(p => {
      setProduct(p)
      const initial = {}
      Object.entries(p.variants || {}).forEach(([k, v]) => { if (v?.length) initial[k] = v[0] })
      setSelectedVariant(initial)
    })
  }, [productId])
  if (!product) return <div className="max-w-7xl mx-auto p-10">Loading…</div>
  const images = product.images.length > 1 ? product.images : [product.images[0], product.images[0], product.images[0]]
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <div className="text-xs text-muted-foreground mb-6 flex items-center gap-2">
        <button onClick={() => setRoute({ name: 'home' })}>Home</button><ChevronRight className="w-3 h-3" />
        <button onClick={() => setRoute({ name: 'shop', category: product.category })} className="capitalize">{product.category}</button>
        <ChevronRight className="w-3 h-3" /><span className="text-foreground">{product.name}</span>
      </div>
      <div className="grid lg:grid-cols-2 gap-10">
        <div className="grid grid-cols-[80px_1fr] gap-4">
          <div className="flex flex-col gap-3">
            {images.map((img, i) => (
              <button key={i} onClick={() => setSelectedImg(i)} className={`aspect-square rounded-xl overflow-hidden border-2 ${selectedImg === i ? 'border-accent' : 'border-transparent'}`}>
                <img src={img} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <div className="aspect-square rounded-3xl bg-secondary overflow-hidden zoom-hover"><img src={images[selectedImg]} className="w-full h-full object-cover" /></div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{product.brand}</div>
          <h1 className="font-serif text-4xl font-semibold mb-3">{product.name}</h1>
          <div className="flex items-center gap-3 mb-6">
            <div className="flex gap-0.5">{[1,2,3,4,5].map(i => <Star key={i} className={`w-4 h-4 ${i <= Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />)}</div>
            <span className="text-sm text-muted-foreground">{product.rating} · {product.reviews} reviews</span>
          </div>
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-4xl font-serif font-semibold">{money(product.price)}</span>
            {product.mrp > product.price && <><span className="text-lg text-muted-foreground line-through">{money(product.mrp)}</span><Badge className="bg-emerald-500">-{Math.round((product.mrp - product.price)/product.mrp*100)}%</Badge></>}
          </div>
          <p className="text-muted-foreground mb-6">{product.description}</p>
          {Object.entries(product.variants || {}).map(([type, opts]) => opts?.length ? (
            <div key={type} className="mb-6">
              <div className="text-sm font-medium mb-2 capitalize">{type}: <span className="text-muted-foreground">{selectedVariant[type]}</span></div>
              <div className="flex flex-wrap gap-2">
                {opts.map(o => <button key={o} onClick={() => setSelectedVariant(v => ({ ...v, [type]: o }))} className={`px-4 py-2 rounded-full border text-sm ${selectedVariant[type] === o ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary'}`}>{o}</button>)}
              </div>
            </div>
          ) : null)}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="p-3"><Minus className="w-4 h-4" /></button>
              <div className="w-10 text-center font-medium">{qty}</div>
              <button onClick={() => setQty(q => q + 1)} className="p-3"><Plus className="w-4 h-4" /></button>
            </div>
            <div className="text-sm text-muted-foreground">{product.stock > 0 ? <span className="text-emerald-600">In stock ({product.stock})</span> : 'Out of stock'}</div>
          </div>
          <div className="flex gap-3 mb-8">
            <Button size="lg" className="flex-1 rounded-full h-12" onClick={() => store.addToCart(product, qty, selectedVariant)}><ShoppingBag className="w-4 h-4 mr-2" /> Add to Cart</Button>
            <Button size="lg" variant="outline" className="rounded-full h-12 w-12" onClick={() => store.toggleWish(product)}><Heart className={`w-4 h-4 ${store.wishlist.find(w => w.id === product.id) ? 'fill-accent text-accent' : ''}`} /></Button>
          </div>
          <div className="grid grid-cols-3 gap-3 text-xs mb-8">
            <div className="p-3 bg-secondary rounded-2xl text-center"><Truck className="w-5 h-5 mx-auto mb-1 text-accent" />Free shipping</div>
            <div className="p-3 bg-secondary rounded-2xl text-center"><RotateCcw className="w-5 h-5 mx-auto mb-1 text-accent" />Easy returns</div>
            <div className="p-3 bg-secondary rounded-2xl text-center"><ShieldCheck className="w-5 h-5 mx-auto mb-1 text-accent" />Secure pay</div>
          </div>
          <Tabs defaultValue="specs">
            <TabsList className="w-full rounded-full">
              <TabsTrigger value="specs" className="flex-1 rounded-full">Specifications</TabsTrigger>
              <TabsTrigger value="reviews" className="flex-1 rounded-full">Reviews</TabsTrigger>
              <TabsTrigger value="shipping" className="flex-1 rounded-full">Shipping</TabsTrigger>
            </TabsList>
            <TabsContent value="specs" className="pt-4">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between border-b border-border/50 py-2"><dt className="text-muted-foreground">SKU</dt><dd>AUR-{product.id.toUpperCase()}</dd></div>
                {Object.entries(product.specs || {}).map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-border/50 py-2"><dt className="text-muted-foreground capitalize">{k.replace('_',' ')}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </TabsContent>
            <TabsContent value="reviews" className="pt-4">
              <div className="space-y-4">
                {[
                  { name: 'Alex M.', rating: 5, text: 'Beautiful build and packaging. Worth every penny.', verified: true },
                  { name: 'Sarah T.', rating: 4, text: 'Exactly as described, fast shipping.', verified: true },
                ].map((r, i) => (
                  <div key={i} className="border-b border-border/50 pb-4">
                    <div className="flex justify-between mb-1">
                      <div className="flex items-center gap-2"><span className="font-medium text-sm">{r.name}</span>{r.verified && <Badge variant="secondary" className="text-xs"><Check className="w-3 h-3 mr-1" />Verified</Badge>}</div>
                      <div className="flex gap-0.5">{[1,2,3,4,5].map(x => <Star key={x} className={`w-3 h-3 ${x <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />)}</div>
                    </div>
                    <p className="text-sm text-muted-foreground">{r.text}</p>
                  </div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="shipping" className="pt-4 text-sm text-muted-foreground space-y-2">
              <p>• Free standard shipping on orders over $100</p>
              <p>• Express (2-3 days) available at checkout</p>
              <p>• 30-day easy returns, no questions asked</p>
              <p>• International shipping to 60+ countries</p>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      {product.related?.length > 0 && (
        <section className="mt-20">
          <h2 className="font-serif text-3xl font-semibold mb-8">You may also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {product.related.map(p => <ProductCard key={p.id} product={p} onOpen={onOpen} store={store} />)}
          </div>
        </section>
      )}
    </div>
  )
}

function CartView({ store, setRoute }) {
  const [coupon, setCoupon] = useState('')
  const [applied, setApplied] = useState(null)
  const subtotal = store.cart.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = subtotal === 0 ? 0 : subtotal > 100 ? 0 : 12
  const tax = +(subtotal * 0.08).toFixed(2)
  const discount = applied?.discount || 0
  const total = +(subtotal + shipping + tax - discount).toFixed(2)
  const applyCoupon = async () => {
    try {
      const r = await api('/coupons/validate', { method: 'POST', body: JSON.stringify({ code: coupon, subtotal }) })
      setApplied(r); toast.success(`${r.code} applied! Save ${money(r.discount)}`)
    } catch (e) { toast.error(e.message) }
  }
  if (store.cart.length === 0) return (
    <div className="max-w-3xl mx-auto text-center py-24 px-4">
      <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-6" />
      <h1 className="font-serif text-4xl font-semibold mb-3">Your cart is empty</h1>
      <p className="text-muted-foreground mb-8">Time to add some beautiful things.</p>
      <Button size="lg" className="rounded-full" onClick={() => setRoute({ name: 'shop' })}>Continue shopping</Button>
    </div>
  )
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <h1 className="font-serif text-4xl lg:text-5xl font-semibold mb-8">Your Cart</h1>
      <div className="grid lg:grid-cols-[1fr_400px] gap-8">
        <div className="space-y-4">
          {store.cart.map(item => (
            <Card key={item.key} className="rounded-3xl overflow-hidden">
              <div className="flex gap-4 p-4">
                <div className="w-24 h-24 bg-secondary rounded-2xl overflow-hidden flex-shrink-0"><img src={item.image} className="w-full h-full object-cover" /></div>
                <div className="flex-1">
                  <div className="text-xs text-muted-foreground uppercase">{item.brand}</div>
                  <div className="font-medium">{item.name}</div>
                  {Object.keys(item.options || {}).length > 0 && <div className="text-xs text-muted-foreground mt-1">{Object.entries(item.options).map(([k,v]) => `${k}: ${v}`).join(' · ')}</div>}
                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center border border-border rounded-full text-sm">
                      <button onClick={() => store.updateQty(item.key, item.quantity - 1)} className="p-1.5"><Minus className="w-3 h-3" /></button>
                      <div className="w-8 text-center">{item.quantity}</div>
                      <button onClick={() => store.updateQty(item.key, item.quantity + 1)} className="p-1.5"><Plus className="w-3 h-3" /></button>
                    </div>
                    <button onClick={() => store.removeCart(item.key)} className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1"><Trash2 className="w-3 h-3" />Remove</button>
                  </div>
                </div>
                <div className="text-right font-semibold">{money(item.price * item.quantity)}</div>
              </div>
            </Card>
          ))}
        </div>
        <div>
          <Card className="rounded-3xl sticky top-24">
            <CardContent className="p-6 space-y-4">
              <h3 className="font-serif text-2xl font-semibold">Order Summary</h3>
              <div className="flex gap-2">
                <Input value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="Coupon code" className="rounded-full" />
                <Button variant="outline" onClick={applyCoupon} className="rounded-full">Apply</Button>
              </div>
              <div className="text-xs text-muted-foreground">Try AURORA10 or WELCOME20</div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{money(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? 'Free' : money(shipping)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Tax (8%)</span><span>{money(tax)}</span></div>
                {discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount ({applied?.code})</span><span>-{money(discount)}</span></div>}
              </div>
              <Separator />
              <div className="flex justify-between font-serif text-xl font-semibold"><span>Total</span><span>{money(total)}</span></div>
              <Button size="lg" className="w-full rounded-full h-12" onClick={() => setRoute({ name: 'checkout', applied })}>Checkout <ArrowRight className="w-4 h-4 ml-2" /></Button>
              <button onClick={() => setRoute({ name: 'shop' })} className="w-full text-sm text-muted-foreground hover:text-foreground">Continue shopping</button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function CheckoutView({ store, setRoute, applied }) {
  const [form, setForm] = useState({
    name: store.user?.name || '', email: store.user?.email || '',
    phone: '', address1: '', address2: '', city: '', state: '', zip: '', country: 'US',
    paymentMethod: 'card', cardNumber: '', cardExpiry: '', cardCvv: '',
  })
  const [placing, setPlacing] = useState(false)
  const subtotal = store.cart.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = subtotal > 100 ? 0 : 12
  const tax = +(subtotal * 0.08).toFixed(2)
  const discount = applied?.discount || 0
  const total = +(subtotal + shipping + tax - discount).toFixed(2)
  const placeOrder = async () => {
    setPlacing(true)
    try {
      const order = await api('/orders', { method: 'POST', body: JSON.stringify({
        items: store.cart, customer: { name: form.name, email: form.email, phone: form.phone },
        address: { line1: form.address1, line2: form.address2, city: form.city, state: form.state, zip: form.zip, country: form.country },
        paymentMethod: form.paymentMethod, discount,
      })})
      store.clearCart()
      setRoute({ name: 'order-success', order })
    } catch (e) { toast.error(e.message) } finally { setPlacing(false) }
  }
  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-10">
      <h1 className="font-serif text-4xl font-semibold mb-8">Checkout</h1>
      <div className="grid lg:grid-cols-[1fr_400px] gap-8">
        <div className="space-y-6">
          <Card className="rounded-3xl">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-2 mb-2"><div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">1</div><h3 className="font-serif text-xl font-semibold">Contact</h3></div>
              <div className="grid md:grid-cols-2 gap-4">
                <div><Label>Full Name</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="rounded-xl mt-1" /></div>
                <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="rounded-xl mt-1" /></div>
                <div><Label>Phone</Label><Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="rounded-xl mt-1" /></div>
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-3xl">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-2 mb-2"><div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">2</div><h3 className="font-serif text-xl font-semibold">Shipping Address</h3></div>
              <div><Label>Address</Label><Input value={form.address1} onChange={e => setForm({...form, address1: e.target.value})} className="rounded-xl mt-1" /></div>
              <div><Label>Apt / Suite</Label><Input value={form.address2} onChange={e => setForm({...form, address2: e.target.value})} className="rounded-xl mt-1" /></div>
              <div className="grid md:grid-cols-3 gap-4">
                <div><Label>City</Label><Input value={form.city} onChange={e => setForm({...form, city: e.target.value})} className="rounded-xl mt-1" /></div>
                <div><Label>State</Label><Input value={form.state} onChange={e => setForm({...form, state: e.target.value})} className="rounded-xl mt-1" /></div>
                <div><Label>ZIP</Label><Input value={form.zip} onChange={e => setForm({...form, zip: e.target.value})} className="rounded-xl mt-1" /></div>
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-3xl">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-2 mb-2"><div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">3</div><h3 className="font-serif text-xl font-semibold">Payment</h3><Badge variant="secondary" className="ml-auto"><ShieldCheck className="w-3 h-3 mr-1" />Secured</Badge></div>
              <Tabs value={form.paymentMethod} onValueChange={v => setForm({...form, paymentMethod: v})}>
                <TabsList className="w-full">
                  <TabsTrigger value="card" className="flex-1">Card</TabsTrigger>
                  <TabsTrigger value="upi" className="flex-1">UPI</TabsTrigger>
                  <TabsTrigger value="cod" className="flex-1">COD</TabsTrigger>
                </TabsList>
                <TabsContent value="card" className="space-y-3 pt-4">
                  <div><Label>Card Number</Label><Input placeholder="4242 4242 4242 4242" value={form.cardNumber} onChange={e => setForm({...form, cardNumber: e.target.value})} className="rounded-xl mt-1" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Expiry</Label><Input placeholder="MM/YY" value={form.cardExpiry} onChange={e => setForm({...form, cardExpiry: e.target.value})} className="rounded-xl mt-1" /></div>
                    <div><Label>CVV</Label><Input placeholder="123" value={form.cardCvv} onChange={e => setForm({...form, cardCvv: e.target.value})} className="rounded-xl mt-1" /></div>
                  </div>
                </TabsContent>
                <TabsContent value="upi" className="pt-4"><div className="text-sm text-muted-foreground">Enter your UPI ID on the next step. This is a demo — no real payment.</div></TabsContent>
                <TabsContent value="cod" className="pt-4"><div className="text-sm text-muted-foreground">Pay with cash when your order arrives.</div></TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
        <div>
          <Card className="rounded-3xl sticky top-24">
            <CardContent className="p-6 space-y-4">
              <h3 className="font-serif text-2xl font-semibold">Summary</h3>
              <div className="space-y-2 max-h-64 overflow-auto no-scrollbar">
                {store.cart.map(i => (
                  <div key={i.key} className="flex gap-3 text-sm">
                    <div className="w-14 h-14 bg-secondary rounded-xl overflow-hidden flex-shrink-0"><img src={i.image} className="w-full h-full object-cover" /></div>
                    <div className="flex-1"><div className="font-medium line-clamp-1">{i.name}</div><div className="text-xs text-muted-foreground">Qty: {i.quantity}</div></div>
                    <div className="font-medium">{money(i.price * i.quantity)}</div>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{money(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? 'Free' : money(shipping)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>{money(tax)}</span></div>
                {discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-{money(discount)}</span></div>}
              </div>
              <Separator />
              <div className="flex justify-between font-serif text-xl font-semibold"><span>Total</span><span>{money(total)}</span></div>
              <Button size="lg" className="w-full rounded-full h-12" disabled={placing || !form.email || !form.address1} onClick={placeOrder}>{placing ? 'Placing…' : `Place Order · ${money(total)}`}</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function OrderSuccessView({ order, setRoute }) {
  return (
    <div className="max-w-2xl mx-auto py-24 px-4 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }} className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-500 flex items-center justify-center">
        <Check className="w-10 h-10 text-white" />
      </motion.div>
      <h1 className="font-serif text-4xl font-semibold mb-3">Order confirmed!</h1>
      <p className="text-muted-foreground mb-6">Thank you for your order. We&apos;ve sent a confirmation to <b>{order?.customer?.email}</b>.</p>
      <Card className="rounded-3xl text-left mb-6">
        <CardContent className="p-6 space-y-3">
          <div className="flex justify-between"><span className="text-muted-foreground">Order</span><span className="font-mono">{order?.orderNumber}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Total</span><span className="font-semibold">{money(order?.total)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Items</span><span>{order?.items?.length}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>3-5 business days</span></div>
        </CardContent>
      </Card>
      <Button size="lg" className="rounded-full" onClick={() => setRoute({ name: 'home' })}>Continue shopping</Button>
    </div>
  )
}

function LoginView({ store, setRoute }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ email: '', password: '', name: '' })
  const [loading, setLoading] = useState(false)
  const submit = async (e) => {
    e.preventDefault(); setLoading(true)
    try {
      const r = await api('/auth/' + mode, { method: 'POST', body: JSON.stringify(form) })
      store.setUser(r.user)
      toast.success('Welcome, ' + r.user.name + '!')
      setRoute({ name: r.user.role === 'admin' ? 'admin' : 'home' })
    } catch (err) { toast.error(err.message) } finally { setLoading(false) }
  }
  return (
    <div className="max-w-md mx-auto py-16 px-4">
      <Card className="rounded-3xl">
        <CardContent className="p-8">
          <h1 className="font-serif text-3xl font-semibold text-center mb-2">{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
          <p className="text-center text-sm text-muted-foreground mb-6">{mode === 'login' ? 'Sign in to continue' : 'Join Aurora today'}</p>
          <form onSubmit={submit} className="space-y-4">
            {mode === 'register' && (<div><Label>Name</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="rounded-xl mt-1" required /></div>)}
            <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="rounded-xl mt-1" required /></div>
            <div><Label>Password</Label><Input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="rounded-xl mt-1" required /></div>
            <Button size="lg" type="submit" className="w-full rounded-full" disabled={loading}>{loading ? '…' : mode === 'login' ? 'Sign in' : 'Create account'}</Button>
          </form>
          <button className="w-full text-sm text-center mt-4 text-muted-foreground hover:text-foreground" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
          <Separator className="my-6" />
          <div className="text-xs text-center text-muted-foreground">Demo admin: <b>admin@aurora.shop</b> / <b>admin123</b></div>
        </CardContent>
      </Card>
    </div>
  )
}

function WishlistView({ store, setRoute, onOpen }) {
  if (store.wishlist.length === 0) return (
    <div className="max-w-3xl mx-auto text-center py-24 px-4">
      <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-6" />
      <h1 className="font-serif text-4xl font-semibold mb-3">Your wishlist is empty</h1>
      <Button size="lg" className="rounded-full mt-4" onClick={() => setRoute({ name: 'shop' })}>Explore products</Button>
    </div>
  )
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <h1 className="font-serif text-4xl font-semibold mb-8">Wishlist</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {store.wishlist.map(p => <ProductCard key={p.id} product={{ ...p, images: [p.image], brand: '', rating: 0, reviews: 0, mrp: p.price }} onOpen={() => onOpen({ id: p.id, slug: p.slug })} store={store} />)}
      </div>
    </div>
  )
}

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  useEffect(() => { api('/admin/stats').then(setStats) }, [])
  if (!stats) return <div>Loading…</div>
  const cards = [
    { label: 'Revenue', value: money(stats.revenue), icon: DollarSign, color: 'bg-emerald-500' },
    { label: 'Orders', value: stats.orderCount, icon: Package, color: 'bg-blue-500' },
    { label: 'Products', value: stats.productCount, icon: Boxes, color: 'bg-amber-500' },
    { label: 'Customers', value: stats.customerCount, icon: Users, color: 'bg-rose-500' },
  ]
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <Card key={i} className="rounded-3xl">
            <CardContent className="p-6">
              <div className={`w-10 h-10 rounded-2xl ${c.color} flex items-center justify-center mb-4`}><c.icon className="w-5 h-5 text-white" /></div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">{c.label}</div>
              <div className="font-serif text-3xl font-semibold mt-1">{c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="rounded-3xl lg:col-span-2">
          <CardContent className="p-6">
            <h3 className="font-serif text-xl font-semibold mb-4">Sales (last 7 days)</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={stats.salesByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <RTooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }} />
                <Line type="monotone" dataKey="sales" stroke="hsl(var(--accent))" strokeWidth={3} dot={{ fill: 'hsl(var(--accent))' }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="rounded-3xl">
          <CardContent className="p-6">
            <h3 className="font-serif text-xl font-semibold mb-4">Low Stock</h3>
            <div className="space-y-3">
              {stats.lowStock.length === 0 && <div className="text-sm text-muted-foreground">All good!</div>}
              {stats.lowStock.map(p => (
                <div key={p.id} className="flex items-center gap-3 text-sm">
                  <div className="w-10 h-10 bg-secondary rounded-xl overflow-hidden flex-shrink-0"><img src={p.images[0]} className="w-full h-full object-cover" /></div>
                  <div className="flex-1 line-clamp-1">{p.name}</div>
                  <Badge variant="destructive">{p.stock}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <Card className="rounded-3xl">
        <CardContent className="p-6">
          <h3 className="font-serif text-xl font-semibold mb-4">Recent Orders</h3>
          <div className="space-y-2 text-sm">
            {stats.recentOrders.length === 0 && <div className="text-muted-foreground">No orders yet.</div>}
            {stats.recentOrders.map(o => (
              <div key={o.id} className="flex items-center gap-3 p-3 bg-secondary/50 rounded-2xl">
                <div className="font-mono text-xs">{o.orderNumber}</div>
                <div className="flex-1">{o.customer?.name} · {o.customer?.email}</div>
                <Badge>{o.status}</Badge>
                <div className="font-semibold">{money(o.total)}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ProductForm({ open, onClose, product, onSaved }) {
  const [form, setForm] = useState({})
  useEffect(() => {
    if (product) setForm(product)
    else setForm({ name: '', brand: '', category: 'fashion', price: 0, mrp: 0, stock: 10, description: '', images: [''], rating: 4.5, reviews: 0, specs: {}, variants: {} })
  }, [product, open])
  const save = async () => {
    try {
      const payload = { ...form, price: +form.price, mrp: +form.mrp, stock: +form.stock, images: form.images?.filter(Boolean) || [] }
      if (product) await api('/products/' + product.id, { method: 'PUT', body: JSON.stringify(payload) })
      else await api('/products', { method: 'POST', body: JSON.stringify(payload) })
      toast.success('Saved'); onSaved(); onClose()
    } catch (e) { toast.error(e.message) }
  }
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{product ? 'Edit Product' : 'New Product'}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Name</Label><Input value={form.name || ''} onChange={e => setForm({...form, name: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Brand</Label><Input value={form.brand || ''} onChange={e => setForm({...form, brand: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Category</Label>
              <Select value={form.category} onValueChange={v => setForm({...form, category: v})}>
                <SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{['fashion','electronics','home','beauty','accessories','footwear'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Stock</Label><Input type="number" value={form.stock || 0} onChange={e => setForm({...form, stock: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Price</Label><Input type="number" value={form.price || 0} onChange={e => setForm({...form, price: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>MRP</Label><Input type="number" value={form.mrp || 0} onChange={e => setForm({...form, mrp: e.target.value})} className="rounded-xl mt-1" /></div>
          </div>
          <div><Label>Description</Label><Textarea value={form.description || ''} onChange={e => setForm({...form, description: e.target.value})} className="rounded-xl mt-1" rows={3} /></div>
          <div><Label>Image URL</Label><Input value={form.images?.[0] || ''} onChange={e => setForm({...form, images: [e.target.value]})} className="rounded-xl mt-1" placeholder="https://…" /></div>
          <div className="flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>Save</Button></div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function AdminProducts() {
  const [products, setProducts] = useState([])
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const load = () => api('/products').then(setProducts)
  useEffect(() => { load() }, [])
  const del = async (id) => {
    if (!confirm('Delete this product?')) return
    await api('/products/' + id, { method: 'DELETE' })
    toast.success('Deleted'); load()
  }
  return (
    <div>
      <div className="flex justify-between mb-4">
        <h3 className="font-serif text-2xl font-semibold">Products ({products.length})</h3>
        <Button className="rounded-full" onClick={() => { setEditing(null); setShowForm(true) }}><Plus className="w-4 h-4 mr-2" />Add</Button>
      </div>
      <Card className="rounded-3xl overflow-hidden">
        <div className="divide-y divide-border">
          {products.map(p => (
            <div key={p.id} className="flex items-center gap-3 p-3 hover:bg-secondary/40">
              <div className="w-14 h-14 bg-secondary rounded-2xl overflow-hidden flex-shrink-0"><img src={p.images[0]} className="w-full h-full object-cover" /></div>
              <div className="flex-1 min-w-0">
                <div className="font-medium line-clamp-1">{p.name}</div>
                <div className="text-xs text-muted-foreground">{p.brand} · {p.category}</div>
              </div>
              <div className="hidden md:block text-sm">{money(p.price)}</div>
              <Badge variant={p.stock < 20 ? 'destructive' : 'secondary'}>{p.stock}</Badge>
              <Button variant="ghost" size="icon" onClick={() => { setEditing(p); setShowForm(true) }}><Edit3 className="w-4 h-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => del(p.id)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          ))}
        </div>
      </Card>
      <ProductForm open={showForm} onClose={() => setShowForm(false)} product={editing} onSaved={load} />
    </div>
  )
}

function AdminOrders() {
  const [orders, setOrders] = useState([])
  useEffect(() => { api('/orders').then(setOrders) }, [])
  const updateStatus = async (id, status) => {
    await api('/orders/' + id, { method: 'PUT', body: JSON.stringify({ status }) })
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o))
    toast.success('Status updated')
  }
  return (
    <div>
      <h3 className="font-serif text-2xl font-semibold mb-4">Orders ({orders.length})</h3>
      <Card className="rounded-3xl overflow-hidden">
        <div className="divide-y divide-border">
          {orders.length === 0 && <div className="p-8 text-center text-muted-foreground text-sm">No orders yet. Place a demo order from the store!</div>}
          {orders.map(o => (
            <div key={o.id} className="p-4 flex flex-wrap items-center gap-3">
              <div className="font-mono text-xs bg-secondary px-2 py-1 rounded-lg">{o.orderNumber}</div>
              <div className="flex-1 min-w-[200px]">
                <div className="font-medium">{o.customer?.name}</div>
                <div className="text-xs text-muted-foreground">{o.customer?.email} · {o.items?.length} items</div>
              </div>
              <div className="font-semibold">{money(o.total)}</div>
              <Select value={o.status} onValueChange={v => updateStatus(o.id, v)}>
                <SelectTrigger className="w-36 rounded-full"><SelectValue /></SelectTrigger>
                <SelectContent>{['confirmed','processing','shipped','delivered','cancelled'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function AdminView({ store, setRoute }) {
  const [tab, setTab] = useState('dashboard')
  if (!store.user || store.user.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto py-16 text-center">
        <ShieldCheck className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="font-serif text-3xl font-semibold mb-3">Admin access required</h1>
        <Button size="lg" className="rounded-full mt-4" onClick={() => setRoute({ name: 'login' })}>Sign in as admin</Button>
        <div className="text-xs text-muted-foreground mt-4">Demo: admin@aurora.shop / admin123</div>
      </div>
    )
  }
  return (
    <div className="min-h-screen bg-secondary/30">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Admin</div>
            <h1 className="font-serif text-4xl font-semibold">Dashboard</h1>
          </div>
          <Button variant="outline" className="rounded-full" onClick={() => { store.setUser(null); setRoute({ name: 'home' }); toast.success('Signed out') }}>
            <LogOut className="w-4 h-4 mr-2" />Sign out
          </Button>
        </div>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-6 flex-wrap h-auto">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="customers">Customers</TabsTrigger>
          </TabsList>
          <TabsContent value="dashboard"><AdminDashboard /></TabsContent>
          <TabsContent value="products"><AdminProducts /></TabsContent>
          <TabsContent value="orders"><AdminOrders /></TabsContent>
          <TabsContent value="customers"><div className="text-muted-foreground text-sm">Customer management coming soon.</div></TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function Footer({ setRoute }) {
  return (
    <footer className="bg-primary text-primary-foreground mt-20">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-16 grid md:grid-cols-4 gap-10">
        <div>
          <div className="font-serif text-3xl font-bold mb-3">Aurora<span className="text-accent">.</span></div>
          <p className="text-sm opacity-70">Thoughtfully curated premium products, delivered with care.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-4 text-sm">Shop</h4>
          <ul className="space-y-2 text-sm opacity-70">
            <li><button onClick={() => setRoute({ name: 'shop' })}>All Products</button></li>
            <li><button onClick={() => setRoute({ name: 'shop', tag: 'new' })}>New Arrivals</button></li>
            <li><button onClick={() => setRoute({ name: 'shop', tag: 'bestseller' })}>Bestsellers</button></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4 text-sm">Company</h4>
          <ul className="space-y-2 text-sm opacity-70"><li>About</li><li>Contact</li><li>Careers</li><li>Journal</li></ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4 text-sm">Support</h4>
          <ul className="space-y-2 text-sm opacity-70"><li>Shipping</li><li>Returns</li><li>FAQ</li><li>Privacy</li></ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs opacity-60">© 2025 Aurora. Crafted with care.</div>
    </footer>
  )
}

function App() {
  const store = useStore()
  const [route, setRoute] = useState({ name: 'home' })
  const openProduct = (product) => setRoute({ name: 'product', slug: product.slug || product.id })
  useEffect(() => { window.scrollTo(0, 0) }, [route.name, route.slug])
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar setRoute={setRoute} store={store} />
      <main>
        {route.name === 'home' && <HomeView setRoute={setRoute} store={store} onOpen={openProduct} />}
        {route.name === 'shop' && <ShopView setRoute={setRoute} store={store} onOpen={openProduct} initialFilters={route} />}
        {route.name === 'product' && <ProductDetailView productId={route.slug} store={store} setRoute={setRoute} onOpen={openProduct} />}
        {route.name === 'cart' && <CartView store={store} setRoute={setRoute} />}
        {route.name === 'wishlist' && <WishlistView store={store} setRoute={setRoute} onOpen={openProduct} />}
        {route.name === 'checkout' && <CheckoutView store={store} setRoute={setRoute} applied={route.applied} />}
        {route.name === 'order-success' && <OrderSuccessView order={route.order} setRoute={setRoute} />}
        {route.name === 'login' && <LoginView store={store} setRoute={setRoute} />}
        {route.name === 'admin' && <AdminView store={store} setRoute={setRoute} />}
        {route.name === 'account' && <div className="max-w-4xl mx-auto py-16 text-center"><h1 className="font-serif text-4xl">Hi, {store.user?.name}</h1><Button className="rounded-full mt-6" onClick={() => { store.setUser(null); setRoute({ name: 'home' }) }}>Sign out</Button></div>}
      </main>
      {route.name !== 'admin' && <Footer setRoute={setRoute} />}
    </div>
  )
}

export default App
