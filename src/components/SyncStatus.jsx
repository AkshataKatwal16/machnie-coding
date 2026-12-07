'use client';
import { useEffect, useState } from 'react';
import { connect, disconnect, subscribe, sync } from '@/lib/github-sync';

const ago = (iso) => {
  if (!iso) return 'never';
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString();
};

const HOW_TO = `Paste a GitHub token so your progress is saved into the repo (data/user-data.json).

How to create one (once):
1. github.com → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token
2. Repository access: Only select repositories → machnie-coding
3. Permissions → Repository permissions → Contents: Read and write
4. Generate, copy it and paste it here.

The token is stored only in this browser.`;

/** GitHub Pages only: shows whether progress is saved to the repo, and lets you connect a token. */
export default function SyncStatus() {
  const [s, setS] = useState(null);
  const [, tick] = useState(0);

  useEffect(() => subscribe(setS), []);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30000); // refresh "x min ago"
    return () => clearInterval(t);
  }, []);
  if (!s) return null;

  const onConnect = async () => {
    const token = window.prompt(HOW_TO);
    if (!token?.trim()) return;
    try {
      await connect(token);
    } catch (e) {
      window.alert(`Could not connect: ${e.message}`);
    }
  };

  let icon = '☁';
  let text;
  if (!s.connected) {
    icon = '⚠';
    text = `Saved in this browser only${s.pending ? ` (${s.pending} change${s.pending === 1 ? '' : 's'} waiting)` : ''}`;
  } else if (s.state === 'syncing') text = 'Saving to GitHub…';
  else if (s.state === 'error') {
    icon = '⚠';
    text = s.message;
  } else if (s.pending) {
    icon = '●';
    text = `${s.pending} unsaved change${s.pending === 1 ? '' : 's'} · last saved ${ago(s.lastSync)}`;
  } else text = `All saved to GitHub · ${ago(s.lastSync)}`;

  return (
    <div className={`sync-status ${s.connected && s.state !== 'error' && !s.pending ? 'ok' : 'warn'}`} title={s.message || text}>
      <span>
        {icon} {text}
      </span>
      {s.connected ? (
        <span className="sync-actions">
          <button className="primary small" onClick={() => sync()} disabled={s.state === 'syncing' || !s.pending}>
            💾 Save to GitHub
          </button>
          <button
            className="ghost small"
            onClick={() => window.confirm('Disconnect GitHub? New changes will stay in this browser until you connect again.') && disconnect()}
          >
            Disconnect
          </button>
        </span>
      ) : (
        <button className="primary small" onClick={onConnect}>
          Connect GitHub to save
        </button>
      )}
    </div>
  );
}
