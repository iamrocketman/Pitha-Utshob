// Saves an RSVP from the event page. DATABASE_URL is set in Vercel, never in this repository.
import { neon } from '@neondatabase/serverless';

const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request) {
  let body;
  try {
    const raw = await request.text();
    if (raw.length > 2000) return reply(413, { error: 'লেখা অনেক বেশি হয়ে গেছে।' });
    body = JSON.parse(raw);
  } catch {
    return reply(400, { error: 'Form-টি দেখে আবার চেষ্টা করুন।' });
  }
  if (!body || typeof body !== 'object') return reply(400, { error: 'Form-টি দেখে আবার চেষ্টা করুন।' });

  // Hidden field that only bots fill in
  if (body.website) return reply(200, { ok: true });

  const name = String(body.name ?? '').replace(/\s+/g, ' ').trim();
  const whatsapp = String(body.whatsapp ?? '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[\s()-]/g, '').replace(/^\+?88/, '');
  const guests = body.guests === undefined ? 1 : Number(body.guests);
  if (!name || name.length > 100) return reply(400, { error: 'আপনার নাম লিখুন।' });
  if (!/^01\d{9}$/.test(whatsapp)) return reply(400, { error: '০১ দিয়ে শুরু ১১ সংখ্যার WhatsApp নম্বর লিখুন।' });
  if (!Number.isInteger(guests) || guests < 1 || guests > 5) return reply(400, { error: '১ থেকে ৫ জনের মধ্যে বেছে নিন।' });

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
