import { useState } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Headphones', price: 59.99, stock: 3 },
  { id: 2, name: 'Phone Case', price: 12.5, stock: 10 },
  { id: 3, name: 'Charger', price: 24, stock: 5 },
  { id: 4, name: 'Smart Watch', price: 129, stock: 2 },
];
const DISCOUNT_THRESHOLD = 100;
const DISCOUNT_RATE = 0.1;
const TAX_RATE = 0.18;
const money = (n) => `$${n.toFixed(2)}`;

export default function App() {
  const [cart, setCart] = useState({}); // { [productId]: qty }

  const setQty = (id, qty) =>
    setCart((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[id]; // 0 => remove
      else next[id] = qty;
      return next;
    });

  // Calculations (derived from cart on every render)
  const lines = PRODUCTS.filter((p) => cart[p.id]).map((p) => ({ ...p, qty: cart[p.id] }));
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const discount = subtotal > DISCOUNT_THRESHOLD ? subtotal * DISCOUNT_RATE : 0;
  const tax = (subtotal - discount) * TAX_RATE;
  const total = subtotal - discount + tax;

  return (
    <div className="layout">
      <div className="grid">
        {PRODUCTS.map((p) => {
          const qty = cart[p.id] || 0;
          return (
            <div key={p.id} className="card">
              <h3>{p.name}</h3>
              <p className="price">{money(p.price)}</p>
              <p className="stock">{p.stock - qty} left in stock</p>
              {qty === 0 ? (
                <button onClick={() => setQty(p.id, 1)}>Add to cart</button>
              ) : (
                <div className="stepper">
                  <button onClick={() => setQty(p.id, qty - 1)}>−</button>
                  <span>{qty}</span>
                  <button onClick={() => setQty(p.id, qty + 1)} disabled={qty >= p.stock}>+</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <aside className="summary">
        <h3>Cart summary</h3>
        {lines.length === 0 && <p className="muted">No items yet</p>}
        {lines.map((l) => (
          <div key={l.id} className="line">
            <span>{l.name} × {l.qty}</span>
            <span>{money(l.price * l.qty)}</span>
            <button className="remove" onClick={() => setQty(l.id, 0)}>Remove</button>
          </div>
        ))}
        <hr />
        <div className="line"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <div className="line"><span>Discount {discount ? '(10%)' : ''}</span><span>−{money(discount)}</span></div>
        <div className="line"><span>Tax (18%)</span><span>{money(tax)}</span></div>
        <div className="line total"><span>Total</span><span>{money(total)}</span></div>
        {subtotal > 0 && subtotal <= DISCOUNT_THRESHOLD && (
          <p className="tip">Add {money(DISCOUNT_THRESHOLD - subtotal + 0.01)} more to get 10% off</p>
        )}
      </aside>
    </div>
  );
}
