import { useState, useEffect, useMemo } from 'react';

// API: https://dummyjson.com/products?limit=100
// Categories: https://dummyjson.com/products/category-list

export default function App() {
  const [products, setProducts] = useState([]);

  // TODO: fetch products (loading / error)
  // TODO: filters: search, category, max price, min rating
  // TODO: sort + pagination, all derived with useMemo

  return (
    <div>
      <h1>Products</h1>
      <div className="grid">
        {products.map((p) => (
          <div key={p.id} className="card">{p.title} – ${p.price}</div>
        ))}
      </div>
    </div>
  );
}
