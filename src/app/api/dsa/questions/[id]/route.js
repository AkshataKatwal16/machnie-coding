import { bad, isText, parseId, readJson, readStore, updateStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

const view = (d, id) => ({ code: d.dsa.code[id] ?? null, notes: d.dsa.notes[id] ?? '', solvedAt: d.dsa.solved[id] ?? null });

// GET /api/dsa/questions/:id → { code: { js, savedAt } | null, notes, solvedAt }
export async function GET(_req, { params }) {
  const id = parseId(params.id);
  if (!id) return bad('Invalid question id');
  try {
    return Response.json(view(await readStore(), id));
  } catch (e) {
    return bad(e.message, 500);
  }
}

// PUT /api/dsa/questions/:id { code?: { js } | null, notes?: string, opened?: true }
async function save(req, { params }) {
  const id = parseId(params.id);
  if (!id) return bad('Invalid question id');
  const body = await readJson(req);
  if (!body || typeof body !== 'object') return bad('Expected a JSON body');
  if (body.code !== undefined && body.code !== null && !isText(body.code?.js)) return bad('code must be { js: string } or null');
  if (body.notes !== undefined && !isText(body.notes)) return bad('notes must be a string');

  const data = await updateStore((d) => {
    if (body.code === null) delete d.dsa.code[id];
    else if (body.code) d.dsa.code[id] = { js: body.code.js, savedAt: new Date().toISOString() };
    if (body.notes !== undefined) {
      if (body.notes) d.dsa.notes[id] = body.notes;
      else delete d.dsa.notes[id];
    }
    if (body.opened) d.dsa.lastOpened = id;
  });
  return Response.json(view(data, id));
}
export const PUT = save;
export const POST = save; // navigator.sendBeacon can only POST

// DELETE /api/dsa/questions/:id → forget saved code (back to starter)
export async function DELETE(_req, { params }) {
  const id = parseId(params.id);
  if (!id) return bad('Invalid question id');
  const data = await updateStore((d) => {
    delete d.dsa.code[id];
  });
  return Response.json(view(data, id));
}
