import { CALENDAR_YEAR } from '../src/config';
import { emptyProgress, parseProgress } from '../src/lib/storage';
import { authorize } from './access';

interface Statement {
  bind(...values: (string | number)[]): Statement;
  all<T>(): Promise<{ results: T[] }>;
}
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  DB: {
    prepare(sql: string): Statement;
    batch(statements: Statement[]): Promise<unknown>;
  };
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ALLOWED_EMAIL?: string;
}

const noStore = { 'Cache-Control': 'private, no-store' };
const failure = (status: number) => new Response(null, { status, headers: noStore });

async function progress(request: Request, env: Env, email: string) {
  if (request.method !== 'POST') return new Response(null, {
    status: 405, headers: { ...noStore, Allow: 'POST' },
  });
  if (request.headers.get('Origin') !== new URL(request.url).origin ||
      !request.headers.get('Content-Type')?.startsWith('application/json')) return failure(403);

  if (Number(request.headers.get('Content-Length')) > 4096) return failure(413);
  const body = await request.text();
  if (body.length > 4096) return failure(413);
  const incoming = parseProgress(body);
  const hinted = new Set(incoming.hinted);
  const changedDays = new Set([...Object.keys(incoming.completed).map(Number), ...hinted]);
  if (changedDays.size) {
    await env.DB.batch([...changedDays].map((day) => {
      const method = incoming.completed[day];
      return env.DB.prepare(
        'INSERT INTO progress (email, calendar_year, day, completion, hinted) VALUES (?, ?, ?, ?, ?) ' +
        'ON CONFLICT (email, calendar_year, day) DO UPDATE SET ' +
        'completion = MAX(completion, excluded.completion), hinted = MAX(hinted, excluded.hinted)',
      ).bind(email, CALENDAR_YEAR, day, method === 'solved' ? 2 : method === 'revealed' ? 1 : 0, hinted.has(day) ? 1 : 0);
    }));
  }

  const { results } = await env.DB.prepare(
    'SELECT day, completion, hinted FROM progress WHERE email = ? AND calendar_year = ? ORDER BY day',
  ).bind(email, CALENDAR_YEAR).all<{ day: number; completion: number; hinted: number }>();
  const saved = emptyProgress();
  for (const row of results) {
    if (row.completion) saved.completed[row.day] = row.completion === 2 ? 'solved' : 'revealed';
    if (row.hinted) saved.hinted.push(row.day);
  }
  return Response.json(saved, { headers: noStore });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const team = env.ACCESS_TEAM_DOMAIN?.trim().toLowerCase();
    const audience = env.ACCESS_AUD?.trim();
    const allowedEmail = env.ALLOWED_EMAIL?.trim().toLowerCase();
    // Even before the Access policy exists, no request can get the page or a photo.
    if (!team || !audience || !allowedEmail) return failure(503);
    const email = await authorize(request.headers.get('Cf-Access-Jwt-Assertion'), team, audience, allowedEmail);
    if (!email) return failure(403);

    const path = new URL(request.url).pathname;
    if (path === '/api/progress') return progress(request, env, email);
    if (path.startsWith('/api/')) return failure(404);
    const asset = await env.ASSETS.fetch(request);
    const response = new Response(asset.body, asset);
    response.headers.set('Cache-Control', noStore['Cache-Control']);
    return response;
  },
};
