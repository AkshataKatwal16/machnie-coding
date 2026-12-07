import { useState } from 'react';

const INITIAL = [
  {
    id: 1, author: 'Asha', text: 'Great article!',
    replies: [
      { id: 2, author: 'Ravi', text: 'Agreed, very helpful.', replies: [
        { id: 4, author: 'Asha', text: 'Thanks Ravi 🙌', replies: [] },
      ] },
    ],
  },
  { id: 3, author: 'Meera', text: 'Can you share the source code?', replies: [] },
];

// ---- Recursive, immutable tree helpers ----
const addReply = (tree, parentId, reply) =>
  tree.map((c) =>
    c.id === parentId
      ? { ...c, replies: [...c.replies, reply] }
      : { ...c, replies: addReply(c.replies, parentId, reply) }
  );

const removeComment = (tree, id) =>
  tree.filter((c) => c.id !== id).map((c) => ({ ...c, replies: removeComment(c.replies, id) }));

const countReplies = (c) => c.replies.reduce((n, r) => n + 1 + countReplies(r), 0);

const newComment = (text) => ({ id: Date.now(), author: 'You', text, replies: [] });

function ReplyForm({ onSubmit, onCancel, placeholder = 'Write a reply…' }) {
  const [text, setText] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSubmit(text.trim());
    setText('');
  };
  return (
    <form className="reply-form" onSubmit={submit}>
      <input autoFocus={!!onCancel} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} />
      <button type="submit" disabled={!text.trim()}>Post</button>
      {onCancel && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
    </form>
  );
}

// The recursive component: it renders itself for each reply
function Comment({ comment, onReply, onDelete }) {
  const [replying, setReplying] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const total = countReplies(comment);

  return (
    <div className="comment">
      <div className="body">
        <strong>{comment.author}</strong>
        <p>{comment.text}</p>
        <div className="actions">
          <button onClick={() => setReplying((r) => !r)}>Reply</button>
          <button onClick={() => onDelete(comment.id)}>Delete</button>
          {total > 0 && (
            <button onClick={() => setCollapsed((c) => !c)}>
              {collapsed ? `Show ${total} repl${total === 1 ? 'y' : 'ies'}` : 'Hide replies'}
            </button>
          )}
        </div>
        {replying && (
          <ReplyForm
            onSubmit={(text) => { onReply(comment.id, text); setReplying(false); setCollapsed(false); }}
            onCancel={() => setReplying(false)}
          />
        )}
      </div>
      {!collapsed && comment.replies.length > 0 && (
        <div className="replies">
          {comment.replies.map((r) => (
            <Comment key={r.id} comment={r} onReply={onReply} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [comments, setComments] = useState(INITIAL);

  const handleReply = (parentId, text) => setComments((t) => addReply(t, parentId, newComment(text)));
  const handleDelete = (id) => setComments((t) => removeComment(t, id));

  return (
    <div className="thread">
      <h2>Comments</h2>
      <ReplyForm placeholder="Add a comment…" onSubmit={(text) => setComments((t) => [...t, newComment(text)])} />
      {comments.length === 0 && <p className="muted">No comments yet.</p>}
      {comments.map((c) => (
        <Comment key={c.id} comment={c} onReply={handleReply} onDelete={handleDelete} />
      ))}
    </div>
  );
}
