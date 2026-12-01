import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  authActions,
  cartActions,
  fetchProducts,
  login,
  placeOrder,
  preferenceActions,
  selectCartSummary,
  selectAllProducts,
  selectFilteredProducts,
} from '../state.js'
import './Assignment12.css'

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

function Assignment12({ onBack }) {
  const dispatch = useDispatch()
  const products = useSelector(selectFilteredProducts)
  const allProducts = useSelector(selectAllProducts)
  const cartItems = useSelector((state) => state.cart.items)
  const coupon = useSelector((state) => state.cart.coupon)
  const summary = useSelector(selectCartSummary)
  const { status: productsStatus, error: productsError } = useSelector((state) => state.products)
  const { user, status: loginStatus, error: loginError } = useSelector((state) => state.auth)
  const { status: orderStatus, error: orderError, history } = useSelector((state) => state.orders)
  const preferences = useSelector((state) => state.preferences)
  const categories = useMemo(() => [...new Set(allProducts.map((product) => product.category))].sort(), [allProducts])
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [email, setEmail] = useState('')
  const [couponInput, setCouponInput] = useState('')
  const [couponMessage, setCouponMessage] = useState('')
  const [view, setView] = useState('shop')

  useEffect(() => {
    if (productsStatus === 'idle') dispatch(fetchProducts())
  }, [dispatch, productsStatus])

  const setPreference = (key, value) => dispatch(preferenceActions.setPreference({ key, value }))

  const applyCoupon = (event) => {
    event.preventDefault()
    const code = couponInput.trim().toUpperCase()
    if (code !== 'SAVE10') {
      setCouponMessage('That code is not valid. Try SAVE10.')
      return
    }
    dispatch(cartActions.applyCoupon(code))
    setCouponMessage('10% discount applied.')
  }

  const checkout = async () => {
    const result = await dispatch(placeOrder({
      customer: user.name,
      items: cartItems,
      totals: summary,
    }))
    if (placeOrder.fulfilled.match(result)) {
      dispatch(cartActions.clearCart())
      setView('orders')
    }
  }

  const addProduct = (product) => dispatch(cartActions.addToCart(product))

  return (
    <main className="a12-workspace">
      <header className="a12-header">
        <div className="a12-crumb">
          {onBack && <button type="button" className="a12-back" onClick={onBack} aria-label="Back to assignments">←</button>}
          <span>Workspace</span><span className="a12-divider">/</span><span>Assignment 12</span>
        </div>
        <div className="a12-account">
          <span className="a12-store-status"><i /> REDUX STORE</span>
          {user ? (
            <>
              <span className="a12-user-name">{user.name}</span>
              <button type="button" className="a12-text-button" onClick={() => { dispatch(authActions.logout()); setView('shop') }}>Log out</button>
            </>
          ) : <span className="a12-guest">Guest session</span>}
        </div>
      </header>

      <div className="a12-main">
        <section className="a12-hero">
          <div>
            <div className="a12-eyebrow"><span /> ASSIGNMENT 12 · REDUX TOOLKIT</div>
            <h1>Good things,<br /><em>well chosen.</em></h1>
            <p>A considered collection for the everyday. Find something that feels like you.</p>
            <div className="a12-hero-notes"><span>FAKE STORE API</span><i /> <span>CART SAVED AUTOMATICALLY</span></div>
          </div>
          <div className="a12-hero-art" aria-hidden="true">
            <div className="a12-art-sun" />
            <div className="a12-art-bag"><span>ss</span><i /></div>
            <div className="a12-art-orbit" />
            <span className="a12-art-star">✳</span>
          </div>
        </section>

        <nav className="a12-tabs" aria-label="Store views">
          <button type="button" className={view === 'shop' ? 'active' : ''} onClick={() => setView('shop')}>Shop <span>{products.length || '—'}</span></button>
          <button type="button" className={view === 'orders' ? 'active' : ''} onClick={() => setView('orders')}>Order history <span>{history.length}</span></button>
          <div className="a12-tabs-note">A LITTLE JOY, DELIVERED</div>
        </nav>

        {view === 'shop' ? (
          <div className="a12-layout">
            <section className="a12-catalog" aria-label="Product catalog">
              <div className="a12-catalog-heading">
                <div><span className="a12-section-label">THE COLLECTION</span><h2>Find your new favorite.</h2></div>
                <span className="a12-count">{products.length} pieces</span>
              </div>
              <div className="a12-controls">
                <label className="a12-search"><span aria-hidden="true">⌕</span><input aria-label="Search products" value={preferences.search} onChange={(event) => setPreference('search', event.target.value)} placeholder="Search the collection" /></label>
                <label><span className="a12-visually-hidden">Category</span><select value={preferences.category} onChange={(event) => setPreference('category', event.target.value)}><option>All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                <label><span className="a12-visually-hidden">Sort products</span><select value={preferences.sort} onChange={(event) => setPreference('sort', event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></label>
              </div>

              {productsStatus === 'loading' && <div className="a12-notice" role="status"><span className="a12-spinner" /> Gathering the collection…</div>}
              {productsStatus === 'failed' && <div className="a12-error" role="alert"><strong>We couldn’t reach the shop.</strong><span>{productsError}</span><button type="button" onClick={() => dispatch(fetchProducts())}>Try again</button></div>}
              {productsStatus === 'succeeded' && !products.length && <div className="a12-empty">Nothing matches your search. Try another filter.</div>}

              {productsStatus === 'succeeded' && products.length > 0 && (
                <div className="a12-product-grid">
                  {products.map((product) => (
                    <article className="a12-product" key={product.id}>
                      <button type="button" className="a12-product-image" onClick={() => setSelectedProduct(product)} aria-label={`View ${product.title} details`}>
                        <img src={product.image} alt="" loading="lazy" />
                        <span className="a12-view-hint">QUICK VIEW ↗</span>
                      </button>
                      <div className="a12-product-meta"><span>{product.category}</span><span>★ {product.rating.rate.toFixed(1)}</span></div>
                      <button type="button" className="a12-product-title" onClick={() => setSelectedProduct(product)}>{product.title}</button>
                      <div className="a12-product-bottom"><strong>{currency.format(product.price)}</strong><button type="button" onClick={() => addProduct(product)}>Add to bag <span>＋</span></button></div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <aside className="a12-cart" aria-label="Shopping bag">
              <div className="a12-cart-heading"><div><span className="a12-section-label">YOUR EDIT</span><h2>Shopping bag <span>{summary.itemCount}</span></h2></div><span className="a12-bag-icon">▱</span></div>
              {cartItems.length === 0 ? (
                <div className="a12-cart-empty"><span>✳</span><strong>Your bag is taking a breather.</strong><p>Add something lovely from the collection.</p></div>
              ) : (
                <div className="a12-cart-items">
                  {cartItems.map(({ product, quantity }) => (
                    <div className="a12-cart-item" key={product.id}>
                      <div className="a12-cart-thumb"><img src={product.image} alt="" /></div>
                      <div className="a12-cart-info"><strong>{product.title}</strong><span>{currency.format(product.price)}</span><div className="a12-quantity"><button type="button" aria-label={`Remove one ${product.title}`} onClick={() => dispatch(cartActions.setCartQuantity({ id: product.id, quantity: quantity - 1 }))}>−</button><span>{quantity}</span><button type="button" aria-label={`Add one ${product.title}`} onClick={() => dispatch(cartActions.setCartQuantity({ id: product.id, quantity: quantity + 1 }))}>＋</button></div></div>
                      <button className="a12-remove" type="button" onClick={() => dispatch(cartActions.removeFromCart(product.id))} aria-label={`Remove ${product.title}`}>×</button>
                    </div>
                  ))}
                </div>
              )}

              <form className="a12-coupon" onSubmit={applyCoupon}>
                <label htmlFor="a12-coupon-input">A little something extra</label>
                <div><input id="a12-coupon-input" value={couponInput} onChange={(event) => setCouponInput(event.target.value)} placeholder="Enter code" /><button type="submit">Apply</button></div>
                <p className={couponMessage.includes('applied') ? 'success' : ''} role="status">{couponMessage || 'Use SAVE10 for 10% off.'}</p>
                {coupon && <button className="a12-remove-coupon" type="button" onClick={() => { dispatch(cartActions.clearCoupon()); setCouponMessage('') }}>Remove {coupon}</button>}
              </form>

              <div className="a12-totals">
                <div><span>Subtotal</span><strong>{currency.format(summary.subtotal)}</strong></div>
                {summary.discount > 0 && <div className="a12-discount"><span>Discount</span><strong>−{currency.format(summary.discount)}</strong></div>}
                <div><span>Estimated tax</span><strong>{currency.format(summary.tax)}</strong></div>
                <div className="a12-grand-total"><span>Total</span><strong>{currency.format(summary.total)}</strong></div>
                <p>Tax calculated at 8% after discount.</p>
              </div>

              {!user ? (
                <form className="a12-login" onSubmit={(event) => { event.preventDefault(); dispatch(login({ email })) }}>
                  <span className="a12-section-label">A CHECKOUT WITH YOUR NAME ON IT</span>
                  <label htmlFor="a12-email">Sign in to continue</label>
                  <div className="a12-login-fields"><input id="a12-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" /><button type="submit" disabled={loginStatus === 'loading'}>{loginStatus === 'loading' ? 'One moment…' : 'Sign in'}</button></div>
                  <p>Demo sign-in — any valid email works.</p>
                  {loginError && <p className="a12-inline-error" role="alert">{loginError}</p>}
                </form>
              ) : (
                <div className="a12-checkout-wrap">
                  <button type="button" className="a12-checkout" onClick={checkout} disabled={!cartItems.length || orderStatus === 'loading'}>
                    <span>{orderStatus === 'loading' ? 'Placing your order…' : 'Continue to checkout'}</span><span>→</span>
                  </button>
                  <p>Signed in as {user.email}</p>
                  {orderError && <p className="a12-inline-error" role="alert">{orderError}</p>}
                </div>
              )}
            </aside>
          </div>
        ) : (
          <section className="a12-orders">
            {user ? (
              <>
                {orderStatus === 'succeeded' && history[0] && <div className="a12-order-confirmation" role="status"><span>✓</span><div><strong>It’s on its way.</strong><p>Order {history[0].id} is confirmed. Thanks for choosing something thoughtful.</p></div></div>}
                <div className="a12-catalog-heading"><div><span className="a12-section-label">JUST FOR YOU</span><h2>Your orders.</h2></div><span className="a12-count">{history.length} orders</span></div>
                {!history.length ? <div className="a12-order-empty"><span>✳</span><strong>Your story starts here.</strong><p>Once you place an order, its details will be saved here.</p><button type="button" onClick={() => setView('shop')}>Explore the collection</button></div> : (
                  <div className="a12-order-list">{history.map((order) => <article className="a12-order" key={order.id}><div className="a12-order-top"><div><span className="a12-section-label">ORDER PLACED</span><strong>{new Date(order.placedAt).toLocaleDateString()}</strong></div><span className="a12-order-id">{order.id}</span></div><div className="a12-order-products">{order.items.map((item) => <span key={item.product.id}>{item.product.title} <i>× {item.quantity}</i></span>)}</div><div className="a12-order-bottom"><span>{order.customer}</span><strong>{currency.format(order.totals.total)}</strong></div></article>)}</div>
                )}
              </>
            ) : <div className="a12-protected"><span>⌑</span><div><span className="a12-section-label">MEMBERS’ SPACE</span><h2>A little more personal.</h2><p>Sign in from your shopping bag to see your order history.</p></div><button type="button" onClick={() => setView('shop')}>Back to the shop</button></div>}
          </section>
        )}

        <footer className="a12-footer"><span>STUDYSPACE · ASSIGNMENT 12</span><span>Good things, thoughtfully found <b>✳</b></span></footer>
      </div>

      {selectedProduct && (
        <div className="a12-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedProduct(null) }}>
          <section className="a12-product-modal" role="dialog" aria-modal="true" aria-labelledby="a12-product-modal-title">
            <button type="button" className="a12-modal-close" onClick={() => setSelectedProduct(null)} aria-label="Close details">×</button>
            <div className="a12-modal-image"><img src={selectedProduct.image} alt={selectedProduct.title} /></div>
            <div className="a12-modal-copy"><span className="a12-section-label">{selectedProduct.category} · ★ {selectedProduct.rating.rate.toFixed(1)}</span><h2 id="a12-product-modal-title">{selectedProduct.title}</h2><p>{selectedProduct.description}</p><strong>{currency.format(selectedProduct.price)}</strong><button type="button" className="a12-checkout" onClick={() => { addProduct(selectedProduct); setSelectedProduct(null) }}>Add to your bag <span>＋</span></button></div>
          </section>
        </div>
      )}
    </main>
  )
}

export default Assignment12
