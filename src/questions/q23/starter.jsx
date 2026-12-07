import { useState } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Headphones', price: 59.99, stock: 3 },
  { id: 2, name: 'Phone Case', price: 12.5, stock: 10 },
  { id: 3, name: 'Charger', price: 24, stock: 5 },
  { id: 4, name: 'Smart Watch', price: 129, stock: 2 },
];

export default function App() {
  const [cart, setCart] = useState({}); // { [productId]: qty }

  // TODO: add, increment, decrement, remove
  // TODO: subtotal, discount (10% if > $100), tax (18%), total

  return (
    <div>
      <h2>Shop</h2>
      {/* TODO: product cards + summary */}
    </div>
  );
}
