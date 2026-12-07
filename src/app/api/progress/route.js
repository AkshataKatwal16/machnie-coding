import { bad, parseId, readJson, readStore, updateStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

const summary = (d) => ({ solved: d.solved, lastOpened: d.lastOpened, savedCode: Object.keys(d.code).map(Number) });

// GET /api/progress → { solved: { [id]: isoDate }, lastOpened, savedCode: [ids] }
export async function GET() {
  try {
    return Response.json(summary(await readStore()));
  } catch (e) {
    return bad(e.message, 500);
  }
}

// POST /api/progress { id, solved: boolean } → mark / unmark a question as solved
export async function POST(req) {
  const body = await readJson(req);
  const id = parseId(body?.id);
  if (!id || typeof body.solved !== 'boolean') return bad('Expected { id: number, solved: boolean }');
  const data = await updateStore((d) => {
    if (body.solved) d.solved[id] = d.solved[id] ?? new Date().toISOString();
    else delete d.solved[id];
  });
  return Response.json(summary(data));
}

// DELETE /api/progress { ids?: number[] } → reset solved status (all, or only the given ids). Code is kept.
export async function DELETE(req) {
  const body = await readJson(req);
  const ids = Array.isArray(body?.ids) ? body.ids.map(parseId).filter(Boolean) : null;
  const data = await updateStore((d) => {
    if (ids) ids.forEach((id) => delete d.solved[id]);
    else d.solved = {};
  });
  return Response.json(summary(data));
}
