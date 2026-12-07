import { useState } from 'react';

const BASE = { likes: 100, dislikes: 25 };

export default function App() {
  // Single source of truth: the user's vote. Counts are derived from it,
  // so they can never drift or go negative.
  const [vote, setVote] = useState(null); // 'like' | 'dislike' | null

  const likes = BASE.likes + (vote === 'like' ? 1 : 0);
  const dislikes = BASE.dislikes + (vote === 'dislike' ? 1 : 0);

  // Clicking the active option removes the vote, otherwise switch to it
  const handle = (type) => setVote((v) => (v === type ? null : type));

  return (
    <div className="box">
      <h1>Like / Dislike</h1>
      <div className="buttons">
        <button
          className={vote === 'like' ? 'on like' : ''}
          onClick={() => handle('like')}
          aria-pressed={vote === 'like'}
        >
          👍 {likes}
        </button>
        <button
          className={vote === 'dislike' ? 'on dislike' : ''}
          onClick={() => handle('dislike')}
          aria-pressed={vote === 'dislike'}
        >
          👎 {dislikes}
        </button>
      </div>
      <p className="status">Your vote: <b>{vote ?? 'none'}</b></p>
    </div>
  );
}
