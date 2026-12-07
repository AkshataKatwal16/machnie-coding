import { useState } from 'react';

const BASE = { likes: 100, dislikes: 25 };

export default function App() {
  // TODO: vote state: 'like' | 'dislike' | null

  return (
    <div className="box">
      <h1>Like / Dislike</h1>
      {/* TODO: two buttons showing derived counts, highlighted when active */}
    </div>
  );
}
