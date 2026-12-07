import { useState } from 'react';

const initialTree = {
  id: 'root',
  name: 'project',
  isFolder: true,
  children: [
    {
      id: '1', name: 'src', isFolder: true, children: [
        { id: '2', name: 'App.jsx', isFolder: false },
        { id: '3', name: 'components', isFolder: true, children: [
          { id: '4', name: 'Button.jsx', isFolder: false },
        ] },
      ],
    },
    { id: '5', name: 'public', isFolder: true, children: [] },
    { id: '6', name: 'package.json', isFolder: false },
  ],
};

/* ---------- pure recursive helpers ---------- */
function insertNode(node, parentId, newNode) {
  if (node.id === parentId) return { ...node, children: [...node.children, newNode] };
  if (!node.isFolder) return node;
  return { ...node, children: node.children.map((c) => insertNode(c, parentId, newNode)) };
}

function deleteNode(node, id) {
  if (!node.isFolder) return node;
  return {
    ...node,
    children: node.children.filter((c) => c.id !== id).map((c) => deleteNode(c, id)),
  };
}

const sortChildren = (children) =>
  [...children].sort((a, b) =>
    a.isFolder === b.isFolder ? a.name.localeCompare(b.name) : a.isFolder ? -1 : 1
  );

/* ---------- recursive component ---------- */
function Node({ node, depth = 0, onAdd, onDelete }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const [adding, setAdding] = useState(null); // 'file' | 'folder' | null
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const startAdd = (e, type) => {
    e.stopPropagation();
    setExpanded(true); // reveal where the new node goes
    setAdding(type);
    setName('');
    setError('');
  };

  const commit = () => {
    const trimmed = name.trim();
    if (!trimmed) return setAdding(null);
    if (node.children.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setError(`"${trimmed}" already exists`);
      return;
    }
    onAdd(node.id, {
      id: crypto.randomUUID(),
      name: trimmed,
      isFolder: adding === 'folder',
      ...(adding === 'folder' ? { children: [] } : {}),
    });
    setAdding(null);
  };

  const pad = { paddingLeft: depth * 16 + 8 };

  if (!node.isFolder) {
    return (
      <div className="row" style={pad}>
        <span>📄 {node.name}</span>
        <span className="actions">
          <button onClick={() => onDelete(node.id)} title="Delete">🗑</button>
        </span>
      </div>
    );
  }

  return (
    <div>
      <div className="row folder" style={pad} onClick={() => setExpanded((x) => !x)}>
        <span>
          <span className="chevron">{expanded ? '▾' : '▸'}</span> {expanded ? '📂' : '📁'} {node.name}
        </span>
        <span className="actions">
          <button onClick={(e) => startAdd(e, 'file')} title="New file">+📄</button>
          <button onClick={(e) => startAdd(e, 'folder')} title="New folder">+📁</button>
          {depth > 0 && (
            <button onClick={(e) => { e.stopPropagation(); onDelete(node.id); }} title="Delete">🗑</button>
          )}
        </span>
      </div>

      {expanded && (
        <div>
          {adding && (
            <div className="row" style={{ paddingLeft: (depth + 1) * 16 + 8 }}>
              <span>{adding === 'folder' ? '📁' : '📄'}</span>
              <input
                autoFocus
                value={name}
                placeholder={`New ${adding} name`}
                onChange={(e) => { setName(e.target.value); setError(''); }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commit();
                  if (e.key === 'Escape') setAdding(null);
                }}
                onBlur={() => setAdding(null)}
              />
              {error && <small className="error">{error}</small>}
            </div>
          )}
          {sortChildren(node.children).map((child) => (
            <Node key={child.id} node={child} depth={depth + 1} onAdd={onAdd} onDelete={onDelete} />
          ))}
          {node.children.length === 0 && !adding && (
            <div className="empty" style={{ paddingLeft: (depth + 1) * 16 + 8 }}>empty</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [tree, setTree] = useState(initialTree);
  return (
    <div className="explorer">
      <h1>File explorer</h1>
      <Node
        node={tree}
        onAdd={(parentId, n) => setTree((t) => insertNode(t, parentId, n))}
        onDelete={(id) => setTree((t) => deleteNode(t, id))}
      />
    </div>
  );
}
