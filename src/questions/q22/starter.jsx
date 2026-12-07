import { useState } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Keyboard', price: 49.99 },
  { id: 2, name: 'Mouse', price: 19.5 },
  { id: 3, name: 'Monitor', price: 189 },
  { id: 4, name: 'USB-C Cable', price: 9.99 },
];

export default function App() {
  const [cart, setCart] = useState([]);

  // TODO: addToCart, increment, decrement, remove, clear
  // TODO: compute the total item count and total price

  return (
    <div className="shop">
      <section>
        <h2>Products</h2>
        {/* TODO: product list */}
      </section>
      <section>
        <h2>Cart</h2>
        {/* TODO: cart items + totals */}
      </section>
    </div>
  );
}
