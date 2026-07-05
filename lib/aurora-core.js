'use client'

import { useEffect, useMemo, useState, useRef, createContext, useContext } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from 'next-themes'
import { toast } from 'sonner'
import {
  ShoppingBag, Heart, Search, User, Sun, Moon, Menu, Star, ChevronRight, ChevronDown,
  Package, Sparkles, Truck, ShieldCheck, RotateCcw, Award, Plus, Minus, X,
  Trash2, LayoutGrid, List, ArrowRight, Check, Filter, Bell, Wallet, MapPin,
  Users, Boxes, DollarSign, Home, Cpu, Watch, Shirt, Footprints, LogOut, Edit3,
  Eye, Copy, Phone, Mail, Instagram, Twitter, Facebook, Info, HelpCircle,
  Ticket, Gift, Clock, ThumbsUp, MessageCircle, Send, Image as ImageIcon,
  ZoomIn, Play, ChevronLeft, Percent, Tag, TrendingUp, PackageCheck, CircleAlert,
  Settings, LayoutDashboard, ClipboardList, RefreshCw, FileText, Palette,
  ShoppingCart, Verified, Store, PhoneCall,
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
import { Switch } from '@/components/ui/switch'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar, Tooltip as RTooltip, PieChart, Pie, Cell,
} from 'recharts'

const CATEGORY_ICONS = { Shirt, Cpu, Home, Sparkles, Watch, Footprints }

// ===== Settings Context =====
const SettingsCtx = createContext({ brandName: 'Aurora', tagline: 'Curated for the modern life', currency: 'INR', currencySymbol: '₹', supportEmail: 'help@aurora.shop', supportPhone: '+91 98765 43210', social: {}, announcement: 'Free shipping · Use code AURORA10 for 10% off', announcementEnabled: true, freeShippingOver: 5000, taxRate: 0.08, logo: '', announcementBar: true })

function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({ brandName: 'Aurora', tagline: 'Curated for the modern life', currency: 'INR', currencySymbol: '₹', supportEmail: 'help@aurora.shop', supportPhone: '+91 98765 43210', social: {}, announcement: 'Free shipping · Use code AURORA10 for 10% off', announcementEnabled: true, freeShippingOver: 5000, taxRate: 0.08, logo: '' })
  const refresh = async () => { try { const s = await api('/config/site'); if (s && s.brandName) setSettings(prev => ({ ...prev, ...s })) } catch {} }
  useEffect(() => { refresh() }, [])
  useEffect(() => { const t = setInterval(refresh, 15000); return () => clearInterval(t) }, [])
  // Update document title dynamically
  useEffect(() => { if (typeof document !== 'undefined' && settings.brandName) document.title = `${settings.brandName} — ${settings.tagline || 'Premium Store'}` }, [settings.brandName, settings.tagline])
  return <SettingsCtx.Provider value={{ ...settings, refresh, setSettings }}>{children}</SettingsCtx.Provider>
}
function useSettings() { return useContext(SettingsCtx) }
const money = (n, sym) => (sym || '₹') + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })
function useMoney() { const s = useSettings(); return (n) => money(n, s.currencySymbol) }

async function api(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) }
  const token = typeof window !== 'undefined' ? localStorage.getItem('aurora_token') : null
  if (token) headers.Authorization = 'Bearer ' + token
  const res = await fetch('/api' + path, { ...opts, headers })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'API error')
  return data
}

