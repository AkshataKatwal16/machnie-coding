import { useState } from 'react';

const INITIAL = [
  {
    id: 1, author: 'Asha', text: 'Great article!',
    replies: [
      { id: 2, author: 'Ravi', text: 'Agreed, very helpful.', replies: [] },
    ],
  },
  { id: 3, author: 'Meera', text: 'Can you share the source code?', replies: [] },
];

// TODO: a recursive <Comment comment={...} /> component that renders its replies with <Comment />

export default function App() {
  const [comments, setComments] = useState(INITIAL);

  // TODO: addReply(parentId, text), deleteComment(id) - recursive & immutable

  return (
    <div>
      <h2>Comments</h2>
      {/* TODO: new comment input + the comment tree */}
    </div>
  );
}
