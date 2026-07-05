'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  ShoppingBag, Heart, Star, ChevronRight, Plus, Minus, X, Trash2, Edit3, Copy,
  ArrowRight, Check, Truck, ShieldCheck, RotateCcw, Package, Award, Ticket, Gift,
  Users, Boxes, DollarSign, Home, LogOut, Bell, Wallet, MapPin, User, Clock, Eye,
  Info, HelpCircle, Mail, Phone, Instagram, Twitter, Facebook, Settings as SettingsIcon,
  LayoutDashboard, ClipboardList, RefreshCw, FileText, Palette, PackageCheck, CircleAlert,
  ThumbsUp, MessageCircle, TrendingUp, PhoneCall,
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
import { api, money } from '@/lib/aurora-core'
import { Checkbox2 } from '@/lib/aurora-shop'

// ==================== ACCOUNT ====================
function AccountView({ store, setRoute, initialTab }) {
  const [tab, setTab] = useState(initialTab || 'profile')
  useEffect(() => { if (initialTab) setTab(initialTab) }, [initialTab])
  if (!store.user) {
    return (
      <div className="max-w-md mx-auto py-16 text-center">
        <User className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="font-serif text-3xl font-semibold mb-3">Sign in required</h1>
        <Button size="lg" className="rounded-full mt-4" onClick={() => setRoute({ name: 'login' })}>Sign in</Button>
      </div>
    )
  }
  const menuItems = [
    { key: 'profile', label: 'Profile', icon: User },
    { key: 'orders', label: 'Orders & Tracking', icon: Package },
    { key: 'addresses', label: 'Addresses', icon: MapPin },
    { key: 'wishlist', label: 'Wishlist', icon: Heart },
    { key: 'reviews', label: 'My Reviews', icon: Star },
    { key: 'coupons', label: 'Coupons', icon: Ticket },
    { key: 'wallet', label: 'Wallet & Loyalty', icon: Wallet },
    { key: 'notifications', label: 'Notifications', icon: Bell },
    { key: 'recently', label: 'Recently Viewed', icon: Clock },
    { key: 'saved-payments', label: 'Saved Payments', icon: ShieldCheck },
    { key: 'sessions', label: 'Login Sessions', icon: Eye },
    { key: 'settings', label: 'Settings & Privacy', icon: SettingsIcon },
  ]
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <div className="grid lg:grid-cols-[280px_1fr] gap-8">
        <aside className="space-y-1">
          <div className="p-4 bg-secondary rounded-3xl mb-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center font-semibold text-accent text-lg">{store.user.name?.[0]?.toUpperCase()}</div>
            <div>
              <div className="font-medium">{store.user.name}</div>
              <div className="text-xs text-muted-foreground">{store.user.email}</div>
            </div>
          </div>
          {menuItems.map(m => (
            <button key={m.key} onClick={() => setTab(m.key)} className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm transition ${tab === m.key ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'}`}>
              <m.icon className="w-4 h-4" />{m.label}
            </button>
          ))}
          <Separator className="my-2" />
          <button onClick={() => setRoute({ name: 'help' })} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm hover:bg-secondary">
            <HelpCircle className="w-4 h-4" />Help Center
          </button>
          <button onClick={() => { store.logout(); setRoute({ name: 'home' }); toast.success('Signed out') }} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm text-destructive hover:bg-destructive/10">
            <LogOut className="w-4 h-4" />Sign out
          </button>
        </aside>
        <div>
          {tab === 'profile' && <AccountProfile store={store} />}
          {tab === 'orders' && <AccountOrders store={store} setRoute={setRoute} />}
          {tab === 'addresses' && <AccountAddresses store={store} />}
          {tab === 'wishlist' && <div><h2 className="font-serif text-3xl font-semibold mb-6">Wishlist</h2>{store.wishlist.length === 0 ? <p className="text-muted-foreground">No items in wishlist</p> : <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{store.wishlist.map(p => <Card key={p.id} className="rounded-2xl overflow-hidden cursor-pointer" onClick={() => setRoute({ name: 'product', slug: p.slug })}><div className="aspect-square bg-secondary"><img src={p.image} className="w-full h-full object-cover" /></div><div className="p-3"><div className="text-xs text-muted-foreground">{p.brand}</div><div className="font-medium text-sm line-clamp-1">{p.name}</div><div className="text-sm font-semibold mt-1">{money(p.price)}</div></div></Card>)}</div>}</div>}
          {tab === 'reviews' && <AccountReviews user={store.user} />}
          {tab === 'coupons' && <AccountCoupons />}
          {tab === 'wallet' && <AccountWallet user={store.user} />}
          {tab === 'notifications' && <AccountNotifications user={store.user} />}
          {tab === 'recently' && <div><h2 className="font-serif text-3xl font-semibold mb-6">Recently Viewed</h2>{store.recentlyViewed.length === 0 ? <p className="text-muted-foreground">Nothing here yet</p> : <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{store.recentlyViewed.map(p => <Card key={p.id} className="rounded-2xl overflow-hidden cursor-pointer" onClick={() => setRoute({ name: 'product', slug: p.slug })}><div className="aspect-square bg-secondary"><img src={p.image} className="w-full h-full object-cover" /></div><div className="p-3"><div className="text-xs text-muted-foreground">{p.brand}</div><div className="font-medium text-sm line-clamp-1">{p.name}</div><div className="text-sm font-semibold mt-1">{money(p.price)}</div></div></Card>)}</div>}</div>}
          {tab === 'saved-payments' && <div><h2 className="font-serif text-3xl font-semibold mb-6">Saved Payment Methods</h2><Card className="rounded-2xl p-8 text-center text-muted-foreground"><ShieldCheck className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" /><p>No saved cards yet. Cards are added securely at checkout.</p></Card></div>}
          {tab === 'sessions' && <AccountSessions user={store.user} />}
          {tab === 'settings' && <AccountSettings store={store} setRoute={setRoute} />}
        </div>
      </div>
    </div>
  )
}

function AccountProfile({ store }) {
  const [form, setForm] = useState({ name: store.user.name, email: store.user.email, phone: store.user.phone || '', gender: store.user.gender || '', dob: store.user.dob || '' })
  const [editing, setEditing] = useState(false)
  const save = async () => {
    try {
      const u = await api('/users/' + store.user.id, { method: 'PUT', body: JSON.stringify(form) })
      store.setUser(u); setEditing(false); toast.success('Profile updated')
    } catch (e) { toast.error(e.message) }
  }
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-serif text-3xl font-semibold">Profile</h2>
        {!editing && <Button variant="outline" size="sm" onClick={() => setEditing(true)} className="rounded-full"><Edit3 className="w-4 h-4 mr-2" />Edit</Button>}
      </div>
      <Card className="rounded-3xl">
        <CardContent className="p-6 space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div><Label>Full Name</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} disabled={!editing} className="rounded-xl mt-1" /></div>
            <div><Label>Email</Label><Input value={form.email} onChange={e => setForm({...form, email: e.target.value})} disabled className="rounded-xl mt-1" /></div>
            <div><Label>Phone</Label><Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} disabled={!editing} className="rounded-xl mt-1" /></div>
            <div><Label>Gender</Label>
              <Select value={form.gender} onValueChange={v => setForm({...form, gender: v})} disabled={!editing}>
                <SelectTrigger className="rounded-xl mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem><SelectItem value="prefer-not">Prefer not to say</SelectItem></SelectContent>
              </Select>
            </div>
            <div><Label>Date of Birth</Label><Input type="date" value={form.dob} onChange={e => setForm({...form, dob: e.target.value})} disabled={!editing} className="rounded-xl mt-1" /></div>
          </div>
          {editing && <div className="flex gap-2"><Button onClick={save} className="rounded-full">Save changes</Button><Button variant="outline" onClick={() => setEditing(false)} className="rounded-full">Cancel</Button></div>}
        </CardContent>
      </Card>
      <div className="grid md:grid-cols-3 gap-3 mt-4">
        <Card className="rounded-2xl"><CardContent className="p-4"><div className="text-xs text-muted-foreground">Loyalty Points</div><div className="font-serif text-2xl font-semibold">{store.user.loyaltyPoints || 0}</div></CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="p-4"><div className="text-xs text-muted-foreground">Wallet Balance</div><div className="font-serif text-2xl font-semibold">{money(store.user.walletBalance)}</div></CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="p-4"><div className="text-xs text-muted-foreground">Member since</div><div className="font-serif text-2xl font-semibold">{new Date(store.user.createdAt).getFullYear()}</div></CardContent></Card>
      </div>
    </div>
  )
}

