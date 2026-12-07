// Compact, readable value formatting for test inputs / expected values: [1, 2], "abc", { a: 1 }
export function fmt(v) {
  if (v === undefined) return 'undefined';
  if (v === null) return 'null';
  if (typeof v === 'string') return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(fmt).join(', ')}]`;
  if (typeof v === 'object') {
    const entries = Object.entries(v);
    if (!entries.length) return '{}';
    const key = (k) => (/^[\w$]+$/.test(k) ? k : JSON.stringify(k)); // same rule as public/dsa-worker.js
    return `{ ${entries.map(([k, x]) => `${key(k)}: ${fmt(x)}`).join(', ')} }`;
  }
  return String(v);
}

/** "nums = [1, 2], k = 3" */
export const fmtArgs = (params, args) => args.map((a, i) => `${params?.[i] ?? `arg${i + 1}`} = ${fmt(a)}`).join(', ');

/** Renders `inline code` spans in plain-text descriptions. */
export function richText(text) {
  return String(text)
    .split(/(`[^`]+`)/g)
    .map((part, i) => (part.length > 2 && part.startsWith('`') && part.endsWith('`') ? <code key={i}>{part.slice(1, -1)}</code> : part));
}
