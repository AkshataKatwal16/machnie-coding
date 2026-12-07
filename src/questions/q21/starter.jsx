import { useEffect, useState } from 'react';

export default function App() {
  const [users, setUsers] = useState([]);
  // TODO: loading + error state

  useEffect(() => {
    // TODO: fetch https://jsonplaceholder.typicode.com/users
  }, []);

  return (
    <div>
      <h2>Users</h2>
      {/* TODO: loading / error / list of user cards */}
    </div>
  );
}
