// Lists RSVPs for the organisers, and lets them remove one.
// ADMIN_PASSWORD and DATABASE_URL are set in Vercel, never in this repository.
import { neon } from '@neondatabase/serverless';
import { createHash, timingSafeEqual } from 'node:crypto';

const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
const digest = s => createHash('sha256').update(String(s)).digest();

async function allowed(request) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return 'unset';
  const given = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (given && timingSafeEqual(digest(given), digest(expected))) return 'ok';
  await new Promise(r => setTimeout(r, 800)); // slows down password guessing
  return 'no';
}

async function guard(request) {
  const a = await allowed(request);
  if (a === 'unset') return reply(503, { error: 'Vercel-এ ADMIN_PASSWORD সেট করা হয়নি।' });
  if (a === 'no') return reply(401, { error: 'Password ভুল হয়েছে।' });
  return null;
}

export async function GET(request) {
  const stop = await guard(request); if (stop) return stop;
  try {
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`select id, name, whatsapp, guests, created_at, updated_at from rsvps order by created_at desc`;
    return reply(200, { rows });
  } catch (error) {
    console.error('Admin list failed:', error.code ?? error.name);
    return reply(500, { error: 'Database থেকে তালিকা আনা যায়নি।' });
  }
}

export async function DELETE(request) {
  const stop = await guard(request); if (stop) return stop;
  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id < 1) return reply(400, { error: 'ভুল অনুরোধ।' });
  try {
    const sql = neon(process.env.DATABASE_URL);
    const gone = await sql`delete from rsvps where id = ${id} returning id`;
    return reply(gone.length ? 200 : 404, gone.length ? { ok: true } : { error: 'এই সাড়াটি আর নেই।' });
  } catch (error) {
    console.error('Admin delete failed:', error.code ?? error.name);
    return reply(500, { error: 'মুছে ফেলা যায়নি।' });
  }
}
