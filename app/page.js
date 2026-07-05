'use client'

import { useEffect, useState } from 'react'
import { useStore, Navbar, HomeView, ShopView } from '@/lib/aurora-core'
import { ProductDetailView, CartView, CheckoutView, OrderSuccessView, LoginView, WishlistView } from '@/lib/aurora-shop'
import { AccountView, CMSPageView, BlogListView, BlogDetailView } from '@/lib/aurora-account'
import { AdminView, Footer } from '@/lib/aurora-admin'
import { Button } from '@/components/ui/button'

function App() {
  const store = useStore()
  const [route, setRoute] = useState({ name: 'home' })
  const openProduct = (product) => setRoute({ name: 'product', slug: product.slug || product.id })
  useEffect(() => { window.scrollTo(0, 0) }, [route.name, route.slug])
  // Cmd+K quick open search
  useEffect(() => {
    const h = (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); document.querySelector('[data-search-trigger]')?.click() } }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [])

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
        {route.name === 'account' && <AccountView store={store} setRoute={setRoute} initialTab={route.tab} />}
        {route.name === 'admin' && <AdminView store={store} setRoute={setRoute} />}
        {route.name === 'page' && <CMSPageView slug={route.slug} setRoute={setRoute} />}
        {route.name === 'help' && <CMSPageView slug="help" setRoute={setRoute} />}
        {route.name === 'blog' && <BlogListView setRoute={setRoute} />}
        {route.name === 'blog-detail' && <BlogDetailView slug={route.slug} setRoute={setRoute} />}
      </main>
      {route.name !== 'admin' && <Footer setRoute={setRoute} />}
    </div>
  )
}

export default App
