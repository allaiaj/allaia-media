// Goddess Creator Club — the waitlist.
// POST /api/waitlist  { name, email, instagram }  adds her to the list.
// GET  /api/waitlist  with Allaia's host code in x-gcp-code returns the list
//                     (?format=csv for a spreadsheet).
//
// Storage is the same Upstash Redis as the community. Until it is connected
// POST answers { ok: true, stored: false } and the page relies on the email
// backup it sends to you as well, so no signup is lost.
//
// Keys
//   gcc:waitlist        hash: email -> JSON { name, email, instagram, at, source }
//   gcc:waitlist:order  sorted set: email -> joined (ms)
import { who } from '../src/data/goddess-access.js';

const redisUrl = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const redisToken = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const configured = () => !!(redisUrl() && redisToken());

async function redis(commands) {
  const r = await fetch(`${redisUrl()}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${redisToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!r.ok) throw new Error(`storage ${r.status}`);
  return (await r.json()).map((x) => {
    if (x.error) throw new Error(x.error);
    return x.result;
  });
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
const fail = (status, error, message) => json({ error, message }, status);

const cleanName = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
const cleanEmail = (s) => {
  const e = String(s ?? '').trim().toLowerCase();
  return e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? e : '';
};
/** Accepts @name, name or an instagram.com link. Returns the bare handle or ''. */
const cleanInstagram = (s) => {
  let h = String(s ?? '').trim();
  const m = h.match(/instagram\.com\/([^/?#\s]+)/i);
  if (m) h = m[1];
  h = h.replace(/^@+/, '').replace(/\/+$/, '');
  return /^[A-Za-z0-9._]{1,30}$/.test(h) ? h.toLowerCase() : '';
};

const csvCell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = "'" + s; // keeps spreadsheets from running it as a formula
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(request) {
  const access = who(request.headers.get('x-gcp-code'), process.env);
  if (!access || !access.host) return fail(401, 'host_only', 'Only Allaia can see the waitlist.');
  if (!configured()) return fail(503, 'not_configured', 'Connect the storage in Vercel to keep the list here.');
  const [emails] = await redis([['ZRANGE', 'gcc:waitlist:order', 0, -1]]);
  const rows = emails.length ? (await redis([['HMGET', 'gcc:waitlist', ...emails]]))[0] : [];
  const people = rows.filter(Boolean).map((r) => JSON.parse(r));
  if (new URL(request.url).searchParams.get('format') === 'csv') {
    const lines = [['Joined', 'Name', 'Email', 'Instagram', 'Profile', 'Retreats'].join(',')].concat(
      people.map((p) => [new Date(p.at).toISOString().slice(0, 16).replace('T', ' '), p.name, p.email, p.instagram, p.instagram ? `https://instagram.com/${p.instagram}` : '', p.retreats ? 'Yes' : ''].map(csvCell).join(',')),
    );
    return new Response(lines.join('\n') + '\n', {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="goddess-creator-club-waitlist.csv"',
        'Cache-Control': 'no-store',
      },
    });
  }
  return json({ count: people.length, people });
}

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return fail(400, 'bad_request', 'Something went wrong. Try again.'); }
  if (body.website) return json({ ok: true, stored: false }); // the hidden field only robots fill in
  const name = cleanName(body.name);
  const email = cleanEmail(body.email);
  const instagram = cleanInstagram(body.instagram);
  if (!name) return fail(400, 'name', 'Add your first name.');
  if (!email) return fail(400, 'email', 'Check your email address.');
  if (!instagram) return fail(400, 'instagram', 'Add your Instagram handle, like @yourname.');
  if (!configured()) return json({ ok: true, stored: false });

  // Signing up twice with the same email updates her name and handle.
  const [existing] = await redis([['HGET', 'gcc:waitlist', email]]);
  const prev = existing ? JSON.parse(existing) : null;
  const person = { name, email, instagram, at: prev ? prev.at : Date.now(), source: String(body.source || '').slice(0, 40), retreats: body.retreats === true || (prev ? !!prev.retreats : false) };
  await redis([
    ['HSET', 'gcc:waitlist', email, JSON.stringify(person)],
    ['ZADD', 'gcc:waitlist:order', 'NX', person.at, email],
  ]);
  return json({ ok: true, stored: true, again: !!prev });
}
