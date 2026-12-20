// Saves an RSVP from the event page. DATABASE_URL is set in Vercel, never in this repository.
import { neon } from '@neondatabase/serverless';

const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request) {
  let body;
  try {
    const raw = await request.text();
    if (raw.length > 2000) return reply(413, { error: 'Too much text.' });
    body = JSON.parse(raw);
  } catch {
    return reply(400, { error: 'Please check the form and try again.' });
  }
  if (!body || typeof body !== 'object') return reply(400, { error: 'Please check the form and try again.' });

  // Hidden field that only bots fill in
  if (body.website) return reply(200, { ok: true });

  const name = String(body.name ?? '').replace(/\s+/g, ' ').trim();
  const whatsapp = String(body.whatsapp ?? '').replace(/[\s()-]/g, '').replace(/^\+?88/, '');
  const guests = Number(body.guests);
  if (!name || name.length > 100) return reply(400, { error: 'Please enter your full name.' });
  if (!/^01\d{9}$/.test(whatsapp)) return reply(400, { error: 'Please enter an 11-digit WhatsApp number starting with 01.' });
  if (!Number.isInteger(guests) || guests < 1 || guests > 5) return reply(400, { error: 'Guests must be between 1 and 5.' });

  try {
    const sql = neon(process.env.DATABASE_URL);
    // The same person sending the form again updates their guest count
    await sql`
      insert into rsvps (name, whatsapp, guests) values (${name}, ${whatsapp}, ${guests})
      on conflict (whatsapp, lower(name)) do update set guests = excluded.guests, updated_at = now()`;
    return reply(200, { ok: true });
  } catch (error) {
    console.error('RSVP not saved:', error.code ?? error.name);
    return reply(500, { error: 'not saved' });
  }
}
