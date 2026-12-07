const users = [
  { id: 1, name: 'Asha Rao', email: 'asha@example.com', role: 'Admin', isActive: true },
  { id: 2, name: 'Rahul Mehta', email: 'rahul@example.com', role: 'Developer', isActive: false },
  { id: 3, name: 'Sara Khan', email: 'sara@example.com', role: 'Designer', isActive: true },
  { id: 4, name: 'John Doe', role: 'Tester', isActive: true },
];

// TODO: UserCard component that receives a `user` prop
function UserCard() {
  return null;
}

export default function App() {
  return (
    <div className="users">
      <h1>Users</h1>
      {/* TODO: render users with map() */}
    </div>
  );
}
