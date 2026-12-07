import { bad, parseId, readJson, readStore, updateStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

// Same contract as /api/progress, but for the DSA track (stored under data.dsa).
const summary = (d) => ({ solved: d.dsa.solved, lastOpened: d.dsa.lastOpened, savedCode: Object.keys(d.dsa.code).map(Number) });

// GET /api/dsa/progress → { solved: { [id]: isoDate }, lastOpened, savedCode: [ids] }
export async function GET() {
  try {
    return Response.json(summary(await readStore()));
  } catch (e) {
    return bad(e.message, 500);
  }
}

// POST /api/dsa/progress { id, solved: boolean }
export async function POST(req) {
  const body = await readJson(req);
  const id = parseId(body?.id);
  if (!id || typeof body.solved !== 'boolean') return bad('Expected { id: number, solved: boolean }');
  const data = await updateStore((d) => {
    if (body.solved) d.dsa.solved[id] = d.dsa.solved[id] ?? new Date().toISOString();
    else delete d.dsa.solved[id];
  });
  return Response.json(summary(data));
}

// DELETE /api/dsa/progress { ids?: number[] } → reset solved status. Code is kept.
export async function DELETE(req) {
  const body = await readJson(req);
  const ids = Array.isArray(body?.ids) ? body.ids.map(parseId).filter(Boolean) : null;
  const data = await updateStore((d) => {
    if (ids) ids.forEach((id) => delete d.dsa.solved[id]);
    else d.dsa.solved = {};
  });
  return Response.json(summary(data));
}
