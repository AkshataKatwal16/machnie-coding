import { createContext, useContext, useReducer } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Wireless Mouse', price: 799 },
  { id: 2, name: 'Mechanical Keyboard', price: 3499 },
  { id: 3, name: 'USB-C Hub', price: 1299 },
  { id: 4, name: 'Laptop Stand', price: 1599 },
];

// TODO: create CartContext, a reducer, a CartProvider and a useCart() hook

function Header() {
  // TODO: show cart count from context
  return <header><h1>Mini Store</h1></header>;
}

function ProductList() {
  return (
    <ul>
      {PRODUCTS.map((p) => (
        <li key={p.id}>{p.name} – ₹{p.price} <button>Add to cart</button></li>
      ))}
    </ul>
  );
}

function Cart() {
  // TODO: list items, +/- qty, total
  return <aside><h2>Cart</h2></aside>;
}

export default function App() {
  return (
    <div>
      <Header />
      <ProductList />
      <Cart />
    </div>
  );
}
