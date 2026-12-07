import { bad, readStore } from '@/lib/store';

export const dynamic = 'force-dynamic';

// GET /api/export → the whole data/user-data.json (used by "Download progress").
export async function GET() {
  try {
    return Response.json(await readStore());
  } catch (e) {
    return bad(e.message, 500);
  }
}
