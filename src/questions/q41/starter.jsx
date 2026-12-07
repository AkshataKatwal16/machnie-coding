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
    { id: '5', name: 'package.json', isFolder: false },
  ],
};

// TODO: make this component recursive, add expand/collapse, add + delete
function Node({ node }) {
  return <div>{node.isFolder ? '📁' : '📄'} {node.name}</div>;
}

export default function App() {
  const [tree, setTree] = useState(initialTree);
  return (
    <div>
      <h1>File explorer</h1>
      <Node node={tree} />
    </div>
  );
}
