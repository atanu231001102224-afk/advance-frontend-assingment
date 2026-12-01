import { useMemo, useState } from 'react'
import './assignments.css'

const products = [
  { id: 'notebook', name: 'Everyday notebook', detail: 'Recycled paper · 160 pages', price: 349, category: 'STATIONERY', icon: '▤', tone: 'sage' },
  { id: 'bottle', name: 'Insulated bottle', detail: 'Stainless steel · 500 ml', price: 899, category: 'LIVING', icon: '♧', tone: 'blue' },
  { id: 'tote', name: 'Canvas carryall', detail: 'Organic cotton · Natural', price: 649, category: 'ACCESSORIES', icon: '▱', tone: 'sand' },
  { id: 'pen', name: 'Studio pen set', detail: 'Smooth ink · Set of 3', price: 279, category: 'STATIONERY', icon: '✎', tone: 'rose' },
]

const GST_RATE = 0.18
const COUPONS = { SAVE10: 0.1, SAVE15: 0.15, SAVE20: 0.2 }
const formatMoney = (amount) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
}).format(amount)

function Assignment5() {
  const [cart, setCart] = useState({})
  const [couponInput, setCouponInput] = useState('')
  const [couponRate, setCouponRate] = useState(0)
  const [appliedCoupon, setAppliedCoupon] = useState('')
  const [couponError, setCouponError] = useState('')
  const [couponMessage, setCouponMessage] = useState('')

  const cartItems = useMemo(() => products
    .filter((product) => cart[product.id])
    .map((product) => ({ ...product, quantity: cart[product.id] })), [cart])
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discount = subtotal * couponRate
  const taxableAmount = subtotal - discount
  const gst = taxableAmount * GST_RATE
  const total = taxableAmount + gst

  function addToCart(productId) {
    setCart((current) => ({ ...current, [productId]: (current[productId] || 0) + 1 }))
  }

  function changeQuantity(productId, nextQuantity) {
    setCart((current) => {
      if (nextQuantity < 1) {
        const updated = { ...current }
        delete updated[productId]
        return updated
      }
      return { ...current, [productId]: nextQuantity }
    })
  }

  function applyCoupon(event) {
    event.preventDefault()
    const code = couponInput.trim().toUpperCase()
    if (!COUPONS[code]) {
      setCouponError('That coupon code is not valid. Try SAVE10, SAVE15, or SAVE20.')
      setCouponMessage('')
      return
    }
    setCouponRate(COUPONS[code])
    setAppliedCoupon(code)
    setCouponError('')
    setCouponMessage(`${code} applied for ${COUPONS[code] * 100}% off.`)
  }

  function removeCoupon() {
    setCouponRate(0)
    setAppliedCoupon('')
    setCouponInput('')
    setCouponError('')
    setCouponMessage('Discount removed.')
  }

  return (
    <main className="assignment-workspace">
      <header className="workspace-heading">
        <div>
          <p className="workspace-kicker">ASSIGNMENT 05 · THOUGHTFUL FINDS</p>
          <h1>Little Market</h1>
          <p className="workspace-description">Good things for everyday life, all in one place.</p>
        </div>
        <span className="workspace-badge"><span aria-hidden="true">♧</span> Shop & cart</span>
      </header>

      <div className="shop-layout">
        <section className="workspace-panel product-panel" aria-labelledby="shop-title">
          <div className="panel-heading">
            <div>
              <h2 id="shop-title">The collection</h2>
              <p>Useful little things, made to be kept.</p>
            </div>
            <span className="product-count">{products.length} FINDS</span>
          </div>
          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <div className={`product-art product-art-${product.tone}`} aria-hidden="true">
                  <span>{product.icon}</span>
                  <small>{product.category}</small>
                </div>
                <div className="product-info">
                  <div>
                    <h3>{product.name}</h3>
                    <p>{product.detail}</p>
                  </div>
                  <strong>{formatMoney(product.price)}</strong>
                </div>
                <button className="secondary-button product-add" type="button" onClick={() => addToCart(product.id)}>
                  ＋ Add to cart
                </button>
              </article>
            ))}
          </div>
        </section>

        <aside className="workspace-panel cart-panel" aria-labelledby="cart-title">
          <div className="panel-heading cart-heading">
            <div>
              <h2 id="cart-title">Your cart <span className="cart-count">{itemCount}</span></h2>
              <p>{itemCount === 1 ? 'One lovely find' : `${itemCount} lovely finds`}</p>
            </div>
            <span className="cart-bag" aria-hidden="true">♧</span>
          </div>

          {cartItems.length ? (
            <div className="cart-items">
              {cartItems.map((item) => (
                <article className="cart-item" key={item.id}>
                  <div className={`cart-item-art product-art-${item.tone}`} aria-hidden="true">{item.icon}</div>
                  <div className="cart-item-content">
                    <strong>{item.name}</strong>
                    <span>{formatMoney(item.price)} each</span>
                    <div className="quantity-control" aria-label={`Quantity of ${item.name}`}>
                      <button type="button" onClick={() => changeQuantity(item.id, item.quantity - 1)} aria-label={`Decrease ${item.name} quantity`}>−</button>
                      <span aria-live="polite">{item.quantity}</span>
                      <button type="button" onClick={() => changeQuantity(item.id, item.quantity + 1)} aria-label={`Increase ${item.name} quantity`}>＋</button>
                    </div>
                  </div>
                  <div className="cart-item-price">
                    <strong>{formatMoney(item.price * item.quantity)}</strong>
                    <button className="remove-item" type="button" onClick={() => changeQuantity(item.id, 0)} aria-label={`Remove ${item.name}`}>Remove</button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="cart-empty">
              <span aria-hidden="true">▱</span>
              <strong>Your cart is waiting</strong>
              <p>Add a find from the collection to get started.</p>
            </div>
          )}

          <form className="coupon-form" onSubmit={applyCoupon}>
            <label htmlFor="coupon-percent">Coupon code</label>
            <div className="coupon-input-row">
              <input
                id="coupon-percent"
                type="text"
                autoComplete="off"
                value={couponInput}
                onChange={(event) => setCouponInput(event.target.value)}
                placeholder="e.g. SAVE10"
                aria-describedby={couponError ? 'coupon-feedback' : undefined}
              />
              <button className="secondary-button" type="submit">Apply</button>
            </div>
            <p className="coupon-hint">Try SAVE10, SAVE15, or SAVE20.</p>
            {couponError && <p className="form-error" id="coupon-feedback" role="alert">{couponError}</p>}
            {couponMessage && <p className={couponRate ? 'coupon-success' : 'coupon-feedback'} role="status">{couponMessage}</p>}
          </form>

          <div className="cart-totals" aria-live="polite">
            <div><span>Subtotal</span><strong>{formatMoney(subtotal)}</strong></div>
            {couponRate > 0 && (
              <div className="discount-total">
                <span>Coupon ({appliedCoupon} · {couponRate * 100}%)</span>
                <strong>−{formatMoney(discount)} <button type="button" onClick={removeCoupon} aria-label="Remove coupon">×</button></strong>
              </div>
            )}
            <div><span>GST ({GST_RATE * 100}%)</span><strong>{formatMoney(gst)}</strong></div>
            <div className="grand-total"><span>Total</span><strong>{formatMoney(total)}</strong></div>
            <p className="tax-note">GST calculated on the subtotal after discount.</p>
          </div>
          <button
            className="primary-button checkout-button"
            type="button"
            disabled={!cartItems.length}
            onClick={() => setCouponMessage('Your cart total is ready. Checkout is not connected in this demo.')}
          >
            Continue to checkout <span aria-hidden="true">→</span>
          </button>
        </aside>
      </div>
    </main>
  )
}

export default Assignment5
