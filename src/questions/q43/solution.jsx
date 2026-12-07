import { createContext, useContext, useReducer, useMemo } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Wireless Mouse', price: 799, emoji: '🖱️' },
  { id: 2, name: 'Mechanical Keyboard', price: 3499, emoji: '⌨️' },
  { id: 3, name: 'USB-C Hub', price: 1299, emoji: '🔌' },
  { id: 4, name: 'Laptop Stand', price: 1599, emoji: '💻' },
];

const fmt = (n) => '₹' + n.toLocaleString('en-IN');

/* ---------- cart state ---------- */
function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const existing = state.find((i) => i.id === action.product.id);
      if (existing) return state.map((i) => (i.id === existing.id ? { ...i, qty: i.qty + 1 } : i));
      return [...state, { ...action.product, qty: 1 }];
    }
    case 'UPDATE_QTY':
      return action.qty <= 0
        ? state.filter((i) => i.id !== action.id)
        : state.map((i) => (i.id === action.id ? { ...i, qty: action.qty } : i));
    case 'REMOVE':
      return state.filter((i) => i.id !== action.id);
    case 'CLEAR':
      return [];
    default:
      throw new Error(`Unknown action ${action.type}`);
  }
}

const CartContext = createContext(null);

function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);

  const value = useMemo(() => {
    const totalItems = items.reduce((n, i) => n + i.qty, 0);
    const totalPrice = items.reduce((sum, i) => sum + i.price * i.qty, 0); // integer rupees → no float issues
    return {
      items,
      totalItems,
      totalPrice,
      addItem: (product) => dispatch({ type: 'ADD', product }),
      updateQty: (id, qty) => dispatch({ type: 'UPDATE_QTY', id, qty }),
      removeItem: (id) => dispatch({ type: 'REMOVE', id }),
      clearCart: () => dispatch({ type: 'CLEAR' }),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}

/* ---------- UI (no props passed for cart data!) ---------- */
function Header() {
  const { totalItems } = useCart();
  return (
    <header className="header">
      <h1>Mini Store</h1>
      <span className="badge">🛒 {totalItems}</span>
    </header>
  );
}

function ProductList() {
  const { addItem, items } = useCart();
  return (
    <div className="products">
      {PRODUCTS.map((p) => {
        const inCart = items.find((i) => i.id === p.id)?.qty;
        return (
          <div key={p.id} className="product">
            <div className="emoji">{p.emoji}</div>
            <strong>{p.name}</strong>
            <span>{fmt(p.price)}</span>
            <button onClick={() => addItem(p)}>{inCart ? `Add more (${inCart})` : 'Add to cart'}</button>
          </div>
        );
      })}
    </div>
  );
}

function Cart() {
  const { items, updateQty, removeItem, clearCart, totalPrice } = useCart();

  if (!items.length) return <aside className="cart"><h2>Cart</h2><p className="muted">Your cart is empty.</p></aside>;

  return (
    <aside className="cart">
      <h2>Cart</h2>
      {items.map((i) => (
        <div key={i.id} className="line">
          <span className="name">{i.name}</span>
          <div className="qty">
            <button onClick={() => updateQty(i.id, i.qty - 1)}>−</button>
            <span>{i.qty}</span>
            <button onClick={() => updateQty(i.id, i.qty + 1)}>+</button>
          </div>
          <span className="price">{fmt(i.price * i.qty)}</span>
          <button className="remove" onClick={() => removeItem(i.id)}>✕</button>
        </div>
      ))}
      <div className="total">
        <span>Total</span>
        <strong>{fmt(totalPrice)}</strong>
      </div>
      <button className="clear" onClick={clearCart}>Clear cart</button>
    </aside>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <div className="layout">
        <ProductList />
        <Cart />
      </div>
    </CartProvider>
  );
}
