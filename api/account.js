// Goddess Creator Program — client logins.
// GET  /api/account          who is signed in, and her saved work
// POST /api/account {action} signup, login, logout, save, share, unshare,
//                            password, delete, link, reset
//                            and for Allaia: clients, invite, uninvite,
//                            newpassword, tier, remove
//
// Allaia (the one host login) can open a client's saved work, to help her. The
// app and the privacy page tell every client so. No client can see another's.
import { who, TIERS } from '../src/data/goddess-access.js';
import {
  configured, redis, json, fail, sha256, newToken, newUid, emailKey, memberOf, toObj, hashPassword, checkPassword,
  tooMany, sameOrigin, clearCookie, startSession, session, refreshCookie,
} from '../src/server/goddess-accounts.js';

const MAX_WORK = 900_000;
const MAX_PHOTO = 220_000;
const MAX_PHOTOS = 30; // 20 on a board, with room for ones just taken off
const photoId = (s) => (typeof s === 'string' && /^[a-f0-9-]{36}$/.test(s) ? s : '');
const INVITE_DAYS = 30;
const RESET_DAYS = 3;
const clean = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const cleanEmail = (s) => { const e = String(s ?? '').trim().toLowerCase(); return e.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : ''; };
const badPassword = (p) => typeof p !== 'string' || p.length < 8 || p.length > 200;
const cleanUid = (s) => (/^[a-f0-9]{24}$/.test(s) ? s : '');
const ip = (request) => sha256((request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for') || 'x').split(',')[0].trim()).slice(0, 20);
const shape = (u) => ({ uid: u.uid, email: u.email, name: u.name, tier: u.tier, host: u.host });
const off = () => fail(503, 'not_configured', 'Logins are opening soon.');
const PW = 'Use a password with at least 8 characters.';

// Save only if nobody saved in between, and never bring a deleted account back.
const SAVE = `
if redis.call('EXISTS', KEYS[1]) == 0 then return -1 end
local rev = redis.call('HGET', KEYS[2], 'rev') or '0'
if rev ~= ARGV[1] then return -2 end
redis.call('HSET', KEYS[2], 'rev', tonumber(rev) + 1, 'data', ARGV[2])
redis.call('HSET', KEYS[1], 'seen', ARGV[3], 'progress', ARGV[4])
return tonumber(rev) + 1`;

async function work(uid) {
  const [raw, shared] = await redis([['HGETALL', `gca:state:${uid}`], ['HGETALL', `gca:shared:${uid}`]]);
  const s = toObj(raw);
  const at = {};
  for (const [part, v] of Object.entries(toObj(shared))) at[part] = JSON.parse(v).at;
  return { rev: Number(s.rev || 0), data: s.data || null, shared: at };
}

async function photos(uid, list) {
  const ids = (Array.isArray(list) ? list : []).map(photoId).filter(Boolean).slice(0, 6);
  const [got] = ids.length ? await redis([['HMGET', `gca:photos:${uid}`, ...ids]]) : [[]];
  return Object.fromEntries(ids.map((id, i) => [id, got[i]]).filter(([, d]) => d));
}

/** Everything about one person: her login, her work, her posts and replies. */
async function erase(uid) {
  const [email] = await redis([['HGET', `gca:user:${uid}`, 'email']]);
  if (!email) return;
  const member = memberOf(uid);
  const [ids, challenges] = await redis([['LRANGE', 'gcp:posts', 0, -1], ['HKEYS', 'gcp:challenges']]);
  const posts = ids.length ? await redis(ids.map((id) => ['HGETALL', `gcp:post:${id}`])) : [];
  const cut = [];
  posts.forEach((raw, i) => {
    const h = toObj(raw), key = `gcp:post:${ids[i]}`;
    if (h.p && JSON.parse(h.p).by === member) { cut.push(['DEL', key], ['LREM', 'gcp:posts', 0, ids[i]]); return; }
    for (const [k, v] of Object.entries(h)) {
      if (k === `h:${member}` || (k.startsWith('r:') && JSON.parse(v).by === member)) cut.push(['HDEL', key, k]);
    }
  });
  await redis([
    ['DEL', `gca:user:${uid}`, `gca:state:${uid}`, `gca:shared:${uid}`, `gca:photos:${uid}`, emailKey(email), `gcp:profile:${member}`],
    ['SREM', 'gca:users', uid], ['ZREM', 'gcp:members', member], ...(challenges || []).map((c) => ['SREM', `gcp:chdone:${c}`, member]), ...cut,
  ]);
}

async function readLink(token) {
  if (!/^[\w-]{40,50}$/.test(token || '')) return null;
  const [raw] = await redis([['GET', `gca:link:${sha256(token)}`]]);
  return raw ? { ...JSON.parse(raw), hash: sha256(token) } : null;
}
const GONE = 'This link was already used, or it is too old. Ask Allaia for a new one.';

export async function GET(request) {
  if (!configured()) return off();
  try {
    const me = await session(request);
    if (!me) return json({ user: null });
    return json({ user: shape(me), ...(await work(me.uid)) }, 200, { 'Set-Cookie': refreshCookie(me) });
  } catch {
    return fail(502, 'storage', 'Your work could not load. Try again in a minute.');
  }
}

export async function POST(request) {
  if (!configured()) return off();
  if (!sameOrigin(request)) return fail(403, 'origin', 'Open the app and try again.');
  let b;
  try {
    const text = await request.text();
    if (text.length > MAX_WORK * 2) return fail(413, 'too_big', 'That is too much to save at once.');
    b = JSON.parse(text);
  } catch { return fail(400, 'bad_body', 'Something went wrong. Try again.'); }
  try {
    return await act(request, b || {});
  } catch {
    return fail(502, 'storage', 'That did not save. Try again in a minute.');
  }
}

async function act(request, b) {
  // ------------------------------------------------- before she is signed in
  if (b.action === 'link') {
    if (await tooMany(`link:${ip(request)}`, 60, 900)) return fail(429, 'slow', 'Too many tries. Wait 15 minutes.');
    const l = await readLink(b.token);
    return l ? json({ kind: l.kind, name: l.name, email: l.email || '' }) : fail(410, 'gone', GONE);
  }

  if (b.action === 'signup') {
    if (await tooMany(`signup:${ip(request)}`, 30, 3600)) return fail(429, 'slow', 'Too many tries. Wait an hour, or email Allaia.');
    const link = b.token ? await readLink(b.token) : null;
    if (b.token && link?.kind !== 'invite') return fail(410, 'gone', GONE);
    const access = link ? { tier: link.tier, host: false } : who(b.code, process.env);
    if (!access) return fail(401, 'bad_code', 'That code does not match. Check your welcome email, or email Allaia.');
    const email = cleanEmail(b.email);
    const name = clean(b.name, 40);
    if (!name) return fail(400, 'no_name', 'Add your first name.');
    if (!email) return fail(400, 'bad_email', 'Check your email address.');
    if (badPassword(b.password)) return fail(400, 'bad_password', PW);
    const pw = await hashPassword(b.password);
    const uid = newUid();
    const [mine] = await redis([['SET', emailKey(email), uid, 'NX']]);
    if (!mine) return fail(409, 'taken', 'There is already a login with this email. Sign in instead.');
    // One host, ever. The host code alone never opens client answers again.
    if (access.host) {
      const [claimed] = await redis([['SET', 'gca:host', uid, 'NX']]);
      if (!claimed) { await redis([['DEL', emailKey(email)]]); return fail(409, 'host_taken', 'Allaia already has a login. Sign in instead.'); }
    }
    if (link) {
      const [used] = await redis([['DEL', `gca:link:${link.hash}`], ['SREM', 'gca:invites', link.hash]]);
      if (!used) { await redis([['DEL', emailKey(email)]]); return fail(410, 'gone', GONE); }
    }
    const now = Date.now();
    await redis([
      ['HSET', `gca:user:${uid}`, 'email', email, 'name', name, 'tier', access.tier, 'host', access.host ? '1' : '0', 'created', now, 'seen', now, 'pw', pw, 'sv', '1'],
      ['SADD', 'gca:users', uid],
    ]);
    return json({ user: { uid, email, name, tier: access.tier, host: access.host }, rev: 0, data: null, shared: {} }, 200, { 'Set-Cookie': await startSession(uid, 1) });
  }

  if (b.action === 'login') {
    const email = cleanEmail(b.email);
    const from = ip(request);
    if ((await tooMany(`login:${from}`, 40, 900)) || (await tooMany(`login:${from}:${sha256(email)}`, 10, 900)) || (await tooMany(`login:${sha256(email)}`, 60, 900))) {
      return fail(429, 'slow', 'Too many tries. Wait 15 minutes, then try again.');
    }
    const [uid] = await redis([['GET', emailKey(email)]]);
    const user = uid ? toObj((await redis([['HGETALL', `gca:user:${uid}`]]))[0]) : {};
    if (!(await checkPassword(b.password ?? '', user.pw))) return fail(401, 'bad_login', 'That email and password do not match.');
    await redis([['DEL', `gca:rl:login:${from}:${sha256(email)}`]]);
    return json({ user: shape({ uid, ...user, host: user.host === '1' }), ...(await work(uid)) }, 200, { 'Set-Cookie': await startSession(uid, user.sv) });
  }

  if (b.action === 'reset') {
    if (await tooMany(`reset:${ip(request)}`, 30, 900)) return fail(429, 'slow', 'Too many tries. Wait 15 minutes.');
    if (badPassword(b.password)) return fail(400, 'bad_password', PW);
    const link = await readLink(b.token);
    if (link?.kind !== 'reset') return fail(410, 'gone', GONE);
    const pw = await hashPassword(b.password);
    const [used] = await redis([['DEL', `gca:link:${link.hash}`]]);
    const [exists] = await redis([['EXISTS', `gca:user:${link.uid}`]]);
    if (!used || !exists) return fail(410, 'gone', GONE);
    const [, sv, raw] = await redis([['HSET', `gca:user:${link.uid}`, 'pw', pw], ['HINCRBY', `gca:user:${link.uid}`, 'sv', 1], ['HGETALL', `gca:user:${link.uid}`]]);
    const user = toObj(raw);
    return json({ user: shape({ uid: link.uid, ...user, host: user.host === '1' }), ...(await work(link.uid)) }, 200, { 'Set-Cookie': await startSession(link.uid, sv) });
  }

  const me = await session(request);
  if (b.action === 'logout') {
    if (me) await redis([['DEL', me.key]]);
    return json({ ok: true }, 200, { 'Set-Cookie': clearCookie() });
  }
  if (!me) return fail(401, 'signed_out', 'Sign in again to keep your work safe.');

  // ---------------------------------------------------------------- her work
  if (b.action === 'save') {
    if (b.uid !== me.uid) return fail(401, 'signed_out', 'Sign in again to keep your work safe.');
    if (typeof b.data !== 'string' || b.data.length > MAX_WORK || !Number.isInteger(b.rev)) return fail(413, 'too_big', 'Your work is too big to save. Email Allaia.');
    JSON.parse(b.data);
    const progress = JSON.stringify({ pct: Math.max(0, Math.min(100, Math.round(Number(b.progress?.pct) || 0))), module: clean(b.progress?.module, 60) });
    const [rev] = await redis([['EVAL', SAVE, 2, `gca:user:${me.uid}`, `gca:state:${me.uid}`, String(b.rev), b.data, Date.now(), progress]]);
    if (rev === -1) return fail(401, 'signed_out', 'Sign in again to keep your work safe.');
    if (rev === -2) return json({ error: 'newer', ...(await work(me.uid)) }, 409);
    return json({ rev });
  }

  // Her vision board photos. Only pictures the app made: small JPEGs.
  if (b.action === 'photo') {
    const id = photoId(b.id);
    if (!id || typeof b.data !== 'string' || b.data.length > MAX_PHOTO || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(b.data)) return fail(400, 'bad_photo', 'That photo could not be saved.');
    const key = `gca:photos:${me.uid}`;
    const [ids, raw] = await redis([['HKEYS', key], ['HGET', `gca:state:${me.uid}`, 'data']]);
    if (!ids.includes(id) && ids.length >= MAX_PHOTOS) {
      // Full: let go of the ones that are not on her saved board any more.
      const on = new Set((raw ? JSON.parse(raw).board?.photos || [] : []).map((p) => p.id));
      const old = ids.filter((x) => !on.has(x));
      if (!old.length) return fail(409, 'full', 'Your board is full.');
      await redis([['HDEL', key, ...old]]);
    }
    await redis([['HSET', key, id, b.data]]);
    return json({ ok: true });
  }
  if (b.action === 'photo-remove') {
    if (photoId(b.id)) await redis([['HDEL', `gca:photos:${me.uid}`, b.id]]);
    return json({ ok: true });
  }
  if (b.action === 'photos') return json({ photos: await photos(me.uid, b.ids) });

  if (b.action === 'share' || b.action === 'unshare') {
    // One for each weekly 1:1 call.
    const part = [1, 2, 3, 4, 5, 6].includes(b.part) ? String(b.part) : null;
    if (!part) return fail(400, 'bad_part', 'Something went wrong. Try again.');
    if (b.action === 'unshare') { await redis([['HDEL', `gca:shared:${me.uid}`, part]]); return json({ ok: true }); }
    const items = (Array.isArray(b.items) ? b.items : []).slice(0, 80)
      .map((x) => ({ q: String(x?.q ?? '').slice(0, 300), a: String(x?.a ?? '').slice(0, 8000) })).filter((x) => x.a.trim());
    if (!items.length) return fail(400, 'empty', 'Nothing written yet. Do the modules first.');
    const at = Date.now();
    await redis([['HSET', `gca:shared:${me.uid}`, part, JSON.stringify({ at, items })]]);
    return json({ ok: true, at });
  }

  if (b.action === 'password' || b.action === 'delete') {
    if (await tooMany(`pw:${me.uid}`, 10, 900)) return fail(429, 'slow', 'Too many tries. Wait 15 minutes.');
    if (!(await checkPassword(b.password ?? '', me.pw))) return fail(403, 'bad_login', 'That is not your current password.');
    if (b.action === 'delete') {
      if (me.host) return fail(400, 'host', 'The host login cannot be deleted here.');
      await erase(me.uid);
      await redis([['DEL', me.key]]);
      return json({ ok: true }, 200, { 'Set-Cookie': clearCookie() });
    }
    if (badPassword(b.next)) return fail(400, 'bad_password', PW);
    const [, sv] = await redis([['HSET', `gca:user:${me.uid}`, 'pw', await hashPassword(b.next)], ['HINCRBY', `gca:user:${me.uid}`, 'sv', 1]]);
    return json({ ok: true }, 200, { 'Set-Cookie': await startSession(me.uid, sv) });
  }

  // ------------------------------------------------------------ Allaia only
  if (!me.host) return fail(403, 'host_only', 'Only Allaia can do that.');

  if (b.action === 'clients') {
    const [uids, links] = await redis([['SMEMBERS', 'gca:users'], ['SMEMBERS', 'gca:invites']]);
    const rows = uids.length ? await redis(uids.flatMap((u) => [['HGETALL', `gca:user:${u}`], ['HGETALL', `gca:shared:${u}`]])) : [];
    const clients = uids.map((uid, i) => {
      const u = toObj(rows[i * 2]);
      if (!u.email || u.host === '1') return null;
      const shared = Object.entries(toObj(rows[i * 2 + 1])).map(([part, v]) => ({ part: Number(part), ...JSON.parse(v) })).sort((x, y) => x.part - y.part);
      return { uid, name: u.name, email: u.email, tier: u.tier, created: Number(u.created), seen: Number(u.seen), progress: u.progress ? JSON.parse(u.progress) : null, shared };
    }).filter(Boolean).sort((x, y) => y.seen - x.seen);
    const raw = links.length ? await redis(links.map((h) => ['GET', `gca:link:${h}`])) : [];
    const old = links.filter((_, i) => !raw[i]);
    if (old.length) await redis([['SREM', 'gca:invites', ...old]]);
    const invites = links.map((id, i) => (raw[i] ? { id, name: JSON.parse(raw[i]).name, tier: JSON.parse(raw[i]).tier, at: JSON.parse(raw[i]).at } : null)).filter(Boolean).sort((x, y) => y.at - x.at);
    return json({ clients, invites });
  }

  if (b.action === 'invite') {
    const name = clean(b.name, 40);
    if (!name) return fail(400, 'no_name', 'Add her first name.');
    if (!TIERS.includes(b.tier)) return fail(400, 'bad_tier', 'Choose her level.');
    const token = newToken();
    await redis([
      ['SET', `gca:link:${sha256(token)}`, JSON.stringify({ kind: 'invite', name, tier: b.tier, at: Date.now() }), 'EX', INVITE_DAYS * 86400],
      ['SADD', 'gca:invites', sha256(token)],
    ]);
    return json({ token, days: INVITE_DAYS });
  }
  if (b.action === 'uninvite') {
    if (!/^[a-f0-9]{64}$/.test(b.id)) return fail(400, 'bad_id', 'Something went wrong. Try again.');
    await redis([['DEL', `gca:link:${b.id}`], ['SREM', 'gca:invites', b.id]]);
    return json({ ok: true });
  }

  const uid = cleanUid(b.uid);
  const [name, email, host] = uid ? (await redis([['HMGET', `gca:user:${uid}`, 'name', 'email', 'host']]))[0] : [];
  if (!email || host === '1') return fail(404, 'gone', 'That client is not here any more.');

  if (b.action === 'client') {
    const [data] = await redis([['HGET', `gca:state:${uid}`, 'data']]);
    return json({ data: data || null });
  }

  if (b.action === 'clientphotos') return json({ photos: await photos(uid, b.ids) });

  if (b.action === 'newpassword') {
    const token = newToken();
    await redis([['SET', `gca:link:${sha256(token)}`, JSON.stringify({ kind: 'reset', uid, name, email }), 'EX', RESET_DAYS * 86400]]);
    return json({ token, days: RESET_DAYS });
  }
  if (b.action === 'tier') {
    if (!TIERS.includes(b.tier)) return fail(400, 'bad_tier', 'Choose her level.');
    await redis([['HSET', `gca:user:${uid}`, 'tier', b.tier]]);
    return json({ ok: true });
  }
  if (b.action === 'remove') { await erase(uid); return json({ ok: true }); }
  return fail(400, 'bad_action', 'Something went wrong. Try again.');
}
