import { useReducer } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Keyboard', price: 49.99 },
  { id: 2, name: 'Mouse', price: 19.5 },
  { id: 3, name: 'Monitor', price: 189 },
  { id: 4, name: 'USB-C Cable', price: 9.99 },
];

// All cart transitions live in one pure function - easy to test and reason about
function cartReducer(cart, action) {
  switch (action.type) {
    case 'add': {
      const exists = cart.find((i) => i.id === action.product.id);
      if (exists) return cart.map((i) => (i.id === action.product.id ? { ...i, qty: i.qty + 1 } : i));
      return [...cart, { ...action.product, qty: 1 }];
    }
    case 'inc':
      return cart.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
    case 'dec':
      return cart
        .map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0); // quantity 0 => remove
    case 'remove':
      return cart.filter((i) => i.id !== action.id);
    case 'clear':
      return [];
    default:
      return cart;
  }
}

export default function App() {
  const [cart, dispatch] = useReducer(cartReducer, []);

  // Derived values - no extra state needed
  const itemCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <div className="shop">
      <section>
        <h2>Products</h2>
        {PRODUCTS.map((p) => (
          <div key={p.id} className="row">
            <span>{p.name}</span>
            <span className="price">${p.price.toFixed(2)}</span>
            <button onClick={() => dispatch({ type: 'add', product: p })}>Add to cart</button>
          </div>
        ))}
      </section>

      <section className="cart">
        <h2>Cart ({itemCount})</h2>
        {cart.length === 0 ? (
          <p className="muted">Your cart is empty</p>
        ) : (
          <>
            {cart.map((i) => (
              <div key={i.id} className="row">
                <span>{i.name}</span>
                <div className="qty">
                  <button onClick={() => dispatch({ type: 'dec', id: i.id })}>−</button>
                  <b>{i.qty}</b>
                  <button onClick={() => dispatch({ type: 'inc', id: i.id })}>+</button>
                </div>
                <span className="price">${(i.price * i.qty).toFixed(2)}</span>
                <button className="link" onClick={() => dispatch({ type: 'remove', id: i.id })}>✕</button>
              </div>
            ))}
            <div className="total">
              <span>Total</span>
              <strong>${total.toFixed(2)}</strong>
            </div>
            <button className="ghost" onClick={() => dispatch({ type: 'clear' })}>Clear cart</button>
          </>
        )}
      </section>
    </div>
  );
}