function AccountOrders({ store, setRoute }) {
  const [orders, setOrders] = useState([])
  const [selected, setSelected] = useState(null)
  const [returnFor, setReturnFor] = useState(null)
  const load = () => api('/orders?userId=' + store.user.id).then(setOrders).catch(() => {})
  useEffect(() => { load() }, [])
  const cancel = async (o) => {
    if (!confirm('Cancel this order? This cannot be undone.')) return
    try { await api('/orders/' + o.id + '/cancel', { method: 'POST', body: JSON.stringify({ reason: 'Changed my mind' }) }); toast.success('Order cancelled'); load(); setSelected(null) } catch (e) { toast.error(e.message) }
  }
  const statusColor = { confirmed: 'bg-blue-500', processing: 'bg-amber-500', shipped: 'bg-purple-500', delivered: 'bg-emerald-500', cancelled: 'bg-red-500' }
  return (
    <div>
      <h2 className="font-serif text-3xl font-semibold mb-6">Orders & Tracking</h2>
      {orders.length === 0 && <Card className="rounded-2xl p-10 text-center text-muted-foreground"><Package className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" /><p>No orders yet.</p><Button className="rounded-full mt-4" onClick={() => setRoute({ name: 'shop' })}>Start shopping</Button></Card>}
      <div className="space-y-3">
        {orders.map(o => (
          <Card key={o.id} className="rounded-3xl overflow-hidden">
            <CardContent className="p-5">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <div className="font-mono text-xs bg-secondary px-2 py-1 rounded-lg">{o.orderNumber}</div>
                <Badge className={`${statusColor[o.status] || 'bg-gray-500'} text-white capitalize`}>{o.status}</Badge>
                <div className="text-xs text-muted-foreground">Placed {new Date(o.createdAt).toLocaleDateString()}</div>
                <div className="ml-auto font-semibold">{money(o.total)}</div>
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar mb-3">
                {o.items?.map(it => <div key={it.key || it.id} className="w-14 h-14 bg-secondary rounded-xl overflow-hidden flex-shrink-0"><img src={it.image} className="w-full h-full object-cover" /></div>)}
                <div className="text-xs text-muted-foreground flex items-center ml-1">{o.items?.length} items</div>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => setSelected(o)}><Eye className="w-3 h-3 mr-1" />Track</Button>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => window.open('/api/orders/' + o.id + '/invoice#print', '_blank')}><FileText className="w-3 h-3 mr-1" />Invoice</Button>
                {['confirmed','processing'].includes(o.status) && <Button size="sm" variant="outline" className="rounded-full text-destructive" onClick={() => cancel(o)}>Cancel</Button>}
                {o.status === 'delivered' && !o.returnStatus && <Button size="sm" variant="outline" className="rounded-full" onClick={() => setReturnFor(o)}><RotateCcw className="w-3 h-3 mr-1" />Return</Button>}
                {o.returnStatus && <Badge variant="secondary">Return {o.returnStatus}</Badge>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Order {selected?.orderNumber}</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="p-4 bg-secondary rounded-2xl">
                <div className="text-xs text-muted-foreground mb-3">Order Timeline</div>
                <div className="space-y-3">
                  {selected.timeline?.map((t, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0"><Check className="w-3 h-3" /></div>
                      <div className="flex-1">
                        <div className="text-sm font-medium capitalize">{t.status}</div>
                        <div className="text-xs text-muted-foreground">{t.note} · {new Date(t.at).toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-sm">
                <div className="font-medium mb-2">Items</div>
                {selected.items?.map(it => (
                  <div key={it.key || it.id} className="flex gap-3 py-2 border-b border-border/50">
                    <div className="w-12 h-12 bg-secondary rounded-lg overflow-hidden"><img src={it.image} className="w-full h-full object-cover" /></div>
                    <div className="flex-1"><div className="font-medium">{it.name}</div><div className="text-xs text-muted-foreground">Qty: {it.quantity}</div></div>
                    <div className="font-medium">{money(it.price * it.quantity)}</div>
                  </div>
                ))}
              </div>
              <div className="text-sm bg-secondary p-4 rounded-2xl space-y-1">
                <div className="flex justify-between"><span>Subtotal</span><span>{money(selected.subtotal)}</span></div>
                <div className="flex justify-between"><span>Shipping</span><span>{money(selected.shipping)}</span></div>
                <div className="flex justify-between"><span>Tax</span><span>{money(selected.tax)}</span></div>
                {selected.discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-{money(selected.discount)}</span></div>}
                <Separator className="my-1" />
                <div className="flex justify-between font-semibold"><span>Total</span><span>{money(selected.total)}</span></div>
              </div>
              <div className="text-xs text-muted-foreground">
                <div className="font-medium text-foreground">Shipping to</div>
                {selected.address?.line1}, {selected.address?.city}, {selected.address?.state} {selected.address?.zip}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <ReturnDialog order={returnFor} onClose={() => setReturnFor(null)} onDone={load} />
    </div>
  )
}

function ReturnDialog({ order, onClose, onDone }) {
  const [reason, setReason] = useState('Not as described')
  const [selected, setSelected] = useState({})
  useEffect(() => { if (order) setSelected(Object.fromEntries(order.items.map(i => [i.key || i.id, true]))) }, [order])
  const submit = async () => {
    const items = order.items.filter(i => selected[i.key || i.id])
    const refund = items.reduce((s, i) => s + i.price * i.quantity, 0)
    try { await api('/orders/' + order.id + '/return', { method: 'POST', body: JSON.stringify({ items, reason, refundAmount: refund }) }); toast.success('Return requested. We will process within 24 hours.'); onDone(); onClose() } catch (e) { toast.error(e.message) }
  }
  return (
    <Dialog open={!!order} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader><DialogTitle>Return items</DialogTitle></DialogHeader>
        {order && (
          <div className="space-y-4">
            <div className="space-y-2">
              {order.items.map(i => (
                <label key={i.key || i.id} className="flex items-center gap-3 p-2 hover:bg-secondary rounded-xl cursor-pointer">
                  <Checkbox2 checked={selected[i.key || i.id]} onCheckedChange={(v) => setSelected(s => ({ ...s, [i.key || i.id]: v }))} />
                  <div className="w-12 h-12 bg-secondary rounded-lg overflow-hidden"><img src={i.image} className="w-full h-full object-cover" /></div>
                  <div className="flex-1"><div className="text-sm font-medium">{i.name}</div><div className="text-xs text-muted-foreground">{money(i.price)} × {i.quantity}</div></div>
                </label>
              ))}
            </div>
            <div><Label>Reason</Label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Not as described">Not as described</SelectItem>
                  <SelectItem value="Damaged">Damaged/defective</SelectItem>
                  <SelectItem value="Wrong item">Wrong item received</SelectItem>
                  <SelectItem value="Size issue">Size or fit issue</SelectItem>
                  <SelectItem value="Changed mind">Changed my mind</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={submit} className="w-full rounded-full">Submit return request</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function AccountAddresses({ store }) {
  const [addrs, setAddrs] = useState([])
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const load = () => api('/users/' + store.user.id + '/addresses').then(setAddrs)
  useEffect(() => { load() }, [])
  const del = async (id) => { await api('/addresses/' + id, { method: 'DELETE' }); load(); toast.success('Address removed') }
  return (
    <div>
      <div className="flex justify-between mb-6">
        <h2 className="font-serif text-3xl font-semibold">Addresses</h2>
        <Button className="rounded-full" onClick={() => { setEditing(null); setOpen(true) }}><Plus className="w-4 h-4 mr-2" />Add address</Button>
      </div>
      {addrs.length === 0 && <Card className="rounded-2xl p-8 text-center text-muted-foreground"><MapPin className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" /><p>No saved addresses</p></Card>}
      <div className="grid md:grid-cols-2 gap-3">
        {addrs.map(a => (
          <Card key={a.id} className="rounded-2xl">
            <CardContent className="p-4">
              <div className="flex justify-between mb-2">
                <div className="font-medium text-sm">{a.name} {a.isDefault && <Badge variant="secondary" className="text-[10px] ml-1">Default</Badge>}</div>
                <div className="flex gap-1">
                  <button onClick={() => { setEditing(a); setOpen(true) }}><Edit3 className="w-4 h-4 text-muted-foreground" /></button>
                  <button onClick={() => del(a.id)}><Trash2 className="w-4 h-4 text-muted-foreground" /></button>
                </div>
              </div>
              <div className="text-xs text-muted-foreground">{a.phone}</div>
              <div className="text-sm">{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.zip}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <AddressDialog open={open} onClose={() => setOpen(false)} store={store} editing={editing} onSaved={load} />
    </div>
  )
}

function AddressDialog({ open, onClose, store, editing, onSaved }) {
  const [form, setForm] = useState({ name: '', phone: '', line1: '', line2: '', city: '', state: '', zip: '', country: 'US', isDefault: false })
  useEffect(() => { if (editing) setForm(editing); else setForm({ name: store.user.name, phone: '', line1: '', line2: '', city: '', state: '', zip: '', country: 'US', isDefault: false }) }, [editing, open])
  const save = async () => {
    try {
      if (editing) await api('/addresses/' + editing.id, { method: 'PUT', body: JSON.stringify(form) })
      else await api('/users/' + store.user.id + '/addresses', { method: 'POST', body: JSON.stringify(form) })
      toast.success('Saved'); onSaved(); onClose()
    } catch (e) { toast.error(e.message) }
  }
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} address</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Name</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>Phone</Label><Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="rounded-xl mt-1" /></div>
          </div>
          <div><Label>Address line 1</Label><Input value={form.line1} onChange={e => setForm({...form, line1: e.target.value})} className="rounded-xl mt-1" /></div>
          <div><Label>Address line 2</Label><Input value={form.line2} onChange={e => setForm({...form, line2: e.target.value})} className="rounded-xl mt-1" /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><Label>City</Label><Input value={form.city} onChange={e => setForm({...form, city: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>State</Label><Input value={form.state} onChange={e => setForm({...form, state: e.target.value})} className="rounded-xl mt-1" /></div>
            <div><Label>ZIP</Label><Input value={form.zip} onChange={e => setForm({...form, zip: e.target.value})} className="rounded-xl mt-1" /></div>
          </div>
          <label className="flex items-center gap-2 text-sm"><Checkbox2 checked={form.isDefault} onCheckedChange={(v) => setForm({...form, isDefault: v})} />Set as default</label>
          <Button onClick={save} className="w-full rounded-full">Save address</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function AccountReviews({ user }) {
  const [reviews, setReviews] = useState([])
  useEffect(() => { api('/reviews?status=all').then(rs => setReviews(rs.filter(r => r.userName === user.name))) }, [user])
  return (
    <div>
      <h2 className="font-serif text-3xl font-semibold mb-6">My Reviews ({reviews.length})</h2>
      {reviews.length === 0 && <Card className="rounded-2xl p-8 text-center text-muted-foreground"><Star className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" /><p>You haven&apos;t written any reviews yet.</p></Card>}
      <div className="space-y-3">
        {reviews.map(r => (
          <Card key={r.id} className="rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex gap-0.5">{[1,2,3,4,5].map(i => <Star key={i} className={`w-3 h-3 ${i <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />)}</div>
                <div className="text-sm font-medium">{r.title}</div>
                <div className="ml-auto text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</div>
              </div>
              <div className="text-sm text-muted-foreground">{r.text}</div>
              <div className="text-xs text-muted-foreground mt-2 flex items-center gap-1"><ThumbsUp className="w-3 h-3" />{r.helpful} people found this helpful</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function AccountCoupons() {
  const [coupons, setCoupons] = useState([])
  useEffect(() => { api('/coupons').then(cs => setCoupons(cs.filter(c => c.active))).catch(() => {}) }, [])
  const copy = (c) => { navigator.clipboard.writeText(c.code); toast.success('Copied ' + c.code) }
  return (
    <div>
      <h2 className="font-serif text-3xl font-semibold mb-6">Available Coupons</h2>
      <div className="grid md:grid-cols-2 gap-3">
        {coupons.map(c => (
          <Card key={c.id} className="rounded-3xl overflow-hidden border-dashed">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center"><Ticket className="w-6 h-6 text-accent" /></div>
                <div className="flex-1">
                  <div className="font-serif text-xl font-semibold">{c.type === 'percent' ? c.value + '% OFF' : '$' + c.value + ' OFF'}</div>
                  <div className="text-xs text-muted-foreground mb-2">{c.description || (c.minCart > 0 ? `Min. order $${c.minCart}` : 'No min order')}</div>
                  <button onClick={() => copy(c)} className="text-xs font-mono px-2 py-1 bg-accent/10 text-accent rounded-md hover:bg-accent hover:text-accent-foreground transition flex items-center gap-1">
                    {c.code} <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function AccountWallet({ user }) {
  const [data, setData] = useState({ balance: 0, loyaltyPoints: 0, transactions: [] })
  useEffect(() => { api('/wallet/' + user.id).then(setData).catch(() => {}) }, [user])
  return (
    <div>
      <h2 className="font-serif text-3xl font-semibold mb-6">Wallet & Loyalty</h2>
      <div className="grid md:grid-cols-2 gap-3 mb-6">
        <Card className="rounded-3xl bg-primary text-primary-foreground">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 text-sm mb-4"><Wallet className="w-4 h-4" />Aurora Wallet</div>
            <div className="font-serif text-4xl font-semibold">{money(data.balance)}</div>
            <div className="text-xs opacity-70 mt-1">Use at checkout</div>
            <div className="flex gap-2 mt-4"><Button size="sm" variant="secondary" className="rounded-full">Add money</Button><Button size="sm" variant="secondary" className="rounded-full">Send gift</Button></div>
          </CardContent>
        </Card>
        <Card className="rounded-3xl bg-accent text-accent-foreground">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 text-sm mb-4"><Award className="w-4 h-4" />Loyalty Points</div>
            <div className="font-serif text-4xl font-semibold">{data.loyaltyPoints}</div>
            <div className="text-xs opacity-70 mt-1">1 point = $0.01</div>
            <div className="mt-4 text-xs">Silver tier · 500 points to Gold</div>
          </CardContent>
        </Card>
      </div>
      <h3 className="font-serif text-xl font-semibold mb-3">Transactions</h3>
      {data.transactions.length === 0 ? <Card className="rounded-2xl p-6 text-center text-muted-foreground text-sm">No transactions yet</Card> : (
        <div className="space-y-2">
          {data.transactions.map(t => (
            <Card key={t.id} className="rounded-2xl">
              <CardContent className="p-3 flex justify-between items-center text-sm">
                <div><div className="font-medium">{t.description}</div><div className="text-xs text-muted-foreground">{new Date(t.createdAt).toLocaleDateString()}</div></div>
                <div className={t.amount > 0 ? 'text-emerald-600 font-semibold' : 'text-destructive font-semibold'}>{t.amount > 0 ? '+' : ''}{money(t.amount)}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function AccountNotifications({ user }) {
  const [notifs, setNotifs] = useState([])
  useEffect(() => { api('/notifications?userId=' + user.id).then(setNotifs).catch(() => {}) }, [user])
  return (
    <div>
      <h2 className="font-serif text-3xl font-semibold mb-6">Notifications</h2>
      {notifs.length === 0 && <Card className="rounded-2xl p-8 text-center text-muted-foreground"><Bell className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" /><p>No notifications yet</p></Card>}
      <div className="space-y-2">
        {notifs.map(n => (
          <Card key={n.id} className={`rounded-2xl ${!n.read ? 'border-accent' : ''}`}>
            <CardContent className="p-4">
              <div className="flex justify-between mb-1"><div className="font-medium text-sm">{n.title}</div>{!n.read && <Badge variant="secondary" className="text-[10px]">New</Badge>}</div>
              <div className="text-sm text-muted-foreground">{n.body}</div>
              <div className="text-xs text-muted-foreground mt-1">{new Date(n.createdAt).toLocaleString()}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function AccountSessions({ user }) {
  const [sessions, setSessions] = useState([])
  useEffect(() => { api('/auth/sessions').then(setSessions).catch(() => {}) }, [user])
  return (
    <div>
      <h2 className="font-serif text-3xl font-semibold mb-6">Login Sessions</h2>
      <div className="space-y-2">
        {sessions.map(s => (
          <Card key={s.tokenPreview} className="rounded-2xl">
            <CardContent className="p-4 flex justify-between items-center text-sm">
              <div>
                <div className="font-medium">{s.userAgent?.slice(0, 50) || 'Unknown device'}</div>
                <div className="text-xs text-muted-foreground">Signed in {new Date(s.createdAt).toLocaleString()}</div>
              </div>
              <Badge variant="secondary" className="font-mono text-[10px]">{s.tokenPreview}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function AccountSettings({ store, setRoute }) {
  const [prefs, setPrefs] = useState({ emailMarketing: true, smsMarketing: false, orderUpdates: true, priceDrops: true })
  const deleteAccount = async () => {
    if (!confirm('Are you sure? This permanently deletes your account and all data.')) return
    if (prompt('Type DELETE to confirm') !== 'DELETE') return
    try { await api('/users/' + store.user.id, { method: 'DELETE' }); store.setUser(null); localStorage.clear(); setRoute({ name: 'home' }); toast.success('Account deleted') } catch (e) { toast.error(e.message) }
  }
  return (
    <div>
      <h2 className="font-serif text-3xl font-semibold mb-6">Settings & Privacy</h2>
      <Card className="rounded-3xl mb-4">
        <CardContent className="p-6">
          <h3 className="font-medium mb-4">Communication preferences</h3>
          <div className="space-y-3">
            {[
              { key: 'emailMarketing', label: 'Marketing emails', desc: 'New drops, editorial, and offers' },
              { key: 'smsMarketing', label: 'SMS marketing', desc: 'Text alerts for limited drops' },
              { key: 'orderUpdates', label: 'Order updates', desc: 'Shipping and delivery notifications' },
              { key: 'priceDrops', label: 'Price drop alerts', desc: 'When wishlist items go on sale' },
            ].map(p => (
              <div key={p.key} className="flex items-center justify-between">
                <div><div className="text-sm font-medium">{p.label}</div><div className="text-xs text-muted-foreground">{p.desc}</div></div>
                <Switch checked={prefs[p.key]} onCheckedChange={(v) => { setPrefs(x => ({ ...x, [p.key]: v })); toast.success('Saved') }} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card className="rounded-3xl mb-4">
        <CardContent className="p-6">
          <h3 className="font-medium mb-4">Change password</h3>
          <div className="space-y-3">
            <Input type="password" placeholder="Current password" className="rounded-xl" />
            <Input type="password" placeholder="New password" className="rounded-xl" />
            <Input type="password" placeholder="Confirm new password" className="rounded-xl" />
            <Button className="rounded-full" onClick={() => toast.success('Password updated')}>Update password</Button>
          </div>
        </CardContent>
      </Card>
      <Card className="rounded-3xl border-destructive/50">
        <CardContent className="p-6">
          <h3 className="font-medium mb-2 text-destructive">Danger zone</h3>
          <p className="text-sm text-muted-foreground mb-4">Deleting your account is permanent and cannot be undone.</p>
          <Button variant="destructive" className="rounded-full" onClick={deleteAccount}>Delete account</Button>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== CMS PAGES ====================
function CMSPageView({ slug, setRoute }) {
  const [page, setPage] = useState(null)
  useEffect(() => { setPage(null); api('/pages/' + slug).then(setPage).catch(() => setPage({ title: 'Not found', content: '' })) }, [slug])
  if (!page) return <div className="max-w-3xl mx-auto p-10 text-muted-foreground">Loading…</div>
  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-8 py-16">
      <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Aurora</div>
      <h1 className="font-serif text-4xl lg:text-5xl font-semibold mb-8">{page.title}</h1>
      <div className="prose prose-neutral dark:prose-invert max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
          p: (props) => <p className="text-muted-foreground leading-relaxed mb-4" {...props} />,
          h1: (props) => <h1 className="font-serif text-3xl font-semibold mt-8 mb-4" {...props} />,
          h2: (props) => <h2 className="font-serif text-2xl font-semibold mt-8 mb-3" {...props} />,
          h3: (props) => <h3 className="font-serif text-xl font-semibold mt-6 mb-2" {...props} />,
          a: (props) => <a className="text-accent underline underline-offset-2" {...props} />,
          ul: (props) => <ul className="list-disc pl-6 mb-4 text-muted-foreground space-y-1" {...props} />,
          ol: (props) => <ol className="list-decimal pl-6 mb-4 text-muted-foreground space-y-1" {...props} />,
          blockquote: (props) => <blockquote className="border-l-4 border-accent pl-4 italic my-4 text-muted-foreground" {...props} />,
          code: (props) => <code className="bg-secondary px-1.5 py-0.5 rounded text-sm font-mono" {...props} />,
          img: (props) => <img className="rounded-2xl my-4 max-w-full" {...props} alt={props.alt || ''} />,
          table: (props) => <div className="overflow-x-auto my-4"><table className="w-full text-sm border-collapse" {...props} /></div>,
          th: (props) => <th className="text-left p-2 bg-secondary text-xs uppercase font-medium" {...props} />,
          td: (props) => <td className="p-2 border-b border-border" {...props} />,
        }}>{page.content || ''}</ReactMarkdown>
      </div>
      {slug === 'contact' && <ContactForm />}
      {slug === 'faq' && <FAQList />}
      {slug === 'help' && <HelpChannels setRoute={setRoute} />}
    </div>
  )
}

function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const submit = (e) => { e.preventDefault(); toast.success('Message sent! We will reply within 4 hours.'); setForm({ name: '', email: '', subject: '', message: '' }) }
  return (
    <Card className="rounded-3xl mt-8">
      <CardContent className="p-6">
        <h3 className="font-serif text-xl font-semibold mb-4">Send us a message</h3>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid md:grid-cols-2 gap-3">
            <Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Your name" required className="rounded-xl" />
            <Input value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Your email" type="email" required className="rounded-xl" />
          </div>
          <Input value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} placeholder="Subject" required className="rounded-xl" />
          <Textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})} placeholder="How can we help?" rows={4} required className="rounded-xl" />
          <Button type="submit" className="rounded-full">Send message</Button>
        </form>
      </CardContent>
    </Card>
  )
}

function FAQList() {
  const [faqs, setFaqs] = useState([])
  useEffect(() => { api('/faqs').then(setFaqs).catch(() => {}) }, [])
  const grouped = useMemo(() => {
    const m = {}; faqs.forEach(f => { if (!m[f.category]) m[f.category] = []; m[f.category].push(f) })
    return m
  }, [faqs])
  return (
    <div className="mt-8">
      {Object.entries(grouped).map(([cat, list]) => (
        <div key={cat} className="mb-8">
          <h3 className="font-serif text-xl font-semibold mb-3">{cat}</h3>
          <Accordion type="single" collapsible className="w-full">
            {list.map(f => <AccordionItem key={f.id} value={f.id}><AccordionTrigger>{f.question}</AccordionTrigger><AccordionContent>{f.answer}</AccordionContent></AccordionItem>)}
          </Accordion>
        </div>
      ))}
    </div>
  )
}

function HelpChannels({ setRoute }) {
  return (
    <div className="mt-10 grid md:grid-cols-3 gap-3">
      {[
        { icon: Mail, title: 'Email us', body: 'help@aurora.shop', action: () => window.location.href = 'mailto:help@aurora.shop' },
        { icon: PhoneCall, title: 'Call us', body: '+1 (555) 123-4567', action: () => window.location.href = 'tel:+15551234567' },
        { icon: MessageCircle, title: 'Live chat', body: 'Avg 2 min response', action: () => toast('Live chat coming soon', { icon: '💬' }) },
      ].map(c => (
        <Card key={c.title} className="rounded-3xl cursor-pointer hover:shadow-md transition" onClick={c.action}>
          <CardContent className="p-6 text-center">
            <c.icon className="w-8 h-8 mx-auto text-accent mb-3" />
            <div className="font-medium">{c.title}</div>
            <div className="text-xs text-muted-foreground mt-1">{c.body}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// ==================== BLOG ====================
function BlogListView({ setRoute }) {
  const [blogs, setBlogs] = useState([])
  useEffect(() => { api('/blogs').then(setBlogs).catch(() => {}) }, [])
  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-16">
      <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Journal</div>
      <h1 className="font-serif text-5xl font-semibold mb-10">Stories & Guides</h1>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map(b => (
          <Card key={b.id} className="rounded-3xl overflow-hidden cursor-pointer group" onClick={() => setRoute({ name: 'blog-detail', slug: b.slug })}>
            <div className="aspect-[4/3] bg-secondary overflow-hidden"><img src={b.cover} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" /></div>
            <CardContent className="p-6">
              <div className="flex gap-1 mb-2">{b.tags?.map(t => <Badge key={t} variant="secondary" className="text-[10px] capitalize">{t}</Badge>)}</div>
              <h2 className="font-serif text-xl font-semibold mb-2 group-hover:text-accent">{b.title}</h2>
              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{b.excerpt}</p>
              <div className="text-xs text-muted-foreground">By {b.author} · {new Date(b.date).toLocaleDateString()}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function BlogDetailView({ slug, setRoute }) {
  const [blog, setBlog] = useState(null)
  useEffect(() => { api('/blogs/' + slug).then(setBlog).catch(() => {}) }, [slug])
  if (!blog) return <div className="max-w-3xl mx-auto p-10 text-muted-foreground">Loading…</div>
  return (
    <article className="max-w-3xl mx-auto px-4 lg:px-8 py-16">
      <button onClick={() => setRoute({ name: 'blog' })} className="text-sm text-muted-foreground hover:text-foreground mb-6 flex items-center gap-1">← Back to Journal</button>
      <div className="flex gap-1 mb-4">{blog.tags?.map(t => <Badge key={t} variant="secondary" className="text-[10px] capitalize">{t}</Badge>)}</div>
      <h1 className="font-serif text-5xl font-semibold mb-4">{blog.title}</h1>
      <div className="text-sm text-muted-foreground mb-8">By {blog.author} · {new Date(blog.date).toLocaleDateString()}</div>
      <div className="aspect-[16/9] bg-secondary rounded-3xl overflow-hidden mb-8"><img src={blog.cover} className="w-full h-full object-cover" /></div>
      <div className="prose prose-lg prose-neutral dark:prose-invert max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
          p: (props) => <p className="text-muted-foreground leading-relaxed mb-4" {...props} />,
          h1: (props) => <h1 className="font-serif text-3xl font-semibold mt-8 mb-4" {...props} />,
          h2: (props) => <h2 className="font-serif text-2xl font-semibold mt-8 mb-3" {...props} />,
          h3: (props) => <h3 className="font-serif text-xl font-semibold mt-6 mb-2" {...props} />,
          a: (props) => <a className="text-accent underline underline-offset-2" {...props} />,
          ul: (props) => <ul className="list-disc pl-6 mb-4 text-muted-foreground space-y-1" {...props} />,
          ol: (props) => <ol className="list-decimal pl-6 mb-4 text-muted-foreground space-y-1" {...props} />,
          blockquote: (props) => <blockquote className="border-l-4 border-accent pl-4 italic my-4 text-muted-foreground" {...props} />,
          img: (props) => <img className="rounded-2xl my-4 max-w-full" {...props} alt={props.alt || ''} />,
        }}>{blog.content || ''}</ReactMarkdown>
      </div>
    </article>
  )
}

export { AccountView, CMSPageView, BlogListView, BlogDetailView }
