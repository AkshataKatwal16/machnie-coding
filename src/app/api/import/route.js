import { bad, isText, parseId, readJson, updateStore } from '@/lib/store';

// POST /api/import { solved: number[], code: { [id]: { js, css } }, notes: { [id]: string } }
// One-time migration of progress saved in the browser (localStorage) by the earlier version.
// Never overwrites anything the server already has.
export async function POST(req) {
  const body = await readJson(req);
  if (!body || typeof body !== 'object') return bad('Expected a JSON body');
  const now = new Date().toISOString();
  let imported = 0;
  await updateStore((d) => {
    for (const raw of Array.isArray(body.solved) ? body.solved : []) {
      const id = parseId(raw);
      if (id && !d.solved[id]) (d.solved[id] = now), imported++;
    }
    for (const [raw, c] of Object.entries(body.code ?? {})) {
      const id = parseId(raw);
      if (id && !d.code[id] && c && isText(c.js) && isText(c.css)) (d.code[id] = { js: c.js, css: c.css, savedAt: now }), imported++;
    }
    for (const [raw, n] of Object.entries(body.notes ?? {})) {
      const id = parseId(raw);
      if (id && !d.notes[id] && isText(n) && n) (d.notes[id] = n), imported++;
    }
  });
  return Response.json({ imported });
}
