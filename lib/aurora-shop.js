'use client'

import { useEffect, useMemo, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import {
  ShoppingBag, Heart, Star, ChevronRight, ChevronLeft, Plus, Minus, X, Trash2,
  ArrowRight, Check, Truck, ShieldCheck, RotateCcw, Package, Sparkles, Award,
  Bell, Wallet, MapPin, LogOut, Edit3, Eye, Copy, Phone, Mail, Instagram, Twitter,
  Facebook, Info, HelpCircle, Ticket, Gift, Clock, ThumbsUp, MessageCircle, Send,
  ZoomIn, Play, Percent, Tag, TrendingUp, PackageCheck, CircleAlert, Users, Boxes,
  DollarSign, Settings as SettingsIcon, LayoutDashboard, ClipboardList, RefreshCw,
  FileText, Palette, Verified, Store, PhoneCall, Camera, ChevronDown, Search,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip as RTooltip, PieChart, Pie, Cell, BarChart, Bar } from 'recharts'
import { api, money, useMoney, useSettings, ProductCard, ProductGrid, SectionHeader } from '@/lib/aurora-core'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Zap } from 'lucide-react'

// ==================== PRODUCT DETAIL (redesigned) ====================
function ProductDetailView({ productId, store, setRoute, onOpen }) {
  const [product, setProduct] = useState(null)
  const [selectedImg, setSelectedImg] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState({})
  const [qty, setQty] = useState(1)
  const [pincode, setPincode] = useState('')
  const [zoomOpen, setZoomOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [reviewsSort, setReviewsSort] = useState('helpful')
  const [attrSchema, setAttrSchema] = useState({ fields: [] })
  const [selectedFBT, setSelectedFBT] = useState({})

  useEffect(() => {
    setProduct(null); setSelectedImg(0); setQty(1)
    api('/products/' + productId).then(p => {
      setProduct(p)
      store.trackView(p)
      const initial = {}
      Object.entries(p.variants || {}).forEach(([k, v]) => { if (v?.length) initial[k] = v[0] })
      setSelectedVariant(initial)
      // fetch attr schema
      api('/attribute-schemas/category/' + p.category).then(setAttrSchema).catch(() => {})
      // Initialize FBT selection
      const fbt = {}
      p.frequentlyBoughtTogether?.forEach(x => { fbt[x.id] = true })
      setSelectedFBT(fbt)
    })
  }, [productId])

  if (!product) return <div className="max-w-7xl mx-auto p-10">Loading…</div>
  const images = product.images?.length > 0 ? product.images : ['']
  const discount = product.mrp && product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0
  const reviews = product.reviewList || []
  const sortedReviews = (() => {
    const c = [...reviews]
    if (reviewsSort === 'helpful') return c.sort((a, b) => (b.helpful || 0) - (a.helpful || 0))
    if (reviewsSort === 'recent') return c.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    if (reviewsSort === 'high') return c.sort((a, b) => b.rating - a.rating)
    if (reviewsSort === 'low') return c.sort((a, b) => a.rating - b.rating)
    return c
  })()
  const ratingBreakdown = [5,4,3,2,1].map(r => ({ stars: r, count: reviews.filter(x => x.rating === r).length }))

  const addBundleToCart = () => {
    store.addToCart(product, qty, selectedVariant)
    product.frequentlyBoughtTogether?.forEach(p => { if (selectedFBT[p.id]) store.addToCart(p, 1) })
    toast.success('Bundle added to cart')
  }

  const checkPincode = () => {
    if (!/^\d{5,6}$/.test(pincode)) { toast.error('Enter a valid 5-6 digit pincode'); return }
    toast.success(`Delivery available. Estimated in 3-5 business days`)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <div className="text-xs text-muted-foreground mb-6 flex items-center gap-2 flex-wrap">
        <button onClick={() => setRoute({ name: 'home' })}>Home</button><ChevronRight className="w-3 h-3" />
        <button onClick={() => setRoute({ name: 'shop', category: product.category })} className="capitalize">{product.category}</button>
        <ChevronRight className="w-3 h-3" /><span className="text-foreground line-clamp-1">{product.name}</span>
      </div>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_450px] gap-10">
        {/* Gallery */}
        <div>
          <div className="grid grid-cols-[80px_1fr] gap-4">
            <div className="flex flex-col gap-3 max-h-[600px] overflow-y-auto no-scrollbar">
              {images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImg(i)} className={`aspect-square rounded-xl overflow-hidden border-2 flex-shrink-0 ${selectedImg === i ? 'border-accent' : 'border-transparent'}`}>
                  <img src={img} className="w-full h-full object-cover" alt="" />
                </button>
              ))}
              {/* Video placeholder */}
              <button className="aspect-square rounded-xl overflow-hidden border-2 border-transparent bg-secondary flex items-center justify-center relative">
                <Play className="w-5 h-5 text-muted-foreground" />
                <span className="absolute bottom-1 left-1 text-[9px] bg-black/60 text-white px-1 rounded">Video</span>
              </button>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-3xl bg-secondary overflow-hidden cursor-zoom-in group relative" onClick={() => setZoomOpen(true)}>
                <img src={images[selectedImg]} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" alt="" />
                <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-background/80 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition"><ZoomIn className="w-5 h-5" /></button>
                {images.length > 1 && (
                  <>
                    <button onClick={(e) => { e.stopPropagation(); setSelectedImg(i => (i - 1 + images.length) % images.length) }} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition"><ChevronLeft className="w-5 h-5" /></button>
                    <button onClick={(e) => { e.stopPropagation(); setSelectedImg(i => (i + 1) % images.length) }} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition"><ChevronRight className="w-5 h-5" /></button>
                  </>
                )}
              </div>
              {/* Product Highlights bar */}
              <div className="mt-4 grid grid-cols-4 gap-2 text-xs">
                <div className="flex flex-col items-center gap-1 p-3 bg-secondary rounded-2xl text-center"><Truck className="w-4 h-4 text-accent" /><span>Free shipping</span></div>
                <div className="flex flex-col items-center gap-1 p-3 bg-secondary rounded-2xl text-center"><RotateCcw className="w-4 h-4 text-accent" /><span>30-day returns</span></div>
                <div className="flex flex-col items-center gap-1 p-3 bg-secondary rounded-2xl text-center"><ShieldCheck className="w-4 h-4 text-accent" /><span>Secure pay</span></div>
                <div className="flex flex-col items-center gap-1 p-3 bg-secondary rounded-2xl text-center"><Verified className="w-4 h-4 text-accent" /><span>Authentic</span></div>
              </div>
            </div>
          </div>
        </div>

        {/* Info */}
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-2">
            <Store className="w-3 h-3" /> {product.brand}
            {product.tag && <Badge className="bg-accent/20 text-accent capitalize" variant="secondary">{product.tag}</Badge>}
          </div>
          <h1 className="font-serif text-3xl lg:text-4xl font-semibold mb-3">{product.name}</h1>
          {product.rating > 0 && (
            <button className="flex items-center gap-3 mb-6 group">
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500 text-white rounded-md text-sm font-semibold">
                {product.rating.toFixed(1)} <Star className="w-3 h-3 fill-current" />
              </div>
              <span className="text-sm text-muted-foreground group-hover:text-foreground underline underline-offset-2">{product.reviews} ratings</span>
            </button>
          )}
          <div className="flex items-baseline gap-3 mb-2">
            <span className="text-4xl font-serif font-semibold">{money(product.price)}</span>
            {product.mrp > product.price && <><span className="text-lg text-muted-foreground line-through">{money(product.mrp)}</span><span className="text-sm font-semibold text-emerald-600">({discount}% off)</span></>}
          </div>
          <div className="text-xs text-muted-foreground mb-6">inclusive of all taxes</div>
          <p className="text-sm text-muted-foreground mb-6 leading-relaxed">{product.description}</p>

          {/* Variants — dynamic renderer driven by attribute schema */}
          {(() => {
            const variantKeys = Object.keys(product.variants || {}).filter(k => (product.variants[k] || []).length > 0)
            if (variantKeys.length === 0) return null
            const COLOR_MAP = { black:'#111', white:'#f5f5f5', ivory:'#f6f0e2', sand:'#c9b48a', olive:'#7a7841', camel:'#c69c6d', charcoal:'#333', rose:'#e0a8a8', sage:'#a7b39c', silver:'#c0c0c0', gold:'#d4af37', 'rose gold':'#b76e79', 'space gray':'#4a4a4a', slate:'#5a6373', chalk:'#f6f4ef', 'matte black':'#1a1a1a', tan:'#c19a6b', cognac:'#8a4a1e', cream:'#f4ecdc', terracotta:'#c66b3d', navy:'#1a3961', green:'#3f7a4b', tortoise:'#7a4d1e', amber:'#c98a2b', oat:'#e5dcc3', rust:'#b74c2e', ink:'#0a1a2e', wood:'#a0785b', 'gold/green':'linear-gradient(45deg,#d4af37 50%,#3f7a4b 50%)', 'silver/blue':'linear-gradient(45deg,#c0c0c0 50%,#3b6ea5 50%)' }
            return variantKeys.map(type => {
              const opts = product.variants[type] || []
              const field = (attrSchema.fields || []).find(f => f.key === type)
              const kind = field?.type || (type.toLowerCase() === 'color' ? 'color' : 'select')
              const label = field?.label || type
              return (
                <div key={type} className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-medium capitalize">{label}: <span className="text-muted-foreground normal-case">{selectedVariant[type]}</span></div>
                    {(type === 'size' || label.toLowerCase().includes('size')) && (
                      <button className="text-xs text-accent hover:underline">Size chart</button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {opts.map(o => {
                      const sel = selectedVariant[type] === o
                      if (kind === 'color') {
                        const key = String(o).toLowerCase().trim()
                        const style = COLOR_MAP[key] ? (COLOR_MAP[key].startsWith('linear-') ? { background: COLOR_MAP[key] } : { backgroundColor: COLOR_MAP[key] }) : { backgroundColor: '#ddd' }
                        return (
                          <button key={o} onClick={() => setSelectedVariant(v => ({ ...v, [type]: o }))}
                            title={o}
                            className={`relative w-11 h-11 rounded-full border-2 transition-all ${sel ? 'border-accent scale-110 shadow-md' : 'border-border hover:border-primary'}`}
                            style={style}>
                            {sel && <Check className="w-4 h-4 absolute inset-0 m-auto text-white mix-blend-difference" />}
                          </button>
                        )
                      }
                      return (
                        <button key={o} onClick={() => setSelectedVariant(v => ({ ...v, [type]: o }))}
                          className={`min-w-[3rem] px-4 py-2.5 rounded-full border text-sm font-medium transition ${sel ? 'bg-primary text-primary-foreground border-primary shadow-sm' : 'border-border hover:border-primary hover:bg-secondary'}`}>{o}</button>
                      )
                    })}
                  </div>
                </div>
              )
            })
          })()}

          {/* Qty */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="p-3"><Minus className="w-4 h-4" /></button>
              <div className="w-10 text-center font-medium">{qty}</div>
              <button onClick={() => setQty(q => q + 1)} className="p-3"><Plus className="w-4 h-4" /></button>
            </div>
            <div className="text-sm">{product.stock > 10 ? <span className="text-emerald-600 flex items-center gap-1"><Check className="w-3 h-3" />In stock</span> : product.stock > 0 ? <span className="text-amber-600">Only {product.stock} left!</span> : <span className="text-destructive">Out of stock</span>}</div>
          </div>

          {/* CTAs */}
          <div className="flex gap-3 mb-6">
            <Button size="lg" className="flex-1 rounded-full h-12" onClick={() => store.addToCart(product, qty, selectedVariant)}><ShoppingBag className="w-4 h-4 mr-2" /> Add to Cart</Button>
            <Button size="lg" variant="outline" className="rounded-full h-12 w-12" onClick={() => store.toggleWish(product)}>
              <Heart className={`w-4 h-4 ${store.wishlist.find(w => w.id === product.id) ? 'fill-accent text-accent' : ''}`} />
            </Button>
          </div>

          {/* Delivery check */}
          <Card className="rounded-2xl mb-6">
            <CardContent className="p-4">
              <div className="text-sm font-medium mb-2 flex items-center gap-2"><Truck className="w-4 h-4 text-accent" /> Check delivery</div>
              <div className="flex gap-2">
                <Input placeholder="Enter pincode" value={pincode} onChange={e => setPincode(e.target.value)} className="rounded-full h-9" />
                <Button variant="outline" onClick={checkPincode} className="rounded-full h-9">Check</Button>
              </div>
              <div className="text-xs text-muted-foreground mt-2">Free shipping over ₹5000 · Cash on delivery available</div>
            </CardContent>
          </Card>

          {/* Seller info */}
          <Card className="rounded-2xl mb-6">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center"><Store className="w-5 h-5 text-accent" /></div>
              <div className="flex-1">
                <div className="text-sm font-medium">Sold by {product.brand}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-3"><span className="flex items-center gap-1"><Verified className="w-3 h-3 text-accent" />Authentic</span><span>·</span><span>4.8 seller rating</span></div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Frequently Bought Together */}
      {product.frequentlyBoughtTogether?.length > 0 && (
        <section className="mt-16 border-t border-border pt-12">
          <h2 className="font-serif text-3xl font-semibold mb-8">Frequently bought together</h2>
          <Card className="rounded-3xl">
            <CardContent className="p-6">
              <div className="flex flex-wrap items-center gap-4 lg:gap-6">
                <div className="flex flex-wrap gap-4 items-center">
                  <div className="w-28 h-28 bg-secondary rounded-2xl overflow-hidden border-2 border-accent"><img src={product.images?.[0]} className="w-full h-full object-cover" /></div>
                  {product.frequentlyBoughtTogether.map((p, i) => (
                    <div key={p.id} className="flex items-center gap-2">
                      <Plus className="w-4 h-4 text-muted-foreground" />
                      <label className="cursor-pointer">
                        <div className={`w-28 h-28 bg-secondary rounded-2xl overflow-hidden border-2 ${selectedFBT[p.id] ? 'border-accent' : 'border-transparent'}`}>
                          <img src={p.images?.[0]} className="w-full h-full object-cover" />
                        </div>
                        <div className="mt-1 flex items-center gap-1 text-xs">
                          <Checkbox2 checked={selectedFBT[p.id]} onCheckedChange={(v) => setSelectedFBT(s => ({ ...s, [p.id]: v }))} />
                          {money(p.price)}
                        </div>
                      </label>
                    </div>
                  ))}
                </div>
                <div className="flex-1 min-w-[200px]">
                  <div className="text-sm text-muted-foreground mb-1">Total price</div>
                  <div className="font-serif text-3xl font-semibold mb-3">
                    {money(product.price + product.frequentlyBoughtTogether.filter(p => selectedFBT[p.id]).reduce((s, p) => s + p.price, 0))}
                  </div>
                  <Button className="rounded-full" onClick={addBundleToCart}>Add {Object.values(selectedFBT).filter(Boolean).length + 1} items to cart</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      {/* Tabs: Specs, Reviews, Shipping, FAQ */}
      <section className="mt-16 border-t border-border pt-12">
        <Tabs defaultValue="specs">
          <TabsList className="w-full lg:w-auto justify-start overflow-x-auto no-scrollbar rounded-full">
            <TabsTrigger value="specs" className="rounded-full">Product Details</TabsTrigger>
            <TabsTrigger value="reviews" className="rounded-full">Reviews ({product.reviews})</TabsTrigger>
            <TabsTrigger value="shipping" className="rounded-full">Shipping & Returns</TabsTrigger>
            <TabsTrigger value="faq" className="rounded-full">FAQs</TabsTrigger>
          </TabsList>
          <TabsContent value="specs" className="pt-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-serif text-xl font-semibold mb-4">Key Features</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {(product.description || '').split('. ').filter(Boolean).slice(0, 4).map((f, i) => (
                    <li key={i} className="flex gap-2"><Check className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" /><span>{f}.</span></li>
                  ))}
                  <li className="flex gap-2"><Check className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" /><span>Free shipping on orders over ₹5000</span></li>
                  <li className="flex gap-2"><Check className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" /><span>Authentic — sourced directly from brand</span></li>
                </ul>
              </div>
              <div>
                <h3 className="font-serif text-xl font-semibold mb-4">Specifications</h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between border-b border-border/50 py-2"><dt className="text-muted-foreground">SKU</dt><dd>AUR-{product.id.toUpperCase()}</dd></div>
                  <div className="flex justify-between border-b border-border/50 py-2"><dt className="text-muted-foreground">Brand</dt><dd>{product.brand}</dd></div>
                  <div className="flex justify-between border-b border-border/50 py-2"><dt className="text-muted-foreground">Category</dt><dd className="capitalize">{product.category}</dd></div>
                  {(() => {
                    // Prefer schema-ordered labels; fall back to product.specs keys
                    const specs = product.specs || {}
                    const shown = new Set()
                    const rows = []
                    ;(attrSchema.fields || []).filter(f => !f.variant && specs[f.key] != null && specs[f.key] !== '').forEach(f => {
                      shown.add(f.key)
                      rows.push([f.key, f.label, specs[f.key]])
                    })
                    Object.entries(specs).filter(([k]) => !shown.has(k)).forEach(([k, v]) => rows.push([k, k.replace(/_/g, ' '), v]))
                    return rows.map(([k, label, v]) => (
                      <div key={k} className="flex justify-between border-b border-border/50 py-2"><dt className="text-muted-foreground capitalize">{label}</dt><dd>{Array.isArray(v) ? v.join(', ') : String(v)}</dd></div>
                    ))
                  })()}
                </dl>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="reviews" className="pt-8">
            <div className="grid md:grid-cols-[300px_1fr] gap-10">
              <div>
                <div className="text-center p-6 bg-secondary rounded-3xl">
                  <div className="font-serif text-6xl font-semibold">{product.rating.toFixed(1)}</div>
                  <div className="flex justify-center gap-0.5 my-2">{[1,2,3,4,5].map(i => <Star key={i} className={`w-4 h-4 ${i <= Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />)}</div>
                  <div className="text-sm text-muted-foreground">Based on {product.reviews} reviews</div>
                </div>
                <div className="mt-4 space-y-1.5">
                  {ratingBreakdown.map(({ stars, count }) => (
                    <div key={stars} className="flex items-center gap-2 text-sm">
                      <div className="w-6 flex items-center gap-0.5">{stars}<Star className="w-3 h-3 fill-amber-400 text-amber-400" /></div>
                      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div className="h-full bg-amber-400" style={{ width: `${reviews.length ? (count / reviews.length * 100) : 0}%` }} />
                      </div>
                      <div className="w-8 text-right text-muted-foreground">{count}</div>
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="w-full rounded-full mt-6" onClick={() => setReviewOpen(true)}>
                  <MessageCircle className="w-4 h-4 mr-2" />Write a review
                </Button>
              </div>
              <div>
                <div className="flex justify-between items-center mb-4">
                  <div className="text-sm font-medium">{reviews.length} reviews</div>
                  <Select value={reviewsSort} onValueChange={setReviewsSort}>
                    <SelectTrigger className="w-40 rounded-full h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="helpful">Most helpful</SelectItem>
                      <SelectItem value="recent">Most recent</SelectItem>
                      <SelectItem value="high">Highest rated</SelectItem>
                      <SelectItem value="low">Lowest rated</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-6">
                  {sortedReviews.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      No reviews yet. Be the first to review this product!
                    </div>
                  )}
                  {sortedReviews.map(r => <ReviewItem key={r.id} review={r} />)}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="shipping" className="pt-8 max-w-3xl">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-serif text-xl font-semibold mb-3 flex items-center gap-2"><Truck className="w-5 h-5 text-accent" />Shipping</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Free standard shipping on orders over ₹5000</li>
                  <li>• Express (2-3 days): $15</li>
                  <li>• International: 5-14 business days</li>
                  <li>• All orders trackable with real-time updates</li>
                </ul>
              </div>
              <div>
                <h3 className="font-serif text-xl font-semibold mb-3 flex items-center gap-2"><RotateCcw className="w-5 h-5 text-accent" />Returns</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• 30-day no-questions-asked returns</li>
                  <li>• Free return shipping labels</li>
                  <li>• Refunds within 5 business days</li>
                  <li>• Exclusions: personal care, custom items</li>
                </ul>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="faq" className="pt-8 max-w-3xl">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="1"><AccordionTrigger>Is this product authentic?</AccordionTrigger><AccordionContent>Yes, we source directly from {product.brand} or authorized distributors. Every product includes a certificate of authenticity.</AccordionContent></AccordionItem>
              <AccordionItem value="2"><AccordionTrigger>What is the warranty?</AccordionTrigger><AccordionContent>{product.specs?.warranty || '1 year manufacturer warranty covering defects in materials and workmanship.'}</AccordionContent></AccordionItem>
              <AccordionItem value="3"><AccordionTrigger>Can I exchange for a different size/color?</AccordionTrigger><AccordionContent>Yes, within 30 days as long as the item is unworn with tags attached.</AccordionContent></AccordionItem>
              <AccordionItem value="4"><AccordionTrigger>Do you ship internationally?</AccordionTrigger><AccordionContent>Yes, we ship to 60+ countries. Duties may apply.</AccordionContent></AccordionItem>
            </Accordion>
          </TabsContent>
        </Tabs>
      </section>

      {/* Similar products */}
      {product.related?.length > 0 && (
        <section className="mt-16 border-t border-border pt-12">
          <h2 className="font-serif text-3xl font-semibold mb-8">Similar products</h2>
          <ProductGrid products={product.related.slice(0, 4)} onOpen={onOpen} store={store} />
        </section>
      )}

      {/* Recently viewed */}
      {store.recentlyViewed?.length > 1 && (
        <section className="mt-16 border-t border-border pt-12">
          <h2 className="font-serif text-3xl font-semibold mb-8">Recently viewed</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {store.recentlyViewed.filter(p => p.id !== product.id).slice(0, 6).map(p => (
              <button key={p.id} onClick={() => setRoute({ name: 'product', slug: p.slug })} className="text-left group">
                <div className="aspect-square bg-secondary rounded-2xl overflow-hidden mb-2"><img src={p.image} className="w-full h-full object-cover group-hover:scale-105 transition" /></div>
                <div className="text-xs line-clamp-1 font-medium">{p.name}</div>
                <div className="text-xs text-muted-foreground">{money(p.price)}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Zoom modal */}
      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-5xl p-0 bg-transparent border-none">
          <div className="relative bg-black rounded-3xl overflow-hidden">
            <img src={images[selectedImg]} className="w-full h-auto max-h-[85vh] object-contain" alt="" />
            <button onClick={() => setZoomOpen(false)} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-white"><X className="w-5 h-5" /></button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {images.map((_, i) => <button key={i} onClick={() => setSelectedImg(i)} className={`w-2 h-2 rounded-full ${selectedImg === i ? 'bg-white' : 'bg-white/40'}`} />)}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Review dialog */}
      <ReviewDialog open={reviewOpen} onClose={() => setReviewOpen(false)} product={product} user={store.user} onSubmitted={() => api('/products/' + productId).then(setProduct)} />
    </div>
  )
}

function Checkbox2({ checked, onCheckedChange }) {
  return (
    <button onClick={(e) => { e.preventDefault(); onCheckedChange(!checked) }}
      className={`w-4 h-4 rounded border flex items-center justify-center ${checked ? 'bg-accent border-accent' : 'border-border'}`}>
      {checked && <Check className="w-3 h-3 text-accent-foreground" />}
    </button>
  )
}

function ReviewItem({ review }) {
  const [helpful, setHelpful] = useState(review.helpful || 0)
  const [voted, setVoted] = useState(false)
  const vote = async () => {
    if (voted) return
    await api('/reviews/' + review.id + '/helpful', { method: 'POST' })
    setHelpful(h => h + 1); setVoted(true)
  }
  return (
    <div className="border-b border-border/50 pb-6">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center font-semibold text-accent">{review.userName?.[0] || 'A'}</div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">{review.userName || 'Anonymous'}</span>
            {review.verified && <Badge variant="secondary" className="text-[10px]"><Verified className="w-2.5 h-2.5 mr-1" />Verified purchase</Badge>}
          </div>
          <div className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</div>
        </div>
        <div className="ml-auto flex items-center gap-1 px-2 py-1 bg-emerald-500 text-white rounded-md text-xs font-semibold">
          {review.rating} <Star className="w-3 h-3 fill-current" />
        </div>
      </div>
      {review.title && <h4 className="font-medium mb-1">{review.title}</h4>}
      <p className="text-sm text-muted-foreground mb-3">{review.text}</p>
      <button onClick={vote} className={`text-xs flex items-center gap-1.5 ${voted ? 'text-accent' : 'text-muted-foreground hover:text-foreground'}`}>
        <ThumbsUp className={`w-3 h-3 ${voted ? 'fill-current' : ''}`} /> Helpful ({helpful})
      </button>
    </div>
  )
}

function ReviewDialog({ open, onClose, product, user, onSubmitted }) {
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const submit = async () => {
    if (!text.trim()) { toast.error('Write your review'); return }
    try {
      await api('/reviews', { method: 'POST', body: JSON.stringify({
        productId: product.id, rating, title, text, userName: user?.name || 'Anonymous', verified: !!user,
      })})
      toast.success('Review submitted!'); onSubmitted(); onClose(); setText(''); setTitle(''); setRating(5)
    } catch (e) { toast.error(e.message) }
  }
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Write a review · {product?.name}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="mb-2 block">Rating</Label>
            <div className="flex gap-1">
              {[1,2,3,4,5].map(i => (
                <button key={i} onClick={() => setRating(i)}>
                  <Star className={`w-8 h-8 ${i <= rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
                </button>
              ))}
            </div>
          </div>
          <div><Label>Title</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Great product!" className="rounded-xl mt-1" /></div>
          <div><Label>Your review</Label><Textarea value={text} onChange={e => setText(e.target.value)} rows={4} placeholder="Share your experience…" className="rounded-xl mt-1" /></div>
          <Button onClick={submit} className="w-full rounded-full">Submit review</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ==================== CART ====================
function CartView({ store, setRoute }) {
  const settings = useSettings()
  const m = useMoney()
  const [coupon, setCoupon] = useState('')
  const [applied, setApplied] = useState(null)
  const subtotal = store.cart.reduce((s, i) => s + i.price * i.quantity, 0)
  const freeShipOver = settings.freeShippingOver || 5000
  const taxRate = settings.taxRate || 0.18
  const shippingEstimate = subtotal === 0 ? 0 : subtotal >= freeShipOver ? 0 : 99
  const tax = +(subtotal * taxRate).toFixed(2)
  const discount = applied?.discount || 0
  const total = +(subtotal + shippingEstimate + tax - discount).toFixed(2)
  const applyCoupon = async (code) => {
    try {
      const r = await api('/coupons/validate', { method: 'POST', body: JSON.stringify({ code: code || coupon, subtotal }) })
      setApplied(r); toast.success(`${r.code} applied! Save ${m(r.discount)}`)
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
      <h1 className="font-serif text-4xl lg:text-5xl font-semibold mb-8">Your Cart ({store.cart.reduce((s,i) => s + i.quantity, 0)} items)</h1>
      <div className="grid lg:grid-cols-[1fr_400px] gap-8">
        <div className="space-y-4">
          {store.cart.map(item => (
            <Card key={item.key} className="rounded-3xl overflow-hidden">
              <div className="flex gap-4 p-4">
                <button className="w-24 h-24 bg-secondary rounded-2xl overflow-hidden flex-shrink-0" onClick={() => setRoute({ name: 'product', slug: item.slug })}><img src={item.image} className="w-full h-full object-cover" /></button>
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
                    <button onClick={() => store.toggleWish({ id: item.id, name: item.name, price: item.price, slug: item.slug, images: [item.image], brand: item.brand })} className="text-xs text-muted-foreground hover:text-accent flex items-center gap-1"><Heart className="w-3 h-3" />Save for later</button>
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
                <Button variant="outline" onClick={() => applyCoupon()} className="rounded-full">Apply</Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['AURORA10','WELCOME20','FLAT50'].map(c => (
                  <button key={c} onClick={() => { setCoupon(c); applyCoupon(c) }} className="px-2 py-0.5 bg-accent/10 text-accent rounded-full text-[10px] hover:bg-accent hover:text-accent-foreground">{c}</button>
                ))}
              </div>
              {applied && <div className="text-xs text-emerald-600 flex items-center gap-1"><Check className="w-3 h-3" />Coupon {applied.code} applied</div>}
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{m(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping <span className="text-xs text-muted-foreground/70">(estimated)</span></span><span>{shippingEstimate === 0 ? 'Free' : m(shippingEstimate)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Tax (GST {Math.round(taxRate * 100)}%)</span><span>{m(tax)}</span></div>
                {discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount ({applied?.code})</span><span>-{m(discount)}</span></div>}
              </div>
              <Separator />
              <div className="flex justify-between font-serif text-xl font-semibold"><span>Total</span><span>{m(total)}</span></div>
              {subtotal > 0 && subtotal < freeShipOver && (
                <div className="text-xs text-muted-foreground bg-secondary/50 rounded-xl px-3 py-2">Add <b>{m(freeShipOver - subtotal)}</b> more for FREE shipping 🚚</div>
              )}
              <Button size="lg" className="w-full rounded-full h-12" onClick={() => setRoute({ name: 'checkout', applied })}>Checkout <ArrowRight className="w-4 h-4 ml-2" /></Button>
              <button onClick={() => setRoute({ name: 'shop' })} className="w-full text-sm text-muted-foreground hover:text-foreground">Continue shopping</button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

// ==================== CHECKOUT (multi-step wizard) ====================
// Luhn algorithm for card number validation
function luhnValid(num) {
  const s = String(num || '').replace(/\s/g, '')
  if (!/^\d{13,19}$/.test(s)) return false
  let sum = 0, alt = false
  for (let i = s.length - 1; i >= 0; i--) {
    let n = parseInt(s[i], 10)
    if (alt) { n *= 2; if (n > 9) n -= 9 }
    sum += n; alt = !alt
  }
  return sum % 10 === 0
}
function detectCardBrand(num) {
  const s = String(num || '').replace(/\s/g, '')
  if (/^4/.test(s)) return 'Visa'
  if (/^5[1-5]/.test(s) || /^2[2-7]/.test(s)) return 'Mastercard'
  if (/^3[47]/.test(s)) return 'Amex'
  if (/^6/.test(s)) return 'RuPay/Discover'
  return ''
}
const formatCardNumber = (v) => (v || '').replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ').trim()
const formatExpiry = (v) => { const s = (v || '').replace(/\D/g, '').slice(0, 4); return s.length > 2 ? s.slice(0, 2) + '/' + s.slice(2) : s }
const isIndianPhone = (p) => /^[6-9]\d{9}$/.test(String(p || '').replace(/\D/g, ''))
const isIndianPin = (p) => /^[1-9]\d{5}$/.test(String(p || '').trim())
const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e || ''))
const isUPI = (v) => /^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(String(v || ''))

const STEPS = ['Address', 'Shipping', 'Payment', 'Review']

function CheckoutView({ store, setRoute, applied }) {
  const m = useMoney()
  const settings = useSettings()
  const [step, setStep] = useState(0)
  const [addresses, setAddresses] = useState([])
  const [selectedAddrId, setSelectedAddrId] = useState(null)
  const [form, setForm] = useState({
    name: store.user?.name || '', email: store.user?.email || '',
    phone: '', address1: '', address2: '', city: '', state: '', zip: '', country: 'India',
    paymentMethod: 'card', cardNumber: '', cardExpiry: '', cardCvv: '', cardName: '',
    upiId: '', shippingMethod: 'standard', couponCode: applied?.code || '',
  })
  const [placing, setPlacing] = useState(false)
  const [saveAddr, setSaveAddr] = useState(true)
  const [shipQuote, setShipQuote] = useState(null)
  const [shipLoading, setShipLoading] = useState(false)
  const [shipError, setShipError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [processingPayment, setProcessingPayment] = useState(false)

  const subtotal = store.cart.reduce((s, i) => s + i.price * i.quantity, 0)
  const taxRate = settings.taxRate || 0.18
  const tax = +(subtotal * taxRate).toFixed(2)
  const discount = applied?.discount || 0
  const currentShipCost = (() => {
    if (!shipQuote) return 99
    const opt = shipQuote.options?.find(o => o.id === form.shippingMethod)
    return opt?.cost ?? 99
  })()
  const codFee = form.paymentMethod === 'cod' ? 49 : 0
  const total = +(subtotal + currentShipCost + codFee + tax - discount).toFixed(2)

  useEffect(() => {
    if (store.user) api('/users/' + store.user.id + '/addresses').then(a => {
      setAddresses(a)
      if (a.length > 0) {
        const def = a.find(x => x.isDefault) || a[0]
        setSelectedAddrId(def.id)
        setForm(f => ({ ...f, name: def.name || f.name, phone: def.phone, address1: def.line1, address2: def.line2 || '', city: def.city, state: def.state, zip: def.zip, country: def.country || 'India' }))
      }
    }).catch(() => {})
  }, [store.user])

  const applyAddr = (a) => { setSelectedAddrId(a.id); setForm(f => ({ ...f, name: a.name || f.name, phone: a.phone, address1: a.line1, address2: a.line2 || '', city: a.city, state: a.state, zip: a.zip, country: a.country || 'India' })) }

  // Validate address step
  const validateAddress = () => {
    const e = {}
    if (!form.name?.trim() || form.name.trim().length < 2) e.name = 'Enter your full name'
    if (!isValidEmail(form.email)) e.email = 'Enter a valid email'
    if (!isIndianPhone(form.phone)) e.phone = 'Enter a valid 10-digit Indian mobile'
    if (!form.address1?.trim() || form.address1.trim().length < 5) e.address1 = 'Enter your street address'
    if (!form.city?.trim()) e.city = 'City is required'
    if (!form.state?.trim()) e.state = 'State is required'
    if (!isIndianPin(form.zip)) e.zip = 'Enter a valid 6-digit PIN'
    setFieldErrors(e)
    return Object.keys(e).length === 0
  }

  // Fetch shipping estimates when entering shipping step
  const fetchShipping = async () => {
    setShipLoading(true); setShipError('')
    try {
      const q = await api('/shipping/estimate', { method: 'POST', body: JSON.stringify({ pincode: form.zip, subtotal, country: form.country }) })
      setShipQuote(q)
      // auto-select first non-disabled option
      const firstOk = q.options?.find(o => !o.disabled) || q.options?.[0]
      if (firstOk) setForm(f => ({ ...f, shippingMethod: firstOk.id }))
    } catch (err) { setShipError(err.message); setShipQuote(null) }
    finally { setShipLoading(false) }
  }

  const validatePayment = () => {
    const e = {}
    if (form.paymentMethod === 'card') {
      const clean = form.cardNumber.replace(/\s/g, '')
      if (!luhnValid(clean)) e.cardNumber = 'Invalid card number'
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.cardExpiry)) e.cardExpiry = 'Use MM/YY format'
      else {
        const [mm, yy] = form.cardExpiry.split('/').map(Number)
        const now = new Date(); const cy = now.getFullYear() % 100; const cm = now.getMonth() + 1
        if (yy < cy || (yy === cy && mm < cm)) e.cardExpiry = 'Card has expired'
      }
      if (!/^\d{3,4}$/.test(form.cardCvv)) e.cardCvv = 'CVV must be 3 or 4 digits'
      if (!form.cardName?.trim()) e.cardName = 'Name on card required'
    }
    if (form.paymentMethod === 'upi' && !isUPI(form.upiId)) e.upiId = 'Enter a valid UPI ID (e.g. yourname@ybl)'
    if (form.paymentMethod === 'cod' && shipQuote && !shipQuote.codAvailable) e.paymentMethod = 'COD unavailable for this PIN / order value'
    setFieldErrors(e)
    return Object.keys(e).length === 0
  }

  const nextStep = async () => {
    setFieldErrors({})
    if (step === 0) { if (!validateAddress()) return; setStep(1); await fetchShipping() }
    else if (step === 1) { if (!form.shippingMethod) return; setStep(2) }
    else if (step === 2) { if (!validatePayment()) return; setStep(3) }
  }
  const prevStep = () => { setFieldErrors({}); setStep(Math.max(0, step - 1)) }

  const placeOrder = async () => {
    setPlacing(true); setProcessingPayment(true)
    try {
      // Save address if new
      if (store.user && saveAddr && !selectedAddrId) {
        await api('/users/' + store.user.id + '/addresses', { method: 'POST', body: JSON.stringify({ name: form.name, phone: form.phone, line1: form.address1, line2: form.address2, city: form.city, state: form.state, zip: form.zip, country: form.country, isDefault: addresses.length === 0 }) })
      }
      // Simulate payment processing
      if (form.paymentMethod !== 'cod') {
        await new Promise(r => setTimeout(r, 1400)) // MOCKED payment gateway
      }
      const order = await api('/orders', { method: 'POST', body: JSON.stringify({
        items: store.cart,
        customer: { name: form.name, email: form.email, phone: form.phone },
        address: { line1: form.address1, line2: form.address2, city: form.city, state: form.state, zip: form.zip, country: form.country, phone: form.phone },
        paymentMethod: form.paymentMethod,
        shippingMethod: form.shippingMethod,
        discount, couponCode: applied?.code, userId: store.user?.id,
        paymentDetails: form.paymentMethod === 'card'
          ? { last4: form.cardNumber.replace(/\s/g, '').slice(-4), brand: detectCardBrand(form.cardNumber) }
          : form.paymentMethod === 'upi' ? { upiId: form.upiId } : {},
      })})
      store.clearCart()
      setRoute({ name: 'order-success', order })
    } catch (e) { toast.error(e.message || 'Could not place order') }
    finally { setPlacing(false); setProcessingPayment(false) }
  }

  const stepIndicator = (
    <div className="mb-8">
      <div className="flex items-center justify-between max-w-2xl">
        {STEPS.map((label, i) => (
          <div key={label} className="flex-1 flex items-center">
            <div className="flex flex-col items-center flex-shrink-0">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition ${i < step ? 'bg-emerald-500 border-emerald-500 text-white' : i === step ? 'bg-primary border-primary text-primary-foreground' : 'bg-background border-border text-muted-foreground'}`}>
                {i < step ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <div className={`text-xs mt-1.5 font-medium whitespace-nowrap ${i <= step ? 'text-foreground' : 'text-muted-foreground'}`}>{label}</div>
            </div>
            {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-2 ${i < step ? 'bg-emerald-500' : 'bg-border'}`} />}
          </div>
        ))}
      </div>
    </div>
  )

  const fieldError = (name) => fieldErrors[name] ? <div className="text-xs text-destructive mt-1">{fieldErrors[name]}</div> : null

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-3xl lg:text-4xl font-semibold">Checkout</h1>
        <button onClick={() => setRoute({ name: 'cart' })} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"><ChevronLeft className="w-4 h-4" />Back to cart</button>
      </div>
      {stepIndicator}
      <div className="grid lg:grid-cols-[1fr_400px] gap-8">
        <div className="space-y-6">
          {step === 0 && (
            <>
              {addresses.length > 0 && (
                <Card className="rounded-3xl">
                  <CardContent className="p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium">Saved addresses</div>
                      <button onClick={() => { setSelectedAddrId(null); setForm(f => ({ ...f, name: store.user?.name || '', phone: '', address1: '', address2: '', city: '', state: '', zip: '' })) }} className="text-xs text-accent hover:underline">+ Add new</button>
                    </div>
                    <div className="grid md:grid-cols-2 gap-2">
                      {addresses.map(a => (
                        <button key={a.id} onClick={() => applyAddr(a)} className={`text-left p-3 rounded-2xl border-2 transition ${selectedAddrId === a.id ? 'border-accent bg-accent/5' : 'border-border hover:border-primary'}`}>
                          <div className="text-sm font-medium">{a.name} {a.isDefault && <Badge variant="secondary" className="text-[10px] ml-1">Default</Badge>}</div>
                          <div className="text-xs text-muted-foreground mt-0.5">{a.line1}, {a.city}, {a.state} {a.zip}</div>
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
              <Card className="rounded-3xl">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-2 mb-2"><MapPin className="w-5 h-5 text-accent" /><h3 className="font-serif text-xl font-semibold">Contact & Delivery Address</h3></div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div><Label>Full Name *</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="rounded-xl mt-1" placeholder="Rahul Sharma" />{fieldError("name")}</div>
                    <div><Label>Email *</Label><Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="rounded-xl mt-1" placeholder="you@example.com" />{fieldError("email")}</div>
                    <div><Label>Mobile *</Label><Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10)})} className="rounded-xl mt-1" placeholder="98765 43210" inputMode="numeric" />{fieldError("phone")}</div>
                    <div><Label>PIN Code *</Label><Input value={form.zip} onChange={e => setForm({...form, zip: e.target.value.replace(/\D/g, '').slice(0, 6)})} className="rounded-xl mt-1" placeholder="400050" inputMode="numeric" />{fieldError("zip")}</div>
                  </div>
                  <div><Label>Address *</Label><Input value={form.address1} onChange={e => setForm({...form, address1: e.target.value})} className="rounded-xl mt-1" placeholder="Flat / House no · Street" />{fieldError("address1")}</div>
                  <div><Label>Landmark / Apt (optional)</Label><Input value={form.address2} onChange={e => setForm({...form, address2: e.target.value})} className="rounded-xl mt-1" placeholder="Near metro station · Building" /></div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div><Label>City *</Label><Input value={form.city} onChange={e => setForm({...form, city: e.target.value})} className="rounded-xl mt-1" />{fieldError("city")}</div>
                    <div><Label>State *</Label><Input value={form.state} onChange={e => setForm({...form, state: e.target.value})} className="rounded-xl mt-1" />{fieldError("state")}</div>
                    <div><Label>Country</Label><Input value={form.country} disabled className="rounded-xl mt-1 opacity-60" /></div>
                  </div>
                  {store.user && !selectedAddrId && (
                    <label className="flex items-center gap-2 text-sm pt-2"><Checkbox2 checked={saveAddr} onCheckedChange={setSaveAddr} />Save this address for future orders</label>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          {step === 1 && (
            <Card className="rounded-3xl">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2"><Truck className="w-5 h-5 text-accent" /><h3 className="font-serif text-xl font-semibold">Shipping Method</h3></div>
                {shipLoading ? (
                  <div className="py-8 flex items-center justify-center text-sm text-muted-foreground"><RotateCcw className="w-4 h-4 animate-spin mr-2" />Fetching best shipping options for PIN {form.zip}…</div>
                ) : shipError ? (
                  <Alert variant="destructive"><AlertDescription>{shipError}</AlertDescription></Alert>
                ) : shipQuote ? (
                  <>
                    <div className="text-xs text-muted-foreground">Shipping to PIN <b>{shipQuote.pincode}</b> · {shipQuote.zone} zone</div>
                    <RadioGroup value={form.shippingMethod} onValueChange={v => setForm({...form, shippingMethod: v})} className="space-y-2">
                      {shipQuote.options.map(o => (
                        <label key={o.id} htmlFor={'ship-' + o.id} className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition ${form.shippingMethod === o.id ? 'border-accent bg-accent/5' : 'border-border hover:border-primary'} ${o.disabled ? 'opacity-40 cursor-not-allowed' : ''}`}>
                          <RadioGroupItem value={o.id} id={'ship-' + o.id} disabled={o.disabled} className="mt-1" />
                          <div className="flex-1">
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-medium flex items-center gap-2">
                                  {o.id === 'sameday' ? <Clock className="w-4 h-4" /> : o.id === 'express' ? <Zap className="w-4 h-4 text-amber-500" /> : <Truck className="w-4 h-4" />}
                                  {o.name}
                                  {o.free && <Badge className="bg-emerald-500 text-white ml-1">FREE</Badge>}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">{o.description}</div>
                                {!o.disabled && <div className="text-xs text-accent mt-1">ETA: {new Date(o.eta).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}</div>}
                              </div>
                              <div className="font-semibold">{o.cost === 0 ? 'FREE' : m(o.cost)}</div>
                            </div>
                          </div>
                        </label>
                      ))}
                    </RadioGroup>
                    {subtotal < shipQuote.freeShippingOver && (
                      <Alert><AlertDescription className="text-xs">Add <b>{m(shipQuote.freeShippingOver - subtotal)}</b> more to get FREE standard shipping!</AlertDescription></Alert>
                    )}
                  </>
                ) : null}
              </CardContent>
            </Card>
          )}

          {step === 2 && (
            <Card className="rounded-3xl">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-accent" /><h3 className="font-serif text-xl font-semibold">Payment Method</h3><Badge variant="secondary" className="ml-auto"><ShieldCheck className="w-3 h-3 mr-1" />Secured · MOCKED</Badge></div>
                <div className="text-xs text-muted-foreground bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl">
                  ⚠️ <b>MOCKED payment gateway</b> — no real charge occurs. Card/UPI details are validated locally (Luhn check) but no processor is called.
                </div>
                <Tabs value={form.paymentMethod} onValueChange={v => setForm({...form, paymentMethod: v})}>
                  <TabsList className="w-full">
                    <TabsTrigger value="card" className="flex-1">Card</TabsTrigger>
                    <TabsTrigger value="upi" className="flex-1">UPI</TabsTrigger>
                    <TabsTrigger value="cod" className="flex-1" disabled={shipQuote && !shipQuote.codAvailable}>COD{shipQuote?.codAvailable ? ` · +${m(shipQuote.codFee)}` : ''}</TabsTrigger>
                  </TabsList>
                  <TabsContent value="card" className="space-y-3 pt-4">
                    <div>
                      <Label>Card Number</Label>
                      <div className="relative">
                        <Input placeholder="4242 4242 4242 4242" value={form.cardNumber} onChange={e => setForm({...form, cardNumber: formatCardNumber(e.target.value)})} className="rounded-xl mt-1 font-mono pr-20" maxLength={23} />
                        {detectCardBrand(form.cardNumber) && <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">{detectCardBrand(form.cardNumber)}</div>}
                      </div>
                      {fieldError("cardNumber")}
                    </div>
                    <div><Label>Name on Card</Label><Input placeholder="RAHUL SHARMA" value={form.cardName} onChange={e => setForm({...form, cardName: e.target.value.toUpperCase()})} className="rounded-xl mt-1" />{fieldError("cardName")}</div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>Expiry (MM/YY)</Label><Input placeholder="12/28" value={form.cardExpiry} onChange={e => setForm({...form, cardExpiry: formatExpiry(e.target.value)})} className="rounded-xl mt-1 font-mono" maxLength={5} />{fieldError("cardExpiry")}</div>
                      <div><Label>CVV</Label><Input placeholder="•••" type="password" value={form.cardCvv} onChange={e => setForm({...form, cardCvv: e.target.value.replace(/\D/g, '').slice(0, 4)})} className="rounded-xl mt-1 font-mono" maxLength={4} />{fieldError("cardCvv")}</div>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><ShieldCheck className="w-3 h-3" />Card details are never stored. Test any Luhn-valid number: 4242 4242 4242 4242</div>
                  </TabsContent>
                  <TabsContent value="upi" className="pt-4 space-y-3">
                    <div>
                      <Label>UPI ID</Label>
                      <Input placeholder="yourname@ybl" value={form.upiId} onChange={e => setForm({...form, upiId: e.target.value.trim()})} className="rounded-xl mt-1" />
                      {fieldError("upiId")}
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {['@ybl','@paytm','@axl','@ibl','@okhdfcbank'].map(s => <button key={s} onClick={() => setForm({...form, upiId: (form.upiId.split('@')[0] || 'yourname') + s})} className="text-xs px-3 py-1 rounded-full border border-border hover:border-primary">{s}</button>)}
                    </div>
                    <div className="text-xs text-muted-foreground">You&apos;ll receive a payment request on your UPI app.</div>
                  </TabsContent>
                  <TabsContent value="cod" className="pt-4 space-y-2">
                    {shipQuote?.codAvailable ? (
                      <>
                        <Alert><AlertDescription>Pay <b>{m(subtotal + currentShipCost + tax - discount + 49)}</b> in cash when your order arrives. A COD fee of <b>{m(49)}</b> applies.</AlertDescription></Alert>
                        <div className="text-xs text-muted-foreground">💡 Prefer prepaid? Save ₹49 by paying online.</div>
                      </>
                    ) : (
                      <Alert variant="destructive"><AlertDescription>COD not available for this PIN or order value exceeds ₹50,000.</AlertDescription></Alert>
                    )}
                    {fieldError("paymentMethod")}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <Card className="rounded-3xl">
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-semibold flex items-center gap-2"><MapPin className="w-5 h-5 text-accent" />Delivery Address</h3>
                    <button onClick={() => setStep(0)} className="text-xs text-accent hover:underline">Edit</button>
                  </div>
                  <div className="text-sm">
                    <div className="font-medium">{form.name}</div>
                    <div className="text-muted-foreground">{form.address1}{form.address2 ? ', ' + form.address2 : ''}<br/>{form.city}, {form.state} {form.zip}, {form.country}<br/>📞 {form.phone} · ✉️ {form.email}</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="rounded-3xl">
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-semibold flex items-center gap-2"><Truck className="w-5 h-5 text-accent" />Shipping</h3>
                    <button onClick={() => setStep(1)} className="text-xs text-accent hover:underline">Edit</button>
                  </div>
                  <div className="text-sm">
                    <div className="font-medium">{shipQuote?.options?.find(o => o.id === form.shippingMethod)?.name || 'Standard'}</div>
                    <div className="text-muted-foreground">ETA: {shipQuote?.options?.find(o => o.id === form.shippingMethod)?.eta ? new Date(shipQuote.options.find(o => o.id === form.shippingMethod).eta).toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' }) : ''}</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="rounded-3xl">
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-semibold flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-accent" />Payment</h3>
                    <button onClick={() => setStep(2)} className="text-xs text-accent hover:underline">Edit</button>
                  </div>
                  <div className="text-sm">
                    <div className="font-medium capitalize">
                      {form.paymentMethod === 'card' && `Card ${detectCardBrand(form.cardNumber)} · ends ${form.cardNumber.replace(/\s/g,'').slice(-4)}`}
                      {form.paymentMethod === 'upi' && `UPI · ${form.upiId}`}
                      {form.paymentMethod === 'cod' && `Cash on Delivery (+${m(49)} fee)`}
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="rounded-3xl">
                <CardContent className="p-6 space-y-3">
                  <h3 className="font-serif text-xl font-semibold flex items-center gap-2"><ShoppingBag className="w-5 h-5 text-accent" />Items ({store.cart.length})</h3>
                  <div className="space-y-2 max-h-64 overflow-auto no-scrollbar">
                    {store.cart.map(i => (
                      <div key={i.key} className="flex gap-3 text-sm items-center">
                        <div className="w-14 h-14 bg-secondary rounded-xl overflow-hidden flex-shrink-0"><img src={i.image} className="w-full h-full object-cover" alt="" /></div>
                        <div className="flex-1"><div className="font-medium line-clamp-1">{i.name}</div><div className="text-xs text-muted-foreground">Qty: {i.quantity}</div></div>
                        <div className="font-medium">{m(i.price * i.quantity)}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="flex justify-between items-center gap-2 pt-2">
            {step > 0 ? <Button variant="outline" className="rounded-full" onClick={prevStep} disabled={placing}><ChevronLeft className="w-4 h-4 mr-1" />Back</Button> : <div />}
            {step < 3 ? (
              <Button className="rounded-full" onClick={nextStep} disabled={shipLoading}>{shipLoading ? 'Loading…' : <>Continue<ChevronRight className="w-4 h-4 ml-1" /></>}</Button>
            ) : (
              <Button size="lg" className="rounded-full h-12 min-w-[220px]" onClick={placeOrder} disabled={placing}>
                {placing ? (<><RotateCcw className="w-4 h-4 mr-2 animate-spin" />{processingPayment && form.paymentMethod !== 'cod' ? 'Processing payment…' : 'Placing order…'}</>) : (<>Place Order · {m(total)}</>)}
              </Button>
            )}
          </div>
        </div>

        {/* Right column: sticky order summary */}
        <div>
          <Card className="rounded-3xl sticky top-24">
            <CardContent className="p-6 space-y-4">
              <h3 className="font-serif text-2xl font-semibold">Summary</h3>
              <div className="space-y-2 max-h-56 overflow-auto no-scrollbar">
                {store.cart.map(i => (
                  <div key={i.key} className="flex gap-3 text-sm">
                    <div className="w-12 h-12 bg-secondary rounded-xl overflow-hidden flex-shrink-0"><img src={i.image} className="w-full h-full object-cover" alt="" /></div>
                    <div className="flex-1"><div className="font-medium line-clamp-1">{i.name}</div><div className="text-xs text-muted-foreground">Qty: {i.quantity}</div></div>
                    <div className="font-medium text-xs">{m(i.price * i.quantity)}</div>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{m(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping{step >= 1 && shipQuote?.options?.find(o => o.id === form.shippingMethod)?.name ? ` · ${shipQuote.options.find(o => o.id === form.shippingMethod).name.split(' ')[0]}` : ''}</span><span>{currentShipCost === 0 ? <span className="text-emerald-600 font-medium">FREE</span> : m(currentShipCost)}</span></div>
                {codFee > 0 && <div className="flex justify-between"><span className="text-muted-foreground">COD fee</span><span>{m(codFee)}</span></div>}
                <div className="flex justify-between"><span className="text-muted-foreground">Tax (GST {Math.round(taxRate * 100)}%)</span><span>{m(tax)}</span></div>
                {discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount {applied?.code ? `(${applied.code})` : ''}</span><span>-{m(discount)}</span></div>}
              </div>
              <Separator />
              <div className="flex justify-between font-serif text-xl font-semibold"><span>Total</span><span>{m(total)}</span></div>
              {shipQuote && (
                <div className="text-xs text-muted-foreground flex items-center gap-1"><Truck className="w-3 h-3" />Delivery by {new Date(shipQuote.options?.find(o => o.id === form.shippingMethod)?.eta || Date.now() + 5 * 86400000).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
              )}
              <div className="flex items-center gap-4 pt-2 border-t border-border">
                <div className="flex items-center gap-1 text-xs text-muted-foreground"><ShieldCheck className="w-4 h-4 text-emerald-500" />Secure</div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground"><RotateCcw className="w-4 h-4 text-emerald-500" />30-day returns</div>
              </div>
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
      <p className="text-muted-foreground mb-6">Thank you for your order. Confirmation sent to <b>{order?.customer?.email}</b>.</p>
      <Card className="rounded-3xl text-left mb-6">
        <CardContent className="p-6 space-y-3">
          <div className="flex justify-between"><span className="text-muted-foreground">Order</span><span className="font-mono">{order?.orderNumber}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Total</span><span className="font-semibold">{money(order?.total)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Items</span><span>{order?.items?.length}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>3-5 business days</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Payment</span><span className="capitalize">{order?.payment?.method}</span></div>
        </CardContent>
      </Card>
      <div className="flex gap-2 justify-center">
        <Button variant="outline" className="rounded-full" onClick={() => setRoute({ name: 'account', tab: 'orders' })}>Track order</Button>
        <Button className="rounded-full" onClick={() => setRoute({ name: 'home' })}>Continue shopping</Button>
      </div>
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
      localStorage.setItem('aurora_token', r.token)
      store.setUser(r.user)
      toast.success('Welcome, ' + r.user.name + '!')
      setRoute({ name: r.user.role === 'admin' ? 'admin' : 'home' })
    } catch (err) { toast.error(err.message) } finally { setLoading(false) }
  }
  const forgot = () => toast('Password reset link sent (demo). Check your email.', { icon: '📧' })
  return (
    <div className="max-w-md mx-auto py-16 px-4">
      <Card className="rounded-3xl">
        <CardContent className="p-8">
          <h1 className="font-serif text-3xl font-semibold text-center mb-2">{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
          <p className="text-center text-sm text-muted-foreground mb-6">{mode === 'login' ? 'Sign in to continue' : 'Join Aurora today · Get 100 loyalty points'}</p>
          <form onSubmit={submit} className="space-y-4">
            {mode === 'register' && (<div><Label>Name</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="rounded-xl mt-1" required /></div>)}
            <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="rounded-xl mt-1" required /></div>
            <div><Label>Password</Label><Input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="rounded-xl mt-1" required minLength={4} /></div>
            {mode === 'login' && <button type="button" onClick={forgot} className="text-xs text-muted-foreground hover:text-accent block ml-auto">Forgot password?</button>}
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
  const [products, setProducts] = useState([])
  useEffect(() => {
    if (store.wishlist.length === 0) { setProducts([]); return }
    // fetch full product data
    Promise.all(store.wishlist.map(w => api('/products/' + w.id).catch(() => null))).then(res => setProducts(res.filter(Boolean)))
  }, [store.wishlist])
  if (store.wishlist.length === 0) return (
    <div className="max-w-3xl mx-auto text-center py-24 px-4">
      <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-6" />
      <h1 className="font-serif text-4xl font-semibold mb-3">Your wishlist is empty</h1>
      <Button size="lg" className="rounded-full mt-4" onClick={() => setRoute({ name: 'shop' })}>Explore products</Button>
    </div>
  )
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <h1 className="font-serif text-4xl font-semibold mb-8">Wishlist ({store.wishlist.length})</h1>
      <ProductGrid products={products} onOpen={onOpen} store={store} />
    </div>
  )
}

export { ProductDetailView, CartView, CheckoutView, OrderSuccessView, LoginView, WishlistView, Checkbox2 }