function useStore() {
  const [cart, setCart] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [user, setUser] = useState(null)
  const [recentlyViewed, setRecentlyViewed] = useState([])
  const [recentSearches, setRecentSearches] = useState([])
  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem('aurora_cart') || '[]'))
      setWishlist(JSON.parse(localStorage.getItem('aurora_wishlist') || '[]'))
      setUser(JSON.parse(localStorage.getItem('aurora_user') || 'null'))
      setRecentlyViewed(JSON.parse(localStorage.getItem('aurora_recent') || '[]'))
      setRecentSearches(JSON.parse(localStorage.getItem('aurora_searches') || '[]'))
    } catch {}
  }, [])
  useEffect(() => { localStorage.setItem('aurora_cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { localStorage.setItem('aurora_wishlist', JSON.stringify(wishlist)) }, [wishlist])
  useEffect(() => { localStorage.setItem('aurora_user', JSON.stringify(user)) }, [user])
  useEffect(() => { localStorage.setItem('aurora_recent', JSON.stringify(recentlyViewed)) }, [recentlyViewed])
  useEffect(() => { localStorage.setItem('aurora_searches', JSON.stringify(recentSearches)) }, [recentSearches])

  const addToCart = (p, qty = 1, opts = {}) => {
    setCart(prev => {
      const key = p.id + JSON.stringify(opts)
      const idx = prev.findIndex(i => i.key === key)
      if (idx >= 0) { const c = [...prev]; c[idx] = { ...c[idx], quantity: c[idx].quantity + qty }; return c }
      return [...prev, { key, id: p.id, name: p.name, price: p.price, image: p.images?.[0], slug: p.slug, quantity: qty, options: opts, brand: p.brand, category: p.category }]
    })
    toast.success('Added to cart', { description: p.name })
  }
  const updateQty = (k, q) => setCart(p => p.map(i => i.key === k ? { ...i, quantity: Math.max(1, q) } : i))
  const removeCart = (k) => setCart(p => p.filter(i => i.key !== k))
  const clearCart = () => setCart([])
  const toggleWish = (p) => setWishlist(prev => {
    const has = prev.find(x => x.id === p.id)
    if (has) { toast('Removed from wishlist'); return prev.filter(x => x.id !== p.id) }
    toast.success('Added to wishlist'); return [...prev, { id: p.id, name: p.name, price: p.price, image: p.images?.[0], slug: p.slug, brand: p.brand }]
  })
  const trackView = (p) => setRecentlyViewed(prev => {
    const filtered = prev.filter(x => x.id !== p.id)
    return [{ id: p.id, name: p.name, price: p.price, image: p.images?.[0], slug: p.slug, brand: p.brand }, ...filtered].slice(0, 12)
  })
  const addSearch = (q) => { if (!q?.trim()) return; setRecentSearches(prev => [q, ...prev.filter(s => s !== q)].slice(0, 8)) }
  const logout = async () => {
    try { await api('/auth/logout', { method: 'POST' }) } catch {}
    localStorage.removeItem('aurora_token')
    setUser(null)
  }
  return { cart, wishlist, user, setUser, addToCart, updateQty, removeCart, clearCart, toggleWish, recentlyViewed, trackView, recentSearches, addSearch, setRecentSearches, logout }
}

// ==================== NAVBAR + SEARCH ====================
function InstantSearch({ setRoute, store, onClose }) {
  const [q, setQ] = useState('')
  const [results, setResults] = useState({ products: [], categories: [], brands: [], trending: [] })
  const [loading, setLoading] = useState(false)
  const inputRef = useRef(null)
  useEffect(() => { inputRef.current?.focus() }, [])
  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true)
      try { setResults(await api('/search/suggestions?q=' + encodeURIComponent(q))) } catch {}
      setLoading(false)
    }, 200)
    return () => clearTimeout(t)
  }, [q])
  const submit = () => {
    if (!q.trim()) return
    store.addSearch(q.trim())
    setRoute({ name: 'shop', q: q.trim() })
    onClose()
  }
  const trendingSearches = ['linen shirt', 'watch', 'sneakers', 'headphones', 'silk scarf', 'sunglasses']
  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md" onClick={onClose}>
      <div className="max-w-3xl mx-auto pt-20 px-4" onClick={e => e.stopPropagation()}>
        <div className="bg-card border border-border rounded-3xl shadow-2xl overflow-hidden">
          <div className="flex items-center px-6 py-4 border-b border-border">
            <Search className="w-5 h-5 text-muted-foreground mr-3" />
            <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()}
              placeholder="Search for products, brands, or categories…" className="flex-1 bg-transparent outline-none text-lg" />
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-2"><X className="w-5 h-5" /></button>
          </div>
          <div className="max-h-[60vh] overflow-y-auto p-4">
            {!q.trim() ? (
              <div className="space-y-6">
                {store.recentSearches.length > 0 && (
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <div className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Recent searches</div>
                      <button onClick={() => store.setRecentSearches([])} className="text-xs text-muted-foreground hover:text-foreground">Clear</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {store.recentSearches.map((s, i) => (
                        <button key={i} onClick={() => { setQ(s); store.addSearch(s); setRoute({ name: 'shop', q: s }); onClose() }} className="px-3 py-1.5 bg-secondary rounded-full text-sm hover:bg-accent hover:text-accent-foreground transition">
                          <Clock className="w-3 h-3 inline mr-1" />{s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <div className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-3">Trending searches</div>
                  <div className="flex flex-wrap gap-2">
                    {trendingSearches.map((s, i) => (
                      <button key={i} onClick={() => { setQ(s); store.addSearch(s); setRoute({ name: 'shop', q: s }); onClose() }} className="px-3 py-1.5 bg-accent/10 text-accent rounded-full text-sm hover:bg-accent hover:text-accent-foreground transition">
                        <TrendingUp className="w-3 h-3 inline mr-1" />{s}
                      </button>
                    ))}
                  </div>
                </div>
                {results.trending?.length > 0 && (
                  <div>
                    <div className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-3">Popular right now</div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {results.trending.slice(0, 4).map(p => (
                        <button key={p.id} onClick={() => { setRoute({ name: 'product', slug: p.slug }); onClose() }} className="text-left group">
                          <div className="aspect-square bg-secondary rounded-2xl overflow-hidden mb-2"><img src={p.images?.[0]} className="w-full h-full object-cover group-hover:scale-105 transition" /></div>
                          <div className="text-xs line-clamp-1 font-medium">{p.name}</div>
                          <div className="text-xs text-muted-foreground">{money(p.price)}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : loading ? (
              <div className="text-center text-muted-foreground py-8">Searching…</div>
            ) : (results.products.length + results.categories.length + results.brands.length) === 0 ? (
              <div className="text-center py-12">
                <Search className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="font-medium mb-1">No results for &quot;{q}&quot;</p>
                <p className="text-sm text-muted-foreground mb-4">Try different keywords or browse trending</p>
                <Button variant="outline" size="sm" className="rounded-full" onClick={() => setQ('')}>Show suggestions</Button>
              </div>
            ) : (
              <div className="space-y-5">
                {results.categories?.length > 0 && (
                  <div>
                    <div className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2">Categories</div>
                    <div className="flex flex-wrap gap-2">
                      {results.categories.map(c => (
                        <button key={c.id} onClick={() => { setRoute({ name: 'shop', category: c.slug }); onClose() }} className="px-3 py-1.5 bg-secondary rounded-full text-sm hover:bg-primary hover:text-primary-foreground transition">
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {results.brands?.length > 0 && (
                  <div>
                    <div className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-2">Brands</div>
                    <div className="flex flex-wrap gap-2">
                      {results.brands.map(b => (
                        <button key={b.name} onClick={() => { setRoute({ name: 'shop', brand: b.name }); onClose() }} className="px-3 py-1.5 bg-secondary rounded-full text-sm hover:bg-primary hover:text-primary-foreground transition">
                          {b.name} <span className="text-muted-foreground">({b.count})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {results.products?.length > 0 && (
                  <div>
                    <div className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-3">Products</div>
                    <div className="space-y-2">
                      {results.products.map(p => (
                        <button key={p.id} onClick={() => { setRoute({ name: 'product', slug: p.slug }); onClose() }} className="w-full flex items-center gap-3 p-2 hover:bg-secondary rounded-2xl transition text-left">
                          <div className="w-12 h-12 bg-secondary rounded-xl overflow-hidden flex-shrink-0"><img src={p.images?.[0]} className="w-full h-full object-cover" /></div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium line-clamp-1">{p.name}</div>
                            <div className="text-xs text-muted-foreground">{p.brand} · {p.category}</div>
                          </div>
                          <div className="text-sm font-semibold">{money(p.price)}</div>
                        </button>
                      ))}
                    </div>
                    <button onClick={submit} className="w-full mt-3 py-2 text-sm text-accent font-medium hover:underline">See all results for &quot;{q}&quot; →</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Navbar({ setRoute, store }) {
  const { theme, setTheme } = useTheme()
  const settings = useSettings()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifs, setNotifs] = useState([])
  const [nav, setNav] = useState({ primary: [
    { label: 'Shop', route: 'shop' },
    { label: 'New', route: 'shop', params: { tag: 'new' } },
    { label: 'Trending', route: 'shop', params: { tag: 'trending' } },
    { label: 'Blog', route: 'blog' },
  ]})
  useEffect(() => { const s = () => setScrolled(window.scrollY > 20); window.addEventListener('scroll', s); return () => window.removeEventListener('scroll', s) }, [])
  useEffect(() => { api('/config/nav').then(n => { if (n?.primary) setNav(n) }).catch(() => {}) }, [])
  useEffect(() => {
    if (!store.user) return
    api('/notifications?userId=' + store.user.id).then(setNotifs).catch(() => {})
  }, [store.user])
  const unread = notifs.filter(n => !n.read).length
  const markAllRead = async () => {
    await api('/notifications/read-all', { method: 'POST', body: JSON.stringify({ userId: store.user?.id }) })
    setNotifs(prev => prev.map(n => ({ ...n, read: true })))
  }
  return (
    <header className={`sticky top-0 z-40 transition-all ${scrolled ? 'bg-background/90 backdrop-blur-xl border-b border-border/50' : 'bg-background/70 backdrop-blur-md'}`}>
      {settings.announcementEnabled !== false && settings.announcement && (
        <div className="hidden md:block bg-primary text-primary-foreground text-xs py-2 text-center">
          {settings.announcement}
        </div>
      )}
      <nav className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <button className="lg:hidden" onClick={() => setMobileOpen(true)}><Menu className="w-5 h-5" /></button>
          <button onClick={() => setRoute({ name: 'home' })} className="flex items-center gap-2">
            {settings.logo ? <img src={settings.logo} alt={settings.brandName} className="h-8 object-contain" /> : <span className="font-serif text-2xl font-bold tracking-tight">{settings.brandName || 'Aurora'}<span className="text-accent">.</span></span>}
          </button>
          <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {nav.primary?.map((n, i) => <button key={i} onClick={() => setRoute({ name: n.route, ...(n.params || {}) })} className="hover:text-accent transition-colors">{n.label}</button>)}
          </div>
        </div>
        <button onClick={() => setSearchOpen(true)} className="flex-1 max-w-xl hidden md:flex items-center gap-2 px-4 h-11 bg-secondary rounded-full text-sm text-muted-foreground hover:bg-secondary/70 transition text-left">
          <Search className="w-4 h-4" />
          <span>Search premium products…</span>
          <kbd className="ml-auto text-xs bg-background px-1.5 py-0.5 rounded border border-border">⌘K</kbd>
        </button>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)} className="md:hidden rounded-full"><Search className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="rounded-full">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
          {store.user && (
            <Sheet open={notifOpen} onOpenChange={setNotifOpen}>
              <Button variant="ghost" size="icon" className="rounded-full relative" onClick={() => setNotifOpen(true)}>
                <Bell className="w-4 h-4" />
                {unread > 0 && <span className="absolute top-1 right-1 text-[10px] bg-accent text-accent-foreground rounded-full w-4 h-4 flex items-center justify-center">{unread}</span>}
              </Button>
              <SheetContent>
                <SheetHeader><SheetTitle>Notifications</SheetTitle></SheetHeader>
                {unread > 0 && <button onClick={markAllRead} className="text-xs text-accent mt-2">Mark all read</button>}
                <div className="mt-4 space-y-2">
                  {notifs.length === 0 && <div className="text-sm text-muted-foreground text-center py-8">No notifications yet</div>}
                  {notifs.map(n => (
                    <div key={n.id} className={`p-3 rounded-2xl ${n.read ? 'bg-secondary/50' : 'bg-accent/10'}`}>
                      <div className="font-medium text-sm">{n.title}</div>
                      <div className="text-xs text-muted-foreground mt-1">{n.body}</div>
                      <div className="text-[10px] text-muted-foreground mt-1">{new Date(n.createdAt).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          )}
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
      {searchOpen && <InstantSearch setRoute={setRoute} store={store} onClose={() => setSearchOpen(false)} />}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-80">
          <SheetHeader><SheetTitle className="font-serif text-2xl">Aurora.</SheetTitle></SheetHeader>
          <div className="mt-6 space-y-2">
            {nav.primary?.map((n, i) => <button key={i} onClick={() => { setRoute({ name: n.route, ...(n.params || {}) }); setMobileOpen(false) }} className="block w-full text-left px-3 py-3 rounded-lg hover:bg-secondary">{n.label}</button>)}
            <Separator className="my-2" />
            <button onClick={() => { setRoute({ name: 'account' }); setMobileOpen(false) }} className="block w-full text-left px-3 py-3 rounded-lg hover:bg-secondary">Account</button>
            <button onClick={() => { setRoute({ name: 'help' }); setMobileOpen(false) }} className="block w-full text-left px-3 py-3 rounded-lg hover:bg-secondary">Help</button>
            <button onClick={() => { setRoute({ name: 'admin' }); setMobileOpen(false) }} className="block w-full text-left px-3 py-3 rounded-lg hover:bg-secondary">Admin</button>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  )
}

// ==================== PRODUCT CARD ====================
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

function ProductGrid({ products, onOpen, store }) {
  return <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">{products.map(p => <ProductCard key={p.id} product={p} onOpen={onOpen} store={store} />)}</div>
}

function SectionHeader({ title, subtitle, onSeeAll }) {
  return (
    <div className="flex items-end justify-between mb-10">
      <div>
        <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{subtitle}</div>
        <h2 className="font-serif text-4xl lg:text-5xl font-semibold">{title}</h2>
      </div>
      {onSeeAll && <Button variant="ghost" onClick={onSeeAll} className="hidden md:flex">See all <ArrowRight className="w-4 h-4 ml-2" /></Button>}
    </div>
  )
}

// ==================== HOME (dynamic sections) ====================
function HomeView({ setRoute, store, onOpen }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [banners, setBanners] = useState([])
  const [config, setConfig] = useState({ sections: [] })
  const [brands, setBrands] = useState([])
  useEffect(() => {
    api('/products').then(setProducts).catch(() => {})
    api('/categories').then(setCategories).catch(() => {})
    api('/banners').then(setBanners).catch(() => {})
    api('/config/homepage').then(setConfig).catch(() => {})
    api('/brands').then(setBrands).catch(() => {})
  }, [])
  const sections = (config.sections || []).filter(s => s.enabled).sort((a, b) => a.order - b.order)
  const trending = products.filter(p => p.tag === 'trending').slice(0, 8)
  const newArrivals = products.filter(p => p.tag === 'new').slice(0, 8)
  const topRated = [...products].sort((a, b) => b.rating - a.rating).slice(0, 8)
  const deals = products.filter(p => p.mrp && ((p.mrp - p.price) / p.mrp) > 0.2).slice(0, 8)
  const heroBanner = banners.find(b => b.position === 'hero') || { title: 'Curated for the modern life', subtitle: 'Summer Collection 2025', image: 'https://images.pexels.com/photos/5845610/pexels-photo-5845610.jpeg' }
  const promoBanners = banners.filter(b => b.position === 'promo').slice(0, 2)

  const renderSection = (key) => {
    switch (key) {
      case 'hero':
        return (
          <section className="relative overflow-hidden" key={key}>
            <div className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
                <Badge variant="secondary" className="mb-6 rounded-full px-4 py-1.5"><Sparkles className="w-3 h-3 mr-1.5 text-accent" /> {heroBanner.subtitle}</Badge>
                <h1 className="font-serif text-5xl lg:text-7xl leading-[1.05] font-semibold tracking-tight">Curated<br />for the <span className="italic text-accent">modern</span> life.</h1>
                <p className="mt-6 text-lg text-muted-foreground max-w-md">Discover a thoughtfully edited selection of premium fashion, tech, and home essentials.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button size="lg" className="rounded-full h-12 px-8" onClick={() => setRoute({ name: 'shop' })}>Shop the Edit <ArrowRight className="w-4 h-4 ml-2" /></Button>
                  <Button size="lg" variant="outline" className="rounded-full h-12 px-8" onClick={() => setRoute({ name: 'shop', tag: 'new' })}>New Arrivals</Button>
                </div>
                <div className="mt-10 flex flex-wrap gap-6 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2"><Truck className="w-4 h-4 text-accent" /> Free shipping ₹5000+</div>
                  <div className="flex items-center gap-2"><RotateCcw className="w-4 h-4 text-accent" /> 30-day returns</div>
                  <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-accent" /> Secure checkout</div>
                </div>
              </motion.div>
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }} className="relative">
                <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden bg-secondary"><img src={heroBanner.image} alt="Hero" className="w-full h-full object-cover" /></div>
                <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="absolute -left-4 lg:-left-8 top-10 bg-card border border-border rounded-2xl p-4 shadow-xl w-52">
                  <div className="text-xs text-muted-foreground">Rated by</div>
                  <div className="font-serif text-3xl font-bold">50k+</div>
                  <div className="flex items-center gap-1 text-xs">{[1,2,3,4,5].map(i => <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />)}<span className="ml-1 text-muted-foreground">customers</span></div>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="absolute -right-4 lg:-right-8 bottom-10 bg-card border border-border rounded-2xl p-4 shadow-xl">
                  <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center"><Award className="w-5 h-5 text-accent" /></div><div><div className="font-semibold text-sm">Design Award</div><div className="text-xs text-muted-foreground">Best of 2025</div></div></div>
                </motion.div>
              </motion.div>
            </div>
          </section>
        )
      case 'marquee':
        return (
          <div key={key} className="bg-primary text-primary-foreground py-4 overflow-hidden">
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
        )
      case 'categories':
        return (
          <section key={key} className="max-w-7xl mx-auto px-4 lg:px-8 py-20">
            <SectionHeader title="Shop by category" subtitle="Categories" onSeeAll={() => setRoute({ name: 'shop' })} />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((cat, i) => {
                const Icon = CATEGORY_ICONS[cat.icon] || Package
                return (
                  <motion.button key={cat.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.05 }} onClick={() => setRoute({ name: 'shop', category: cat.slug })} className="group aspect-square bg-secondary rounded-3xl p-6 flex flex-col items-start justify-between hover:bg-accent hover:text-accent-foreground transition-all duration-300">
                    <div className="w-12 h-12 rounded-2xl bg-background/50 flex items-center justify-center group-hover:bg-background/20"><Icon className="w-6 h-6" /></div>
                    <div className="text-left"><div className="font-serif text-xl font-semibold">{cat.name}</div><div className="text-xs opacity-70 mt-1">{cat.description}</div></div>
                  </motion.button>
                )
              })}
            </div>
          </section>
        )
      case 'trending':
        return trending.length > 0 && (
          <section key={key} className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
            <SectionHeader title="Trending Now" subtitle="What everyone is loving" onSeeAll={() => setRoute({ name: 'shop', tag: 'trending' })} />
            <ProductGrid products={trending} onOpen={onOpen} store={store} />
          </section>
        )
      case 'promo':
        return promoBanners.length > 0 && (
          <section key={key} className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
            <div className="grid md:grid-cols-2 gap-6">
              {promoBanners.map((b, i) => (
                <div key={b.id} className={`relative aspect-[16/9] md:aspect-auto md:h-80 rounded-3xl overflow-hidden ${i === 0 ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground'} p-10 flex flex-col justify-end`}>
                  <img src={b.image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
                  <div className="relative z-10">
                    <div className="text-xs uppercase tracking-widest mb-2">{b.subtitle}</div>
                    <h3 className="font-serif text-4xl font-semibold mb-4">{b.title}</h3>
                    <Button variant="secondary" className="rounded-full w-fit" onClick={() => {
                      const [name, qs] = (b.link || 'shop').split('?')
                      const params = Object.fromEntries(new URLSearchParams(qs || '').entries())
                      setRoute({ name, ...params })
                    }}>{b.cta || 'Explore'}</Button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )
      case 'newArrivals':
        return newArrivals.length > 0 && (
          <section key={key} className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
            <SectionHeader title="New Arrivals" subtitle="Fresh drops this week" onSeeAll={() => setRoute({ name: 'shop', tag: 'new' })} />
            <ProductGrid products={newArrivals} onOpen={onOpen} store={store} />
          </section>
        )
      case 'topRated':
        return topRated.length > 0 && (
          <section key={key} className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
            <SectionHeader title="Top Rated" subtitle="Customer favorites" onSeeAll={() => setRoute({ name: 'shop', sort: 'rating' })} />
            <ProductGrid products={topRated} onOpen={onOpen} store={store} />
          </section>
        )
      case 'deals':
        return deals.length > 0 && (
          <section key={key} className="max-w-7xl mx-auto px-4 lg:px-8 py-16 bg-secondary/30">
            <div className="flex items-end justify-between mb-10">
              <div>
                <div className="text-xs uppercase tracking-widest text-accent mb-2 flex items-center gap-2"><Percent className="w-3 h-3" /> Limited time deals</div>
                <h2 className="font-serif text-4xl lg:text-5xl font-semibold">Flash Sale</h2>
              </div>
              <Button variant="ghost" onClick={() => setRoute({ name: 'shop', sort: 'discount' })} className="hidden md:flex">See all <ArrowRight className="w-4 h-4 ml-2" /></Button>
            </div>
            <ProductGrid products={deals} onOpen={onOpen} store={store} />
          </section>
        )
      case 'brands':
        return brands.length > 0 && (
          <section key={key} className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
            <SectionHeader title="Featured Brands" subtitle="Curated houses" />
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {brands.slice(0, 12).map(b => (
                <button key={b.name} onClick={() => setRoute({ name: 'shop', brand: b.name })} className="aspect-[3/2] bg-secondary hover:bg-primary hover:text-primary-foreground rounded-2xl p-4 flex flex-col items-center justify-center transition-all group">
                  <div className="font-serif text-lg font-semibold text-center">{b.name}</div>
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground group-hover:text-primary-foreground/60 mt-1">{b.count} items</div>
                </button>
              ))}
            </div>
          </section>
        )
      case 'testimonials':
        return (
          <section key={key} className="bg-secondary py-20">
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
        )
      case 'newsletter':
        return (
          <section key={key} className="max-w-4xl mx-auto px-4 lg:px-8 py-24 text-center">
            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Join the club</div>
            <h2 className="font-serif text-4xl lg:text-5xl font-semibold mb-4">Get 10% off your first order</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">Be the first to know about new drops, exclusive editions, and thoughtful stories.</p>
            <form onSubmit={(e) => { e.preventDefault(); toast.success('Subscribed! Use code AURORA10 at checkout') }} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
              <Input placeholder="Your email address" type="email" required className="rounded-full h-12 px-6" />
              <Button type="submit" size="lg" className="rounded-full h-12 px-8">Subscribe</Button>
            </form>
          </section>
        )
      default: return null
    }
  }
  return <div>{sections.map(s => renderSection(s.key))}</div>
}

// ==================== SHOP (unchanged mostly) ====================
function ShopView({ setRoute, store, onOpen, initialFilters }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('grid')
  const PRICE_MAX = 100000 // INR — covers laptops/electronics
  const [filters, setFilters] = useState({
    q: initialFilters.q || '', category: initialFilters.category || '',
    brand: initialFilters.brand || '', minPrice: 0, maxPrice: PRICE_MAX, rating: 0,
    sort: initialFilters.sort || 'popular', tag: initialFilters.tag || '', inStock: false,
  })
  const [mobileFilters, setMobileFilters] = useState(false)
  useEffect(() => { api('/categories').then(setCategories).catch(() => {}) }, [])
  useEffect(() => {
    setLoading(true)
    const p = new URLSearchParams()
    Object.entries(filters).forEach(([k, v]) => {
      // Skip defaults so we don't send noise; only send maxPrice if user actually narrowed it
      if (k === 'maxPrice' && v === PRICE_MAX) return
      if (k === 'minPrice' && v === 0) return
      if (v !== '' && v !== 0 && v !== false) p.set(k, v)
    })
    api('/products?' + p.toString()).then(setProducts).finally(() => setLoading(false))
  }, [filters])
  const brands = useMemo(() => [...new Set(products.map(p => p.brand))].sort(), [products])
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
        <Slider value={[filters.minPrice, filters.maxPrice]} min={0} max={PRICE_MAX} step={500} onValueChange={([mn, mx]) => setFilters(f => ({ ...f, minPrice: mn, maxPrice: mx }))} />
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
      <Separator />
      <div>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <Checkbox checked={filters.inStock} onCheckedChange={() => setFilters(f => ({ ...f, inStock: !f.inStock }))} />In stock only
        </label>
      </div>
    </div>
  )
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Shop{filters.q && ` · search: "${filters.q}"`}</div>
        <h1 className="font-serif text-4xl lg:text-5xl font-semibold">{filters.category ? categories.find(c => c.slug === filters.category)?.name || 'Products' : filters.brand ? filters.brand : filters.tag ? filters.tag.charAt(0).toUpperCase() + filters.tag.slice(1) : 'All Products'}</h1>
      </div>
      <div className="grid lg:grid-cols-[240px_1fr] gap-8">
        <aside className="hidden lg:block sticky top-24 self-start max-h-[calc(100vh-8rem)] overflow-y-auto no-scrollbar pr-2"><FiltersPanel /></aside>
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
            <div className="text-center py-20">
              <Search className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
              <p className="font-serif text-2xl mb-2">No products match your filters</p>
              <p className="text-sm text-muted-foreground mb-6">Try adjusting your filters or search different keywords</p>
              <Button variant="outline" className="rounded-full" onClick={() => setFilters(f => ({ ...f, q: '', category: '', brand: '', minPrice: 0, maxPrice: PRICE_MAX, rating: 0, tag: '', inStock: false }))}>Clear filters</Button>
            </div>
          ) : view === 'grid' ? <ProductGrid products={products} onOpen={onOpen} store={store} /> : (
            <div className="space-y-4">
              {products.map(p => (
                <Card key={p.id} className="rounded-3xl overflow-hidden cursor-pointer hover:shadow-lg transition" onClick={() => onOpen(p)}>
                  <div className="flex gap-4">
                    <div className="w-40 h-40 flex-shrink-0 bg-secondary"><img src={p.images[0]} className="w-full h-full object-cover" /></div>
                    <div className="flex-1 p-4 flex flex-col justify-center">
                      <div className="text-xs text-muted-foreground uppercase">{p.brand}</div>
                      <h3 className="font-medium text-lg">{p.name}</h3>
                      <div className="text-sm text-muted-foreground line-clamp-2 mt-1">{p.description}</div>
                      <div className="flex items-center gap-4 mt-3"><span className="font-semibold">{money(p.price)}</span><span className="text-xs text-muted-foreground line-through">{money(p.mrp)}</span><span className="text-xs flex items-center gap-1"><Star className="w-3 h-3 fill-amber-400 text-amber-400" />{p.rating}</span></div>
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
        <SheetContent side="left" className="w-80 overflow-y-auto"><SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader><div className="mt-6"><FiltersPanel /></div></SheetContent>
      </Sheet>
    </div>
  )
}

export { useStore, api, money, useMoney, useSettings, SettingsProvider, Navbar, ProductCard, ProductGrid, SectionHeader, HomeView, ShopView }
