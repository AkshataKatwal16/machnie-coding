import { useState, useEffect } from 'react';

// TODO: implement the hook
function useFetch(url) {
  // return { data, loading, error, refetch }
  return { data: null, loading: false, error: null, refetch: () => {} };
}

export default function App() {
  const [resource, setResource] = useState('posts');
  const { data, loading, error, refetch } = useFetch(
    `https://jsonplaceholder.typicode.com/${resource}?_limit=5`
  );

  // TODO: render buttons to switch resource, a refetch button,
  // and the loading / error / data states
  return (
    <div>
      <h1>useFetch demo</h1>
    </div>
  );
}
