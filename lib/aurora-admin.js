'use client'

import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import {
  Plus, Minus, X, Trash2, Edit3, ArrowRight, Check, Package, LogOut,
  Users, Boxes, DollarSign, LayoutDashboard, ClipboardList, RefreshCw, FileText,
  Palette, ShieldCheck, Percent, Tag, Bell, ShoppingCart, ChevronDown, TrendingUp,
  MapPin, Star, MessageCircle, CircleAlert, Settings as SettingsIcon, Instagram, Twitter, Facebook, Mail, Phone,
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
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip as RTooltip, PieChart, Pie, Cell, BarChart, Bar } from 'recharts'
import { api, money } from '@/lib/aurora-core'

const ADMIN_MENU = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'analytics', label: 'Analytics', icon: TrendingUp },
  { key: 'products', label: 'Products', icon: Package },
  { key: 'categories', label: 'Categories', icon: Tag },
  { key: 'brands', label: 'Brands', icon: Boxes },
  { key: 'attr-schemas', label: 'Attribute Schemas', icon: SettingsIcon },
  { key: 'orders', label: 'Orders', icon: ShoppingCart },
  { key: 'returns', label: 'Returns', icon: RefreshCw },
  { key: 'customers', label: 'Customers', icon: Users },
  { key: 'reviews', label: 'Reviews', icon: Star },
  { key: 'coupons', label: 'Coupons', icon: Percent },
  { key: 'banners', label: 'Banners', icon: Palette },
  { key: 'homepage', label: 'Homepage Builder', icon: LayoutDashboard },
  { key: 'pages', label: 'CMS Pages', icon: FileText },
  { key: 'faqs', label: 'FAQs', icon: MessageCircle },
  { key: 'blogs', label: 'Blog', icon: FileText },
  { key: 'settings', label: 'Site Settings', icon: SettingsIcon },
]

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
      <div className="max-w-[1400px] mx-auto grid lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block bg-card border-r border-border/50 min-h-screen p-4 sticky top-16 self-start">
          <div className="mb-6 px-2">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Admin</div>
            <div className="font-serif text-2xl font-bold">Aurora.</div>
          </div>
          <nav className="space-y-1">
            {ADMIN_MENU.map(m => (
              <button key={m.key} onClick={() => setTab(m.key)} className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition ${tab === m.key ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'}`}>
                <m.icon className="w-4 h-4" />{m.label}
              </button>
            ))}
            <Separator className="my-2" />
            <button onClick={() => setRoute({ name: 'home' })} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm hover:bg-secondary">← Back to store</button>
            <button onClick={() => { store.logout(); setRoute({ name: 'home' }) }} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-destructive hover:bg-destructive/10"><LogOut className="w-4 h-4" />Sign out</button>
          </nav>
        </aside>
        <main className="p-4 lg:p-8">
          <div className="lg:hidden mb-4">
            <Select value={tab} onValueChange={setTab}>
              <SelectTrigger className="w-full rounded-full"><SelectValue /></SelectTrigger>
              <SelectContent>{ADMIN_MENU.map(m => <SelectItem key={m.key} value={m.key}>{m.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          {tab === 'dashboard' && <AdminDashboard />}
          {tab === 'analytics' && <AdminAnalytics />}
          {tab === 'products' && <AdminProducts />}
          {tab === 'categories' && <AdminCategories />}
          {tab === 'brands' && <AdminBrands />}
          {tab === 'attr-schemas' && <AdminAttrSchemas />}
          {tab === 'orders' && <AdminOrders />}
          {tab === 'returns' && <AdminReturns />}
          {tab === 'customers' && <AdminCustomers />}
          {tab === 'reviews' && <AdminReviews />}
          {tab === 'coupons' && <AdminCoupons />}
          {tab === 'banners' && <AdminBanners />}
          {tab === 'homepage' && <AdminHomepage />}
          {tab === 'pages' && <AdminPages />}
          {tab === 'faqs' && <AdminFAQs />}
          {tab === 'blogs' && <AdminBlogs />}
          {tab === 'settings' && <AdminSettings />}
        </main>
      </div>
    </div>
  )
}

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  useEffect(() => { api('/admin/stats').then(setStats).catch(() => {}) }, [])
  if (!stats) return <div>Loading…</div>
  const cards = [
    { label: 'Revenue', value: money(stats.revenue), icon: DollarSign, color: 'bg-emerald-500' },
    { label: 'Orders', value: stats.orderCount, icon: ShoppingCart, color: 'bg-blue-500', sub: `${stats.pendingOrders} pending` },
    { label: 'Products', value: stats.productCount, icon: Boxes, color: 'bg-amber-500' },
    { label: 'Customers', value: stats.customerCount, icon: Users, color: 'bg-rose-500' },
    { label: 'Pending Returns', value: stats.pendingReturns, icon: RefreshCw, color: 'bg-purple-500' },
  ]
  const COLORS = ['#f97316', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6']
  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Admin</div>
        <h1 className="font-serif text-3xl lg:text-4xl font-semibold">Dashboard</h1>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {cards.map((c, i) => (
          <Card key={i} className="rounded-3xl"><CardContent className="p-4">
            <div className={`w-9 h-9 rounded-2xl ${c.color} flex items-center justify-center mb-3`}><c.icon className="w-4 h-4 text-white" /></div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{c.label}</div>
            <div className="font-serif text-2xl font-semibold mt-0.5">{c.value}</div>
            {c.sub && <div className="text-[10px] text-muted-foreground mt-1">{c.sub}</div>}
          </CardContent></Card>
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="rounded-3xl lg:col-span-2"><CardContent className="p-6">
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
        </CardContent></Card>
        <Card className="rounded-3xl"><CardContent className="p-6">
          <h3 className="font-serif text-xl font-semibold mb-4">Revenue by Category</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={stats.topCategories} dataKey="revenue" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={(e) => e.name}>
                {stats.topCategories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <RTooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent></Card>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="rounded-3xl"><CardContent className="p-6">
          <h3 className="font-serif text-xl font-semibold mb-4 flex items-center gap-2"><CircleAlert className="w-5 h-5 text-amber-500" />Low Stock</h3>
          <div className="space-y-2">
            {stats.lowStock.length === 0 && <div className="text-sm text-muted-foreground">All good!</div>}
            {stats.lowStock.map(p => (
              <div key={p.id} className="flex items-center gap-3 text-sm">
                <div className="w-10 h-10 bg-secondary rounded-xl overflow-hidden flex-shrink-0"><img src={p.images[0]} className="w-full h-full object-cover" /></div>
                <div className="flex-1 line-clamp-1">{p.name}</div>
                <Badge variant="destructive">{p.stock}</Badge>
              </div>
            ))}
          </div>
        </CardContent></Card>
        <Card className="rounded-3xl"><CardContent className="p-6">
          <h3 className="font-serif text-xl font-semibold mb-4">Recent Orders</h3>
          <div className="space-y-2 text-sm">
            {stats.recentOrders.length === 0 && <div className="text-muted-foreground">No orders yet.</div>}
            {stats.recentOrders.map(o => (
              <div key={o.id} className="flex items-center gap-3 p-2 bg-secondary/50 rounded-2xl">
                <div className="font-mono text-xs">{o.orderNumber}</div>
                <div className="flex-1 text-xs line-clamp-1">{o.customer?.name}</div>
                <Badge className="capitalize text-[10px]">{o.status}</Badge>
                <div className="font-semibold">{money(o.total)}</div>
              </div>
            ))}
          </div>
        </CardContent></Card>
      </div>
    </div>
  )
}

// Generic list + form pattern
function AdminProducts() {
  const [list, setList] = useState([])
  const [editing, setEditing] = useState(null)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const load = () => api('/products').then(setList)
  useEffect(() => { load() }, [])
  const filtered = list.filter(p => !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.brand.toLowerCase().includes(q.toLowerCase()))
  const del = async (id) => { if (!confirm('Delete?')) return; await api('/products/' + id, { method: 'DELETE' }); toast.success('Deleted'); load() }
  return (
    <div>
      <div className="flex justify-between mb-4 flex-wrap gap-2">
        <div><h1 className="font-serif text-3xl font-semibold">Products ({list.length})</h1></div>
        <div className="flex gap-2">
          <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search…" className="w-48 rounded-full" />
          <Button className="rounded-full" onClick={() => { setEditing(null); setOpen(true) }}><Plus className="w-4 h-4 mr-2" />Add product</Button>
        </div>
      </div>
      <Card className="rounded-3xl overflow-hidden">
        <div className="divide-y divide-border">
          {filtered.map(p => (
            <div key={p.id} className="flex items-center gap-3 p-3 hover:bg-secondary/40">
              <div className="w-14 h-14 bg-secondary rounded-2xl overflow-hidden flex-shrink-0"><img src={p.images[0]} className="w-full h-full object-cover" /></div>
              <div className="flex-1 min-w-0"><div className="font-medium line-clamp-1">{p.name}</div><div className="text-xs text-muted-foreground">{p.brand} · {p.category}</div></div>
              <div className="hidden md:block text-sm">{money(p.price)}</div>
              <Badge variant={p.stock < 20 ? 'destructive' : 'secondary'}>{p.stock}</Badge>
              <Button variant="ghost" size="icon" onClick={() => { setEditing(p); setOpen(true) }}><Edit3 className="w-4 h-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => del(p.id)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          ))}
        </div>
      </Card>
      <ProductForm open={open} onClose={() => setOpen(false)} product={editing} onSaved={load} />
    </div>
  )
}

function ProductForm({ open, onClose, product, onSaved }) {
  const [form, setForm] = useState({})
  const [schema, setSchema] = useState({ fields: [] })
  const [categories, setCategories] = useState([])
  useEffect(() => { api('/categories').then(setCategories).catch(() => {}) }, [])
  useEffect(() => {
    if (product) setForm(product)
    else setForm({ name: '', brand: '', category: categories[0]?.slug || 'fashion', price: 0, mrp: 0, stock: 10, description: '', images: [''], rating: 4.5, reviews: 0, specs: {}, variants: {}, tag: '' })
  }, [product, open])
  useEffect(() => {
    if (form.category) api('/attribute-schemas/category/' + form.category).then(setSchema).catch(() => {})
  }, [form.category])
  const save = async () => {
    try {
      const payload = { ...form, price: +form.price, mrp: +form.mrp, stock: +form.stock, images: form.images?.filter(Boolean) || [] }
      if (product) await api('/products/' + product.id, { method: 'PUT', body: JSON.stringify(payload) })
      else await api('/products', { method: 'POST', body: JSON.stringify(payload) })
      toast.success('Saved'); onSaved(); onClose()
    } catch (e) { toast.error(e.message) }
  }
  const setImage = (i, v) => setForm(f => { const imgs = [...(f.images || [])]; imgs[i] = v; return { ...f, images: imgs } })
  const addImage = () => setForm(f => ({ ...f, images: [...(f.images || []), ''] }))
  const removeImage = (i) => setForm(f => ({ ...f, images: (f.images || []).filter((_, idx) => idx !== i) }))
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{product ? 'Edit Product' : 'New Product'}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Name</Label><Input value={form.name || ''} onChange={e => setForm({...form, name: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Brand</Label><Input value={form.brand || ''} onChange={e => setForm({...form, brand: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Category</Label>
              <Select value={form.category} onValueChange={v => setForm({...form, category: v})}>
                <SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{(categories.length ? categories.map(c => c.slug) : ['fashion','electronics','home','beauty','accessories','footwear']).map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Tag</Label>
              <Select value={form.tag || 'none'} onValueChange={v => setForm({...form, tag: v === 'none' ? '' : v})}>
                <SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="none">None</SelectItem><SelectItem value="new">New</SelectItem><SelectItem value="trending">Trending</SelectItem></SelectContent>
              </Select>
            </div>
            <div><Label>Price</Label><Input type="number" value={form.price || 0} onChange={e => setForm({...form, price: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>MRP</Label><Input type="number" value={form.mrp || 0} onChange={e => setForm({...form, mrp: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Stock</Label><Input type="number" value={form.stock || 0} onChange={e => setForm({...form, stock: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>SKU</Label><Input value={form.sku || ''} onChange={e => setForm({...form, sku: e.target.value})} className="rounded-xl mt-1" placeholder="Auto-generated" /></div>
          </div>
          <div><Label>Description</Label><Textarea value={form.description || ''} onChange={e => setForm({...form, description: e.target.value})} className="rounded-xl mt-1" rows={3} /></div>
          <div>
            <Label>Images ({(form.images || []).filter(Boolean).length})</Label>
            <div className="space-y-2 mt-1">
              {(form.images || []).map((img, i) => (
                <div key={i} className="flex gap-2">
                  <Input value={img} onChange={e => setImage(i, e.target.value)} className="rounded-xl" placeholder="Image URL" />
                  {img && <div className="w-10 h-10 bg-secondary rounded-lg overflow-hidden"><img src={img} className="w-full h-full object-cover" /></div>}
                  <Button variant="ghost" size="icon" onClick={() => removeImage(i)}><X className="w-4 h-4" /></Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addImage} className="rounded-full"><Plus className="w-3 h-3 mr-1" />Add image</Button>
            </div>
          </div>
          {schema.fields?.length > 0 && (
            <div>
              <Label>Attributes for {form.category} (from schema)</Label>
              <div className="mt-2 space-y-2 p-3 bg-secondary/50 rounded-2xl">
                {schema.fields.map(f => (
                  <div key={f.key}>
                    <Label className="text-xs">{f.label}{f.variant && <Badge variant="secondary" className="text-[9px] ml-2">Variant</Badge>}</Label>
                    {f.variant ? (
                      <Input placeholder="Comma-separated values" value={(form.variants?.[f.key] || []).join(', ')} onChange={e => setForm(fm => ({ ...fm, variants: { ...(fm.variants || {}), [f.key]: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } }))} className="rounded-xl mt-1" />
                    ) : (
                      <Input value={form.specs?.[f.key] || ''} onChange={e => setForm(fm => ({ ...fm, specs: { ...(fm.specs || {}), [f.key]: e.target.value } }))} className="rounded-xl mt-1" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>Save</Button></div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function AdminCategories() {
  const [list, setList] = useState([])
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const load = () => api('/categories').then(setList)
  useEffect(() => { load() }, [])
  const [form, setForm] = useState({ name: '', slug: '', icon: 'Package', description: '', image: '' })
  useEffect(() => { if (editing) setForm(editing); else setForm({ name: '', slug: '', icon: 'Package', description: '', image: '' }) }, [editing, open])
  const save = async () => {
    try { if (editing) await api('/categories/' + editing.id, { method: 'PUT', body: JSON.stringify(form) }); else await api('/categories', { method: 'POST', body: JSON.stringify(form) }); toast.success('Saved'); load(); setOpen(false) } catch (e) { toast.error(e.message) }
  }
  const del = async (id) => { if (!confirm('Delete?')) return; await api('/categories/' + id, { method: 'DELETE' }); load() }
  return (
    <div>
      <div className="flex justify-between mb-4"><h1 className="font-serif text-3xl font-semibold">Categories ({list.length})</h1><Button className="rounded-full" onClick={() => { setEditing(null); setOpen(true) }}><Plus className="w-4 h-4 mr-2" />Add</Button></div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map(c => (
          <Card key={c.id} className="rounded-2xl overflow-hidden">
            <div className="aspect-[3/2] bg-secondary overflow-hidden"><img src={c.image} className="w-full h-full object-cover" /></div>
            <CardContent className="p-4">
              <div className="flex justify-between items-start"><div><div className="font-medium">{c.name}</div><div className="text-xs text-muted-foreground">/{c.slug}</div></div>
                <div className="flex gap-1"><button onClick={() => { setEditing(c); setOpen(true) }}><Edit3 className="w-4 h-4 text-muted-foreground" /></button><button onClick={() => del(c.id)}><Trash2 className="w-4 h-4 text-muted-foreground" /></button></div>
              </div>
              <div className="text-xs text-muted-foreground mt-2 line-clamp-2">{c.description}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} category</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Name</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value, slug: form.slug || e.target.value.toLowerCase().replace(/\s+/g, '-')})} className="rounded-xl mt-1" /></div>
            <div><Label>Slug</Label><Input value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Icon (Lucide name)</Label><Input value={form.icon} onChange={e => setForm({...form, icon: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Description</Label><Input value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Image URL</Label><Input value={form.image} onChange={e => setForm({...form, image: e.target.value})} className="rounded-xl mt-1" /></div>
            <Button onClick={save} className="w-full rounded-full">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function AdminBrands() {
  const [brands, setBrands] = useState([])
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const load = () => api('/brands').then(bs => setBrands(bs.sort((a,b) => b.count - a.count)))
  useEffect(() => { load() }, [])
  useEffect(() => { if (editing) setForm(editing); else setForm({ name: '', logo: '', description: '', featured: false }) }, [editing, open])
  const save = async () => {
    try { if (editing) await api('/brands/' + (editing.id || editing.name), { method: 'PUT', body: JSON.stringify(form) }); else await api('/brands', { method: 'POST', body: JSON.stringify(form) }); toast.success('Saved'); load(); setOpen(false) } catch (e) { toast.error(e.message) }
  }
  const del = async (b) => { if (!confirm('Delete brand ' + b.name + '? Products keep their brand string but won\'t have brand meta.')) return; await api('/brands/' + (b.id || b.name), { method: 'DELETE' }); toast.success('Deleted'); load() }
  return (
    <div>
      <div className="flex justify-between mb-4"><h1 className="font-serif text-3xl font-semibold">Brands ({brands.length})</h1><Button className="rounded-full" onClick={() => { setEditing(null); setOpen(true) }}><Plus className="w-4 h-4 mr-2" />Add brand</Button></div>
      <Card className="rounded-3xl overflow-hidden"><div className="divide-y divide-border">
        {brands.map(b => (
          <div key={b.name} className="flex items-center gap-3 p-4">
            <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center font-serif text-lg font-semibold overflow-hidden">{b.logo ? <img src={b.logo} className="w-full h-full object-cover" /> : b.name[0]}</div>
            <div className="flex-1"><div className="font-medium flex items-center gap-2">{b.name}{b.featured && <Badge className="bg-amber-500 text-white text-[10px]">Featured</Badge>}</div><div className="text-xs text-muted-foreground">{b.description || (b.categories?.join(', ') || 'No categories')}</div></div>
            <Badge variant="secondary">{b.count} products</Badge>
            <button onClick={() => { setEditing(b); setOpen(true) }}><Edit3 className="w-4 h-4 text-muted-foreground" /></button>
            <button onClick={() => del(b)}><Trash2 className="w-4 h-4 text-muted-foreground" /></button>
          </div>
        ))}
      </div></Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit brand' : 'New brand'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Name</Label><Input value={form.name || ''} onChange={e => setForm({...form, name: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Logo URL</Label><Input value={form.logo || ''} onChange={e => setForm({...form, logo: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Description</Label><Textarea value={form.description || ''} onChange={e => setForm({...form, description: e.target.value})} rows={2} className="rounded-xl mt-1" /></div>
            <label className="flex items-center gap-2 text-sm"><Switch checked={form.featured} onCheckedChange={v => setForm({...form, featured: v})} />Featured brand</label>
            <Button onClick={save} className="w-full rounded-full">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function AdminCustomers() {
  const [list, setList] = useState([])
  const [q, setQ] = useState('')
  const load = () => api('/users').then(u => setList(u.filter(x => x.role === 'customer')))
  useEffect(() => { load() }, [])
  const filtered = list.filter(u => !q || u.name?.toLowerCase().includes(q.toLowerCase()) || u.email?.toLowerCase().includes(q.toLowerCase()))
  const suspend = async (u) => { if (!confirm('Suspend ' + u.email + '?')) return; await api('/users/' + u.id + '/suspend', { method: 'POST' }); toast.success('User suspended'); load() }
  const reactivate = async (u) => { await api('/users/' + u.id + '/reactivate', { method: 'POST' }); toast.success('User reactivated'); load() }
  const resetPw = async (u) => { const r = await api('/users/' + u.id + '/reset-password', { method: 'POST' }); prompt('Temporary password (share securely):', r.temporaryPassword); load() }
  const del = async (u) => { if (!confirm('Delete ' + u.email + '? This cannot be undone.')) return; await api('/users/' + u.id, { method: 'DELETE' }); toast.success('User deleted'); load() }
  return (
    <div>
      <div className="flex justify-between mb-4 flex-wrap gap-2">
        <h1 className="font-serif text-3xl font-semibold">Customers ({list.length})</h1>
        <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search…" className="w-48 rounded-full" />
      </div>
      <Card className="rounded-3xl overflow-hidden">
        <div className="divide-y divide-border">
          {filtered.length === 0 && <div className="p-8 text-center text-muted-foreground">No customers</div>}
          {filtered.map(u => (
            <div key={u.id} className="p-4 flex items-center gap-3 flex-wrap">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${u.status === 'suspended' ? 'bg-destructive/20 text-destructive' : 'bg-accent/20 text-accent'}`}>{u.name?.[0]?.toUpperCase()}</div>
              <div className="flex-1 min-w-[180px]"><div className="font-medium flex items-center gap-2">{u.name}{u.status === 'suspended' && <Badge variant="destructive" className="text-[10px]">Suspended</Badge>}</div><div className="text-xs text-muted-foreground">{u.email}</div></div>
              <Badge variant="secondary">{u.loyaltyPoints || 0} pts</Badge>
              <div className="text-xs text-muted-foreground hidden md:block">Since {new Date(u.createdAt).toLocaleDateString()}</div>
              {u.status === 'suspended' ? <Button size="sm" variant="outline" className="rounded-full" onClick={() => reactivate(u)}>Reactivate</Button> : <Button size="sm" variant="outline" className="rounded-full" onClick={() => suspend(u)}>Suspend</Button>}
              <Button size="sm" variant="outline" className="rounded-full" onClick={() => resetPw(u)}><RefreshCw className="w-3 h-3 mr-1" />Reset PW</Button>
              <Button size="sm" variant="ghost" className="rounded-full" onClick={() => del(u)}><Trash2 className="w-3 h-3" /></Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function AdminAttrSchemas() {
  const [schemas, setSchemas] = useState([])
  const [editing, setEditing] = useState(null)
  const [open, setOpen] = useState(false)
  const load = () => api('/attribute-schemas').then(setSchemas)
  useEffect(() => { load() }, [])
  const save = async () => {
    try { await api('/attribute-schemas/' + editing.id, { method: 'PUT', body: JSON.stringify(editing) }); toast.success('Saved'); load(); setOpen(false) } catch (e) { toast.error(e.message) }
  }
  const addField = () => setEditing(e => ({ ...e, fields: [...(e.fields || []), { key: '', label: '', type: 'text', options: [], variant: false }] }))
  const updateField = (i, k, v) => setEditing(e => { const f = [...e.fields]; f[i] = { ...f[i], [k]: v }; return { ...e, fields: f } })
  const removeField = (i) => setEditing(e => ({ ...e, fields: e.fields.filter((_, idx) => idx !== i) }))
  return (
    <div>
      <div className="flex justify-between mb-4"><h1 className="font-serif text-3xl font-semibold">Attribute Schemas</h1></div>
      <p className="text-sm text-muted-foreground mb-4">Define custom fields per category. Products in that category will automatically show these attributes in edit form and on the storefront.</p>
      <div className="grid md:grid-cols-2 gap-3">
        {schemas.map(s => (
          <Card key={s.id} className="rounded-3xl">
            <CardContent className="p-5">
              <div className="flex justify-between mb-3"><div className="font-serif text-xl font-semibold capitalize">{s.category}</div>
                <Button variant="outline" size="sm" className="rounded-full" onClick={() => { setEditing(s); setOpen(true) }}><Edit3 className="w-3 h-3 mr-1" />Edit</Button>
              </div>
              <div className="space-y-1">
                {s.fields?.map(f => (
                  <div key={f.key} className="text-sm flex items-center gap-2">
                    <span className="font-medium">{f.label}</span>
                    <Badge variant="secondary" className="text-[10px]">{f.type}</Badge>
                    {f.variant && <Badge className="text-[10px] bg-accent">variant</Badge>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit schema · {editing?.category}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-3">
              {editing.fields?.map((f, i) => (
                <Card key={i} className="rounded-2xl">
                  <CardContent className="p-3 grid md:grid-cols-5 gap-2 items-end">
                    <div><Label className="text-xs">Key</Label><Input value={f.key} onChange={e => updateField(i, 'key', e.target.value)} className="rounded-lg mt-1 h-9" /></div>
                    <div><Label className="text-xs">Label</Label><Input value={f.label} onChange={e => updateField(i, 'label', e.target.value)} className="rounded-lg mt-1 h-9" /></div>
                    <div><Label className="text-xs">Type</Label>
                      <Select value={f.type} onValueChange={v => updateField(i, 'type', v)}><SelectTrigger className="rounded-lg mt-1 h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>{['text','number','select','color','checkbox','radio','multiselect','date','richtext'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div><Label className="text-xs">Options (comma)</Label><Input value={(f.options || []).join(',')} onChange={e => updateField(i, 'options', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} className="rounded-lg mt-1 h-9" /></div>
                    <div className="flex items-center gap-2"><Switch checked={f.variant} onCheckedChange={v => updateField(i, 'variant', v)} /><span className="text-xs">Variant</span><button onClick={() => removeField(i)}><Trash2 className="w-4 h-4 text-muted-foreground" /></button></div>
                  </CardContent>
                </Card>
              ))}
              <Button variant="outline" onClick={addField} className="rounded-full"><Plus className="w-3 h-3 mr-1" />Add field</Button>
              <Button onClick={save} className="w-full rounded-full">Save schema</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const load = () => api('/orders').then(setOrders)
  useEffect(() => { load() }, [])
  const filtered = orders.filter(o => (status === 'all' || o.status === status) && (!q || o.orderNumber?.toLowerCase().includes(q.toLowerCase()) || o.customer?.email?.toLowerCase().includes(q.toLowerCase())))
  const updateStatus = async (id, s) => { await api('/orders/' + id, { method: 'PUT', body: JSON.stringify({ status: s }) }); toast.success('Updated'); load() }
  const statusColor = { confirmed: 'bg-blue-500', processing: 'bg-amber-500', shipped: 'bg-purple-500', delivered: 'bg-emerald-500', cancelled: 'bg-red-500' }
  return (
    <div>
      <div className="flex justify-between mb-4 flex-wrap gap-2">
        <h1 className="font-serif text-3xl font-semibold">Orders ({filtered.length})</h1>
        <div className="flex gap-2">
          <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search order#" className="w-48 rounded-full" />
          <Select value={status} onValueChange={setStatus}><SelectTrigger className="w-36 rounded-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All</SelectItem>{['confirmed','processing','shipped','delivered','cancelled'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
        </div>
      </div>
      <Card className="rounded-3xl overflow-hidden">
        <div className="divide-y divide-border">
          {filtered.length === 0 && <div className="p-8 text-center text-muted-foreground">No orders</div>}
          {filtered.map(o => (
            <div key={o.id} className="p-4 flex flex-wrap items-center gap-3">
              <div className="font-mono text-xs bg-secondary px-2 py-1 rounded-lg">{o.orderNumber}</div>
              <Badge className={`${statusColor[o.status] || 'bg-gray-500'} text-white capitalize text-[10px]`}>{o.status}</Badge>
              <div className="flex-1 min-w-[200px]"><div className="font-medium text-sm">{o.customer?.name}</div><div className="text-xs text-muted-foreground">{o.customer?.email} · {o.items?.length} items</div></div>
              <div className="font-semibold">{money(o.total)}</div>
              <Select value={o.status} onValueChange={v => updateStatus(o.id, v)}>
                <SelectTrigger className="w-36 rounded-full"><SelectValue /></SelectTrigger>
                <SelectContent>{['confirmed','processing','shipped','delivered','cancelled'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
              <Button size="sm" variant="outline" className="rounded-full" onClick={() => window.open('/api/orders/' + o.id + '/invoice#print', '_blank')}><FileText className="w-3 h-3 mr-1" />Invoice</Button>
              <Button size="sm" variant="outline" className="rounded-full" onClick={() => window.open('/api/orders/' + o.id + '/label', '_blank')}><Package className="w-3 h-3 mr-1" />Label</Button>
              <Button size="sm" variant="outline" className="rounded-full" onClick={() => window.open('/api/orders/' + o.id + '/packing-slip', '_blank')}><ClipboardList className="w-3 h-3 mr-1" />Packing</Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function AdminAnalytics() {
  const [data, setData] = useState(null)
  useEffect(() => { api('/admin/analytics').then(setData).catch(() => {}) }, [])
  if (!data) return <div>Loading…</div>
  const COLORS = ['#f97316', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6']
  const kpis = [
    { label: 'Revenue', value: money(data.revenue), color: 'bg-emerald-500' },
    { label: 'Orders', value: data.orderCount, color: 'bg-blue-500' },
    { label: 'AOV', value: money(data.aov), color: 'bg-amber-500' },
    { label: 'Conversion', value: data.conversionRate + '%', color: 'bg-rose-500' },
    { label: 'Return Rate', value: data.returnRate + '%', color: 'bg-purple-500' },
    { label: 'Stock Value', value: money(data.stockValue), color: 'bg-indigo-500' },
  ]
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold">Analytics</h1>
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        {kpis.map((k, i) => (
          <Card key={i} className="rounded-3xl"><CardContent className="p-4">
            <div className={`w-8 h-8 rounded-xl ${k.color} mb-2`} />
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{k.label}</div>
            <div className="font-serif text-xl font-semibold mt-0.5">{k.value}</div>
          </CardContent></Card>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="rounded-3xl"><CardContent className="p-6">
          <h3 className="font-serif text-xl font-semibold mb-4">Visitor Traffic (14 days)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data.visitors}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={10} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} />
              <RTooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }} />
              <Line type="monotone" dataKey="visitors" stroke="#f97316" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="sessions" stroke="#0ea5e9" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent></Card>
        <Card className="rounded-3xl"><CardContent className="p-6">
          <h3 className="font-serif text-xl font-semibold mb-4">Monthly Revenue</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={10} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} />
              <RTooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }} />
              <Bar dataKey="revenue" fill="hsl(var(--accent))" radius={[8,8,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent></Card>
        <Card className="rounded-3xl"><CardContent className="p-6">
          <h3 className="font-serif text-xl font-semibold mb-4">Top Products</h3>
          <div className="space-y-2">{data.topProducts.slice(0, 8).map((p, i) => (
            <div key={p.name} className="flex items-center gap-3 text-sm">
              <div className="w-6 text-muted-foreground text-xs">#{i+1}</div>
              <div className="flex-1 line-clamp-1">{p.name}</div>
              <div className="font-semibold">{money(p.revenue)}</div>
            </div>
          ))}</div>
        </CardContent></Card>
        <Card className="rounded-3xl"><CardContent className="p-6">
          <h3 className="font-serif text-xl font-semibold mb-4">Customer Growth</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data.customerGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={10} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} />
              <RTooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }} />
              <Line type="monotone" dataKey="customers" stroke="#10b981" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent></Card>
      </div>
    </div>
  )
}

function AdminReturns() {
  const [list, setList] = useState([])
  const load = () => api('/returns').then(setList)
  useEffect(() => { load() }, [])
  const update = async (id, status) => { await api('/returns/' + id, { method: 'PUT', body: JSON.stringify({ status }) }); toast.success('Updated'); load() }
  return (
    <div>
      <h1 className="font-serif text-3xl font-semibold mb-4">Returns ({list.length})</h1>
      <Card className="rounded-3xl overflow-hidden">
        <div className="divide-y divide-border">
          {list.length === 0 && <div className="p-8 text-center text-muted-foreground">No return requests</div>}
          {list.map(r => (
            <div key={r.id} className="p-4 flex flex-wrap items-center gap-3">
              <div className="font-mono text-xs bg-secondary px-2 py-1 rounded-lg">{r.orderId.slice(0, 8)}</div>
              <div className="flex-1 min-w-[200px]"><div className="text-sm">{r.reason}</div><div className="text-xs text-muted-foreground">Refund: {money(r.refundAmount)}</div></div>
              <Select value={r.status} onValueChange={v => update(r.id, v)}>
                <SelectTrigger className="w-36 rounded-full"><SelectValue /></SelectTrigger>
                <SelectContent>{['requested','approved','received','refunded','rejected'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function _AdminCustomersOld_deprecated() { return null }

function AdminReviews() {
  const [list, setList] = useState([])
  const load = () => api('/reviews?status=all').then(setList)
  useEffect(() => { load() }, [])
  const update = async (id, status) => { await api('/reviews/' + id, { method: 'PUT', body: JSON.stringify({ status }) }); load() }
  const del = async (id) => { if (!confirm('Delete?')) return; await api('/reviews/' + id, { method: 'DELETE' }); load() }
  return (
    <div>
      <h1 className="font-serif text-3xl font-semibold mb-4">Reviews ({list.length})</h1>
      <div className="space-y-3">
        {list.map(r => (
          <Card key={r.id} className="rounded-3xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex gap-0.5">{[1,2,3,4,5].map(i => <Star key={i} className={`w-3 h-3 ${i <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />)}</div>
                <div className="text-sm font-medium">{r.title}</div>
                <Badge variant={r.status === 'approved' ? 'default' : 'secondary'} className="text-[10px]">{r.status}</Badge>
                <div className="text-xs text-muted-foreground ml-auto">{r.userName} · Product {r.productId}</div>
              </div>
              <div className="text-sm text-muted-foreground mb-2">{r.text}</div>
              <div className="flex gap-2">
                {r.status !== 'approved' && <Button size="sm" variant="outline" className="rounded-full" onClick={() => update(r.id, 'approved')}>Approve</Button>}
                {r.status !== 'rejected' && <Button size="sm" variant="outline" className="rounded-full" onClick={() => update(r.id, 'rejected')}>Reject</Button>}
                <Button size="sm" variant="ghost" className="rounded-full" onClick={() => del(r.id)}><Trash2 className="w-3 h-3" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function AdminCoupons() {
  const [list, setList] = useState([])
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const load = () => api('/coupons').then(setList)
  useEffect(() => { load() }, [])
  useEffect(() => { if (editing) setForm(editing); else setForm({ code: '', type: 'percent', value: 10, minCart: 0, active: true, description: '', usageLimit: 1000 }) }, [editing, open])
  const save = async () => {
    try { if (editing) await api('/coupons/' + editing.id, { method: 'PUT', body: JSON.stringify(form) }); else await api('/coupons', { method: 'POST', body: JSON.stringify(form) }); toast.success('Saved'); load(); setOpen(false) } catch (e) { toast.error(e.message) }
  }
  const del = async (id) => { if (!confirm('Delete?')) return; await api('/coupons/' + id, { method: 'DELETE' }); load() }
  return (
    <div>
      <div className="flex justify-between mb-4"><h1 className="font-serif text-3xl font-semibold">Coupons ({list.length})</h1><Button className="rounded-full" onClick={() => { setEditing(null); setOpen(true) }}><Plus className="w-4 h-4 mr-2" />Add</Button></div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map(c => (
          <Card key={c.id} className="rounded-3xl border-dashed">
            <CardContent className="p-5">
              <div className="flex justify-between mb-2"><div className="font-mono font-bold">{c.code}</div>
                <div className="flex gap-1"><Switch checked={c.active} onCheckedChange={async v => { await api('/coupons/' + c.id, { method: 'PUT', body: JSON.stringify({ active: v }) }); load() }} /></div>
              </div>
              <div className="font-serif text-2xl font-semibold">{c.type === 'percent' ? c.value + '%' : '$' + c.value}<span className="text-xs text-muted-foreground ml-1">off</span></div>
              <div className="text-xs text-muted-foreground mt-1">{c.description}</div>
              <div className="text-xs text-muted-foreground mt-1">Min ${c.minCart} · Used {c.used}/{c.usageLimit}</div>
              <div className="flex gap-1 mt-3"><Button size="sm" variant="outline" className="rounded-full" onClick={() => { setEditing(c); setOpen(true) }}>Edit</Button><Button size="sm" variant="ghost" onClick={() => del(c.id)}><Trash2 className="w-3 h-3" /></Button></div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} coupon</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Code</Label><Input value={form.code || ''} onChange={e => setForm({...form, code: e.target.value.toUpperCase()})} className="rounded-xl mt-1 font-mono" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Type</Label>
                <Select value={form.type} onValueChange={v => setForm({...form, type: v})}><SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="percent">Percent</SelectItem><SelectItem value="flat">Flat amount</SelectItem></SelectContent></Select>
              </div>
              <div><Label>Value</Label><Input type="number" value={form.value || 0} onChange={e => setForm({...form, value: +e.target.value})} className="rounded-xl mt-1" /></div>
              <div><Label>Min cart</Label><Input type="number" value={form.minCart || 0} onChange={e => setForm({...form, minCart: +e.target.value})} className="rounded-xl mt-1" /></div>
              <div><Label>Usage limit</Label><Input type="number" value={form.usageLimit || 0} onChange={e => setForm({...form, usageLimit: +e.target.value})} className="rounded-xl mt-1" /></div>
            </div>
            <div><Label>Description</Label><Input value={form.description || ''} onChange={e => setForm({...form, description: e.target.value})} className="rounded-xl mt-1" /></div>
            <label className="flex items-center gap-2 text-sm"><Switch checked={form.active} onCheckedChange={v => setForm({...form, active: v})} />Active</label>
            <Button onClick={save} className="w-full rounded-full">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function AdminBanners() {
  const [list, setList] = useState([])
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const load = () => api('/banners').then(setList)
  useEffect(() => { load() }, [])
  useEffect(() => { if (editing) setForm(editing); else setForm({ title: '', subtitle: '', image: '', cta: '', link: 'shop', position: 'hero', active: true, order: 1 }) }, [editing, open])
  const save = async () => {
    try { if (editing) await api('/banners/' + editing.id, { method: 'PUT', body: JSON.stringify(form) }); else await api('/banners', { method: 'POST', body: JSON.stringify(form) }); toast.success('Saved'); load(); setOpen(false) } catch (e) { toast.error(e.message) }
  }
  return (
    <div>
      <div className="flex justify-between mb-4"><h1 className="font-serif text-3xl font-semibold">Banners</h1><Button className="rounded-full" onClick={() => { setEditing(null); setOpen(true) }}><Plus className="w-4 h-4 mr-2" />Add</Button></div>
      <div className="grid md:grid-cols-2 gap-3">
        {list.map(b => (
          <Card key={b.id} className="rounded-3xl overflow-hidden">
            <div className="aspect-[16/9] bg-secondary overflow-hidden"><img src={b.image} className="w-full h-full object-cover" /></div>
            <CardContent className="p-4">
              <div className="flex justify-between mb-1"><div className="font-medium">{b.title}</div><Badge className="capitalize">{b.position}</Badge></div>
              <div className="text-xs text-muted-foreground mb-2">{b.subtitle}</div>
              <div className="flex gap-2"><Button size="sm" variant="outline" className="rounded-full" onClick={() => { setEditing(b); setOpen(true) }}>Edit</Button><Button size="sm" variant="ghost" onClick={async () => { await api('/banners/' + b.id, { method: 'DELETE' }); load() }}><Trash2 className="w-3 h-3" /></Button></div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} banner</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Title</Label><Input value={form.title || ''} onChange={e => setForm({...form, title: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Subtitle</Label><Input value={form.subtitle || ''} onChange={e => setForm({...form, subtitle: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Image URL</Label><Input value={form.image || ''} onChange={e => setForm({...form, image: e.target.value})} className="rounded-xl mt-1" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>CTA text</Label><Input value={form.cta || ''} onChange={e => setForm({...form, cta: e.target.value})} className="rounded-xl mt-1" /></div>
              <div><Label>Link</Label><Input value={form.link || ''} onChange={e => setForm({...form, link: e.target.value})} className="rounded-xl mt-1" placeholder="shop or shop?category=fashion" /></div>
              <div><Label>Position</Label><Select value={form.position} onValueChange={v => setForm({...form, position: v})}><SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="hero">Hero</SelectItem><SelectItem value="promo">Promo</SelectItem></SelectContent></Select></div>
              <div><Label>Order</Label><Input type="number" value={form.order || 1} onChange={e => setForm({...form, order: +e.target.value})} className="rounded-xl mt-1" /></div>
            </div>
            <label className="flex items-center gap-2 text-sm"><Switch checked={form.active} onCheckedChange={v => setForm({...form, active: v})} />Active</label>
            <Button onClick={save} className="w-full rounded-full">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function AdminHomepage() {
  const [cfg, setCfg] = useState({ sections: [] })
  useEffect(() => { api('/config/homepage').then(setCfg) }, [])
  const toggle = (key) => setCfg(c => ({ ...c, sections: c.sections.map(s => s.key === key ? { ...s, enabled: !s.enabled } : s) }))
  const move = (i, dir) => setCfg(c => {
    const arr = [...c.sections].sort((a, b) => a.order - b.order)
    const j = i + dir; if (j < 0 || j >= arr.length) return c
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
    return { ...c, sections: arr.map((s, k) => ({ ...s, order: k + 1 })) }
  })
  const save = async () => { await api('/config/homepage', { method: 'PUT', body: JSON.stringify(cfg) }); toast.success('Homepage saved') }
  const sorted = [...(cfg.sections || [])].sort((a, b) => a.order - b.order)
  return (
    <div>
      <div className="flex justify-between mb-4"><h1 className="font-serif text-3xl font-semibold">Homepage Builder</h1><Button onClick={save} className="rounded-full"><Check className="w-4 h-4 mr-2" />Save</Button></div>
      <p className="text-sm text-muted-foreground mb-4">Drag or use arrows to reorder. Toggle to enable/disable homepage sections.</p>
      <div className="space-y-2">
        {sorted.map((s, i) => (
          <Card key={s.key} className="rounded-2xl">
            <CardContent className="p-3 flex items-center gap-3">
              <div className="flex flex-col">
                <button onClick={() => move(i, -1)} disabled={i === 0} className="disabled:opacity-30"><ChevronDown className="w-3 h-3 rotate-180" /></button>
                <button onClick={() => move(i, 1)} disabled={i === sorted.length - 1} className="disabled:opacity-30"><ChevronDown className="w-3 h-3" /></button>
              </div>
              <div className="font-mono text-xs bg-secondary px-2 py-0.5 rounded">{i + 1}</div>
              <div className="flex-1 font-medium capitalize">{s.key.replace(/([A-Z])/g, ' $1')}</div>
              <Switch checked={s.enabled} onCheckedChange={() => toggle(s.key)} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function AdminPages() {
  const [list, setList] = useState([])
  const [editing, setEditing] = useState(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({})
  const load = () => api('/pages').then(setList)
  useEffect(() => { load() }, [])
  useEffect(() => { if (editing) setForm(editing); else setForm({ slug: '', title: '', content: '' }) }, [editing, open])
  const save = async () => {
    try { if (editing) await api('/pages/' + editing.id, { method: 'PUT', body: JSON.stringify(form) }); else await api('/pages', { method: 'POST', body: JSON.stringify(form) }); toast.success('Saved'); load(); setOpen(false) } catch (e) { toast.error(e.message) }
  }
  return (
    <div>
      <div className="flex justify-between mb-4"><h1 className="font-serif text-3xl font-semibold">CMS Pages ({list.length})</h1><Button className="rounded-full" onClick={() => { setEditing(null); setOpen(true) }}><Plus className="w-4 h-4 mr-2" />New page</Button></div>
      <Card className="rounded-3xl overflow-hidden"><div className="divide-y divide-border">
        {list.map(p => (
          <div key={p.id} className="p-4 flex items-center gap-3">
            <FileText className="w-5 h-5 text-muted-foreground" />
            <div className="flex-1"><div className="font-medium">{p.title}</div><div className="text-xs text-muted-foreground">/{p.slug}</div></div>
            <Button variant="outline" size="sm" className="rounded-full" onClick={() => { setEditing(p); setOpen(true) }}><Edit3 className="w-3 h-3 mr-1" />Edit</Button>
            <button onClick={async () => { if (!confirm('Delete?')) return; await api('/pages/' + p.id, { method: 'DELETE' }); load() }}><Trash2 className="w-4 h-4 text-muted-foreground" /></button>
          </div>
        ))}
      </div></Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} page</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Slug</Label><Input value={form.slug || ''} onChange={e => setForm({...form, slug: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Title</Label><Input value={form.title || ''} onChange={e => setForm({...form, title: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Content</Label><Textarea value={form.content || ''} onChange={e => setForm({...form, content: e.target.value})} rows={16} className="rounded-xl mt-1 font-mono text-sm" /></div>
            <Button onClick={save} className="w-full rounded-full">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function AdminFAQs() {
  const [list, setList] = useState([])
  const [editing, setEditing] = useState(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({})
  const load = () => api('/faqs').then(setList)
  useEffect(() => { load() }, [])
  useEffect(() => { if (editing) setForm(editing); else setForm({ question: '', answer: '', category: 'General', order: 1 }) }, [editing, open])
  const save = async () => {
    try { if (editing) await api('/faqs/' + editing.id, { method: 'PUT', body: JSON.stringify(form) }); else await api('/faqs', { method: 'POST', body: JSON.stringify(form) }); toast.success('Saved'); load(); setOpen(false) } catch (e) { toast.error(e.message) }
  }
  return (
    <div>
      <div className="flex justify-between mb-4"><h1 className="font-serif text-3xl font-semibold">FAQs ({list.length})</h1><Button className="rounded-full" onClick={() => { setEditing(null); setOpen(true) }}><Plus className="w-4 h-4 mr-2" />Add</Button></div>
      <div className="space-y-2">
        {list.map(f => (
          <Card key={f.id} className="rounded-2xl">
            <CardContent className="p-3 flex items-center gap-3">
              <div className="flex-1"><div className="font-medium text-sm">{f.question}</div><div className="text-xs text-muted-foreground line-clamp-1">{f.answer}</div></div>
              <Badge variant="secondary">{f.category}</Badge>
              <button onClick={() => { setEditing(f); setOpen(true) }}><Edit3 className="w-4 h-4 text-muted-foreground" /></button>
              <button onClick={async () => { await api('/faqs/' + f.id, { method: 'DELETE' }); load() }}><Trash2 className="w-4 h-4 text-muted-foreground" /></button>
            </CardContent>
          </Card>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} FAQ</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Category</Label><Input value={form.category || ''} onChange={e => setForm({...form, category: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Question</Label><Input value={form.question || ''} onChange={e => setForm({...form, question: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Answer</Label><Textarea value={form.answer || ''} onChange={e => setForm({...form, answer: e.target.value})} rows={4} className="rounded-xl mt-1" /></div>
            <Button onClick={save} className="w-full rounded-full">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function AdminBlogs() {
  const [list, setList] = useState([])
  const [editing, setEditing] = useState(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({})
  const load = () => api('/blogs').then(setList)
  useEffect(() => { load() }, [])
  useEffect(() => { if (editing) setForm(editing); else setForm({ slug: '', title: '', excerpt: '', cover: '', content: '', author: 'Aurora Team', tags: [] }) }, [editing, open])
  const save = async () => {
    try { const p = { ...form, tags: typeof form.tags === 'string' ? form.tags.split(',').map(s => s.trim()) : form.tags }
      if (editing) await api('/blogs/' + editing.id, { method: 'PUT', body: JSON.stringify(p) }); else await api('/blogs', { method: 'POST', body: JSON.stringify(p) })
      toast.success('Saved'); load(); setOpen(false)
    } catch (e) { toast.error(e.message) }
  }
  return (
    <div>
      <div className="flex justify-between mb-4"><h1 className="font-serif text-3xl font-semibold">Blog Posts ({list.length})</h1><Button className="rounded-full" onClick={() => { setEditing(null); setOpen(true) }}><Plus className="w-4 h-4 mr-2" />New post</Button></div>
      <div className="grid md:grid-cols-2 gap-3">
        {list.map(b => (
          <Card key={b.id} className="rounded-3xl overflow-hidden">
            <div className="aspect-[16/9] bg-secondary overflow-hidden"><img src={b.cover} className="w-full h-full object-cover" /></div>
            <CardContent className="p-4">
              <div className="font-medium">{b.title}</div>
              <div className="text-xs text-muted-foreground line-clamp-2 mt-1">{b.excerpt}</div>
              <div className="flex gap-2 mt-3"><Button size="sm" variant="outline" className="rounded-full" onClick={() => { setEditing(b); setOpen(true) }}>Edit</Button><Button size="sm" variant="ghost" onClick={async () => { await api('/blogs/' + b.id, { method: 'DELETE' }); load() }}><Trash2 className="w-3 h-3" /></Button></div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} post</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Slug</Label><Input value={form.slug || ''} onChange={e => setForm({...form, slug: e.target.value})} className="rounded-xl mt-1" /></div>
              <div><Label>Author</Label><Input value={form.author || ''} onChange={e => setForm({...form, author: e.target.value})} className="rounded-xl mt-1" /></div>
            </div>
            <div><Label>Title</Label><Input value={form.title || ''} onChange={e => setForm({...form, title: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Cover image URL</Label><Input value={form.cover || ''} onChange={e => setForm({...form, cover: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Tags (comma-separated)</Label><Input value={Array.isArray(form.tags) ? form.tags.join(', ') : form.tags || ''} onChange={e => setForm({...form, tags: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Excerpt</Label><Textarea value={form.excerpt || ''} onChange={e => setForm({...form, excerpt: e.target.value})} rows={2} className="rounded-xl mt-1" /></div>
            <div><Label>Content</Label><Textarea value={form.content || ''} onChange={e => setForm({...form, content: e.target.value})} rows={12} className="rounded-xl mt-1" /></div>
            <Button onClick={save} className="w-full rounded-full">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function AdminSettings() {
  const [form, setForm] = useState({})
  useEffect(() => { api('/config/site').then(setForm) }, [])
  const save = async () => { await api('/config/site', { method: 'PUT', body: JSON.stringify(form) }); toast.success('Settings saved · Frontend will refresh within 15s'); }
  return (
    <div>
      <div className="flex justify-between mb-4"><h1 className="font-serif text-3xl font-semibold">Site Settings</h1><Button onClick={save} className="rounded-full"><Check className="w-4 h-4 mr-2" />Save</Button></div>
      <p className="text-sm text-muted-foreground mb-4">Changes here propagate to the entire storefront (brand name, logo, currency, footer, announcement bar) within seconds.</p>
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="rounded-3xl"><CardContent className="p-6 space-y-3">
          <h3 className="font-medium">Brand Identity</h3>
          <div><Label>Brand Name</Label><Input value={form.brandName || ''} onChange={e => setForm({...form, brandName: e.target.value})} className="rounded-xl mt-1" /></div>
          <div><Label>Tagline</Label><Input value={form.tagline || ''} onChange={e => setForm({...form, tagline: e.target.value})} className="rounded-xl mt-1" /></div>
          <div><Label>Logo URL</Label><Input value={form.logo || ''} onChange={e => setForm({...form, logo: e.target.value})} className="rounded-xl mt-1" placeholder="https://…" />
            {form.logo && <img src={form.logo} className="mt-2 h-10 object-contain" />}
          </div>
          <div><Label>Favicon URL</Label><Input value={form.favicon || ''} onChange={e => setForm({...form, favicon: e.target.value})} className="rounded-xl mt-1" /></div>
        </CardContent></Card>
        <Card className="rounded-3xl"><CardContent className="p-6 space-y-3">
          <h3 className="font-medium">Announcement Bar</h3>
          <label className="flex items-center gap-2 text-sm"><Switch checked={form.announcementEnabled} onCheckedChange={v => setForm({...form, announcementEnabled: v})} />Show announcement bar</label>
          <div><Label>Text</Label><Textarea value={form.announcement || ''} onChange={e => setForm({...form, announcement: e.target.value})} rows={2} className="rounded-xl mt-1" /></div>
        </CardContent></Card>
        <Card className="rounded-3xl"><CardContent className="p-6 space-y-3">
          <h3 className="font-medium">Currency & Locale</h3>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Currency Code</Label><Input value={form.currency || ''} onChange={e => setForm({...form, currency: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Symbol</Label><Input value={form.currencySymbol || ''} onChange={e => setForm({...form, currencySymbol: e.target.value})} className="rounded-xl mt-1" /></div>
          </div>
          <div><Label>Locale (BCP-47)</Label><Input value={form.locale || 'en-IN'} onChange={e => setForm({...form, locale: e.target.value})} className="rounded-xl mt-1" /></div>
        </CardContent></Card>
        <Card className="rounded-3xl"><CardContent className="p-6 space-y-3">
          <h3 className="font-medium">Support</h3>
          <div><Label>Support Email</Label><Input value={form.supportEmail || ''} onChange={e => setForm({...form, supportEmail: e.target.value})} className="rounded-xl mt-1" /></div>
          <div><Label>Support Phone</Label><Input value={form.supportPhone || ''} onChange={e => setForm({...form, supportPhone: e.target.value})} className="rounded-xl mt-1" /></div>
          <div><Label>Address</Label><Textarea value={form.address || ''} onChange={e => setForm({...form, address: e.target.value})} rows={2} className="rounded-xl mt-1" /></div>
        </CardContent></Card>
        <Card className="rounded-3xl"><CardContent className="p-6 space-y-3">
          <h3 className="font-medium">Commerce</h3>
          <div><Label>Free shipping over</Label><Input type="number" value={form.freeShippingOver || 0} onChange={e => setForm({...form, freeShippingOver: +e.target.value})} className="rounded-xl mt-1" /></div>
          <div><Label>Tax rate (0-1, e.g. 0.18 for GST 18%)</Label><Input type="number" step="0.01" value={form.taxRate || 0} onChange={e => setForm({...form, taxRate: +e.target.value})} className="rounded-xl mt-1" /></div>
        </CardContent></Card>
        <Card className="rounded-3xl"><CardContent className="p-6 space-y-3">
          <h3 className="font-medium">Social Links</h3>
          {['instagram','twitter','facebook','pinterest','youtube','linkedin'].map(s => (
            <div key={s}><Label className="capitalize">{s}</Label><Input value={form.social?.[s] || ''} onChange={e => setForm({...form, social: { ...(form.social || {}), [s]: e.target.value }})} className="rounded-xl mt-1" placeholder="https://…" /></div>
          ))}
        </CardContent></Card>
      </div>
    </div>
  )
}

// ==================== FOOTER ====================
function Footer({ setRoute }) {
  const [settings, setSettings] = useState({})
  useEffect(() => { api('/config/site').then(setSettings).catch(() => {}) }, [])
  const brand = settings.brandName || 'Aurora'
  return (
    <footer className="bg-primary text-primary-foreground mt-20">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-16 grid md:grid-cols-5 gap-10">
        <div className="md:col-span-2">
          {settings.logo ? <img src={settings.logo} alt={brand} className="h-10 mb-3" /> : <div className="font-serif text-3xl font-bold mb-3">{brand}<span className="text-accent">.</span></div>}
          <p className="text-sm opacity-70 mb-4 max-w-sm">{settings.tagline || 'Thoughtfully curated premium products, delivered with care.'}</p>
          <div className="text-xs opacity-70 space-y-1">
            <div className="flex items-center gap-2"><Mail className="w-3 h-3" />{settings.supportEmail || 'help@aurora.shop'}</div>
            <div className="flex items-center gap-2"><Phone className="w-3 h-3" />{settings.supportPhone || '+91 98765 43210'}</div>
            {settings.address && <div className="opacity-70 text-xs mt-1">{settings.address}</div>}
          </div>
          <div className="flex gap-2 mt-4">
            {[
              { icon: Instagram, link: settings.social?.instagram },
              { icon: Twitter, link: settings.social?.twitter },
              { icon: Facebook, link: settings.social?.facebook },
            ].filter(s => s.link).map((s, i) => (
              <a key={i} href={s.link} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"><s.icon className="w-4 h-4" /></a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-4 text-sm">Shop</h4>
          <ul className="space-y-2 text-sm opacity-70">
            <li><button onClick={() => setRoute({ name: 'shop' })} className="hover:opacity-100">All Products</button></li>
            <li><button onClick={() => setRoute({ name: 'shop', tag: 'new' })} className="hover:opacity-100">New Arrivals</button></li>
            <li><button onClick={() => setRoute({ name: 'shop', tag: 'trending' })} className="hover:opacity-100">Trending</button></li>
            <li><button onClick={() => setRoute({ name: 'blog' })} className="hover:opacity-100">Journal</button></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4 text-sm">Company</h4>
          <ul className="space-y-2 text-sm opacity-70">
            <li><button onClick={() => setRoute({ name: 'page', slug: 'about' })} className="hover:opacity-100">About</button></li>
            <li><button onClick={() => setRoute({ name: 'page', slug: 'careers' })} className="hover:opacity-100">Careers</button></li>
            <li><button onClick={() => setRoute({ name: 'blog' })} className="hover:opacity-100">Blog</button></li>
            <li><button onClick={() => setRoute({ name: 'page', slug: 'contact' })} className="hover:opacity-100">Contact</button></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4 text-sm">Support</h4>
          <ul className="space-y-2 text-sm opacity-70">
            <li><button onClick={() => setRoute({ name: 'page', slug: 'help' })} className="hover:opacity-100">Help Center</button></li>
            <li><button onClick={() => setRoute({ name: 'page', slug: 'shipping' })} className="hover:opacity-100">Shipping</button></li>
            <li><button onClick={() => setRoute({ name: 'page', slug: 'returns' })} className="hover:opacity-100">Returns</button></li>
            <li><button onClick={() => setRoute({ name: 'page', slug: 'faq' })} className="hover:opacity-100">FAQ</button></li>
            <li><button onClick={() => setRoute({ name: 'page', slug: 'privacy' })} className="hover:opacity-100">Privacy</button></li>
            <li><button onClick={() => setRoute({ name: 'page', slug: 'terms' })} className="hover:opacity-100">Terms</button></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs opacity-60">© {new Date().getFullYear()} {brand}. Crafted with care.</div>
    </footer>
  )
}

export { AdminView, Footer }
