const users = [
  { id: 1, name: 'Asha Rao', email: 'asha@example.com', role: 'Admin', isActive: true },
  { id: 2, name: 'Rahul Mehta', email: 'rahul@example.com', role: 'Developer', isActive: false },
  { id: 3, name: 'Sara Khan', email: 'sara@example.com', role: 'Designer', isActive: true },
  { id: 4, name: 'John Doe', role: 'Tester', isActive: true },
];

const initials = (name = '') =>
  name.split(' ').filter(Boolean).map((w) => w[0].toUpperCase()).slice(0, 2).join('');

function UserCard({ user }) {
  const { name, email, role, isActive } = user;
  return (
    <li className="card">
      <div className="avatar">{initials(name)}</div>
      <div className="info">
        <strong>{name}</strong>
        <span className="email">{email ?? 'No email provided'}</span>
        <span className="role">{role}</span>
      </div>
      <span className={`badge ${isActive ? 'active' : 'inactive'}`}>
        {isActive ? 'Active' : 'Inactive'}
      </span>
    </li>
  );
}

function UserList({ users }) {
  if (!users.length) return <p className="empty">No users found</p>;
  return (
    <ul className="list">
      {users.map((user) => (
        <UserCard key={user.id} user={user} />
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <div className="users">
      <h1>Users <small>({users.length})</small></h1>
      <UserList users={users} />
    </div>
  );
}
