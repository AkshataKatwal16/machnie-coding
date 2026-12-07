import { useEffect, useState } from 'react';

export default function App() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');
  const [gender, setGender] = useState('all');
  // TODO: loading + error state

  useEffect(() => {
    // TODO: fetch https://dummyjson.com/users?limit=100 and store data.users
  }, []);

  // TODO: derive the filtered users from users + query + gender

  return (
    <div>
      <h2>Search & Filter Users</h2>
      {/* TODO: search input + gender select + results list */}
    </div>
  );
}
