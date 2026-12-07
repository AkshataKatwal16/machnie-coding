import { bad, parseId, readJson, readStore, updateStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

// Same contract as /api/progress, but for the React Native track (stored under data.rn).
const summary = (d) => ({ solved: d.rn.solved, lastOpened: d.rn.lastOpened, savedCode: Object.keys(d.rn.code).map(Number) });

// GET /api/rn/progress → { solved: { [id]: isoDate }, lastOpened, savedCode: [ids] }
export async function GET() {
  try {
    return Response.json(summary(await readStore()));
  } catch (e) {
    return bad(e.message, 500);
  }
}

// POST /api/rn/progress { id, solved: boolean }
export async function POST(req) {
  const body = await readJson(req);
  const id = parseId(body?.id);
  if (!id || typeof body.solved !== 'boolean') return bad('Expected { id: number, solved: boolean }');
  const data = await updateStore((d) => {
    if (body.solved) d.rn.solved[id] = d.rn.solved[id] ?? new Date().toISOString();
    else delete d.rn.solved[id];
  });
  return Response.json(summary(data));
}

// DELETE /api/rn/progress { ids?: number[] } → reset solved status. Code is kept.
export async function DELETE(req) {
  const body = await readJson(req);
  const ids = Array.isArray(body?.ids) ? body.ids.map(parseId).filter(Boolean) : null;
  const data = await updateStore((d) => {
    if (ids) ids.forEach((id) => delete d.rn.solved[id]);
    else d.rn.solved = {};
  });
  return Response.json(summary(data));
}
