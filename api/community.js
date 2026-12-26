// Goddess Creator Program — the community wall.
// A Vercel function: GET /api/community reads the wall, POST changes it.
// Only signed-in clients get in (api/account.js). Allaia's own login is the
// host, so nobody can post as her with a code.
//
// Storage is Upstash Redis over its REST API, connected from Vercel's
// Storage tab. Until it is connected the wall answers 503 and the app shows
// "opening soon".
//
// Keys
//   gcp:posts          list of post ids, newest first (kept to 500)
//   gcp:post:<id>      hash: "p" -> post JSON, "h:<member>" -> heart,
//                      "r:<id>" -> reply JSON
//   gcp:pinned         the id of the post Allaia pinned
//   gcp:members        sorted set: member -> last active (ms), for the circle
//   gcp:profile:<member>  JSON: name, handle, becoming, sun/moon/rising signs
//   gcp:challenges     hash: id -> JSON. The id is d or w and its first day, so
//                      there is one challenge a day and one a week
//   gcp:chdone:<id>    set of the members who did it
//   gcp:rl:<action>:<member>  a 3-second lock against double posting
import { randomBytes } from 'node:crypto';
import { configured, redis, json, fail, memberOf, toObj, sameOrigin, session } from '../src/server/goddess-accounts.js';

const CATEGORIES = ['win', 'intro', 'question', 'accountability', 'gratitude', 'spoiled'];
const FEED = 40;
const LIMITS = { post: 1200, reply: 500, name: 40, becoming: 120 };
const CIRCLE = 80;

const validDay = (s) => /^20\d\d-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
const dayFrom = (ms) => new Date(Date.now() + ms).toISOString().slice(0, 10);
const newId = () => Date.now().toString(36) + randomBytes(3).toString('hex');
const clean = (s, max) => String(s ?? '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
// Sun, moon and rising as sign numbers 0-11; rising may be unknown.
const cleanSigns = (x) => {
  if (!Array.isArray(x) || x.length < 2) return null;
  const v = x.slice(0, 3).map((n) => (Number.isInteger(n) && n >= 0 && n < 12 ? n : null));
  return v[0] == null || v[1] == null ? null : v;
};
const cleanHandle = (s) => {
  const h = String(s ?? '').trim().replace(/^@/, '');
  return /^[A-Za-z0-9._]{1,30}$/.test(h) ? h : '';
};

/** Returns the signed-in member, or a Response. */
async function caller(request) {
  if (!configured()) return fail(503, 'not_configured', 'The community is opening soon.');
  let me;
  try { me = await session(request); } catch { return fail(502, 'storage', 'The community could not load. Try again in a minute.'); }
  if (!me) return fail(401, 'signed_out', 'Create your login to join the conversation.');
  return { tier: me.tier, host: me.host, member: memberOf(me.uid) };
}

function shape(id, hash, me) {
  if (!hash || !hash.p) return null;
  const p = JSON.parse(hash.p);
  let hearts = 0, hearted = false;
  const replies = [];
  for (const [k, v] of Object.entries(hash)) {
    if (k.startsWith('h:')) { hearts++; if (k === 'h:' + me.member) hearted = true; }
    else if (k.startsWith('r:')) {
      const r = JSON.parse(v);
      replies.push({ id: k.slice(2), text: r.text, name: r.name, host: !!r.host, at: r.at, mine: r.by === me.member });
    }
  }
  replies.sort((a, b) => a.at - b.at);
  return {
    id, category: p.category, text: p.text, name: p.name, handle: p.handle || '', host: !!p.host,
    signs: p.signs || null, who: p.by, at: p.at, mine: p.by === me.member, hearts, hearted, replies,
  };
}

/** Goddesses see what has started, wherever they live. Allaia also sees what is planned. */
async function challenges(me) {
  const [raw] = await redis([['HGETALL', 'gcp:challenges']]);
  const H = 3600e3, from = dayFrom(-9 * 24 * H), to = dayFrom(14 * H);
  const list = Object.values(toObj(raw) || {}).map((s) => JSON.parse(s)).filter((c) => c.start >= from && (me.host || c.start <= to));
  if (!list.length) return [];
  const done = await redis(list.map((c) => ['SMEMBERS', `gcp:chdone:${c.id}`]));
  const who = me.host ? [...new Set(done.flat())] : [];
  const cards = who.length ? (await redis([['MGET', ...who.map((m) => `gcp:profile:${m}`)]]))[0] : [];
  const name = (m) => { const c = cards[who.indexOf(m)]; return c ? JSON.parse(c).name : 'someone new'; };
  return list.map((c, i) => ({ ...c, count: done[i].length, mine: done[i].includes(me.member), ...(me.host ? { names: done[i].map(name) } : {}) }));
}

export async function GET(request) {
  const me = await caller(request);
  if (me instanceof Response) return me;
  try {
    if (new URL(request.url, 'http://x').searchParams.get('only') === 'challenges') return json({ challenges: await challenges(me) });
    const [ids, pinned, members, memberCount, postCount] = await redis([
      ['LRANGE', 'gcp:posts', 0, FEED - 1], ['GET', 'gcp:pinned'],
      ['ZRANGE', 'gcp:members', 0, CIRCLE - 1, 'REV'], ['ZCARD', 'gcp:members'], ['LLEN', 'gcp:posts'],
    ]);
    const all = pinned && !ids.includes(pinned) ? [pinned, ...ids] : ids;
    const [hashes, profiles] = await Promise.all([
      all.length ? redis(all.map((id) => ['HGETALL', `gcp:post:${id}`])) : [],
      members.length ? redis([['MGET', ...members.map((m) => `gcp:profile:${m}`)]]).then((r) => r[0]) : [],
    ]);
    const posts = all.map((id, i) => shape(id, toObj(hashes[i]), me)).filter(Boolean);
    const circle = members
      .map((m, i) => {
        if (!profiles[i]) return null;
        const p = JSON.parse(profiles[i]);
        return { who: m, name: p.name, handle: p.handle || '', becoming: p.becoming || '', signs: p.signs || null, host: !!p.host, me: m === me.member };
      })
      .filter(Boolean);
    return json({
      posts, pinned: posts.some((p) => p.id === pinned) ? pinned : null, host: me.host, me: me.member,
      circle, stats: { members: memberCount, posts: postCount },
    });
  } catch (e) {
    return fail(502, 'storage', 'The community could not load. Try again in a minute.');
  }
}

export async function POST(request) {
  if (!sameOrigin(request)) return fail(403, 'origin', 'Open the app and try again.');
  const me = await caller(request);
  if (me instanceof Response) return me;
  let body;
  try { body = await request.json(); } catch { return fail(400, 'bad_body', 'Something went wrong. Try again.'); }
  const action = body?.action;
  const key = (id) => `gcp:post:${String(id).replace(/[^a-z0-9]/g, '')}`;
  const name = me.host ? 'Allaia' : clean(body.name, LIMITS.name);

  try {
    // One post or reply every few seconds per member.
    if (action === 'post' || action === 'reply') {
      if (!name) return fail(400, 'no_name', 'Add your name first.');
      const [ok] = await redis([['SET', `gcp:rl:${action}:${me.member}`, '1', 'NX', 'EX', 3]]);
      if (!ok) return fail(429, 'slow', 'Give it a few seconds, then post again.');
    }

    if (action === 'post') {
      const text = clean(body.text, LIMITS.post);
      const category = CATEGORIES.includes(body.category) ? body.category : 'win';
      if (!text) return fail(400, 'empty', 'Write something first.');
      const id = newId();
      const post = { category, text, name, handle: cleanHandle(body.handle), signs: cleanSigns(body.signs), host: me.host, tier: me.tier, by: me.member, at: Date.now() };
      await redis([
        ['HSET', key(id), 'p', JSON.stringify(post)],
        ['LPUSH', 'gcp:posts', id],
        ['LTRIM', 'gcp:posts', 0, 499],
        // Posting keeps her near the top of the circle, if she is in it.
        ['ZADD', 'gcp:members', 'XX', Date.now(), me.member],
      ]);
      return json({ ok: true, id });
    }

    // Her card in the circle. circle: false takes her out of it.
    if (action === 'profile') {
      const [ok] = await redis([['SET', `gcp:rl:profile:${me.member}`, '1', 'NX', 'EX', 2]]);
      if (!ok) return fail(429, 'slow', 'Give it a few seconds, then save again.');
      if (body.circle === false) {
        await redis([['ZREM', 'gcp:members', me.member], ['DEL', `gcp:profile:${me.member}`]]);
        return json({ ok: true });
      }
      if (!name) return fail(400, 'no_name', 'Add your name first.');
      const profile = {
        name, handle: cleanHandle(body.handle), becoming: clean(body.becoming, LIMITS.becoming).replace(/\n/g, ' '),
        signs: cleanSigns(body.signs), host: me.host,
      };
      await redis([
        ['SET', `gcp:profile:${me.member}`, JSON.stringify(profile)],
        ['ZADD', 'gcp:members', Date.now(), me.member],
      ]);
      return json({ ok: true });
    }

    if (action === 'challenge' || action === 'challenge-delete') {
      if (!me.host) return fail(403, 'host_only', 'Only Allaia can set a challenge.');
      if (action === 'challenge-delete') {
        const id = String(body.id).replace(/[^a-z0-9-]/g, '');
        await redis([['HDEL', 'gcp:challenges', id], ['DEL', `gcp:chdone:${id}`]]);
        return json({ ok: true });
      }
      const title = clean(body.title, 80).replace(/\n/g, ' '), text = clean(body.text, 600), start = String(body.start || '');
      if (!title || !text) return fail(400, 'empty', 'Write the challenge first.');
      if (!['day', 'week'].includes(body.kind) || !validDay(start) || (body.kind === 'week' && new Date(start).getUTCDay() !== 1)) return fail(400, 'bad_day', 'Choose a day.');
      const id = `${body.kind[0]}${start}`;
      await redis([['HSET', 'gcp:challenges', id, JSON.stringify({ id, kind: body.kind, start, title, text })]]);
      return json({ ok: true, id });
    }

    if (action === 'challenge-done') {
      const id = String(body.id).replace(/[^a-z0-9-]/g, '');
      const [c] = await redis([['HGET', 'gcp:challenges', id]]);
      if (!c) return fail(404, 'gone', 'That challenge has changed. Open the app again.');
      await redis([[body.on ? 'SADD' : 'SREM', `gcp:chdone:${id}`, me.member]]);
      return json({ ok: true });
    }

    // Everything else acts on a post that must exist.
    const [raw] = await redis([['HGET', key(body.id), 'p']]);
    if (!raw) return fail(404, 'gone', 'That post was removed.');
    const post = JSON.parse(raw);

    if (action === 'heart') {
      await redis([body.on ? ['HSET', key(body.id), `h:${me.member}`, '1'] : ['HDEL', key(body.id), `h:${me.member}`]]);
      return json({ ok: true });
    }

    if (action === 'reply') {
      const text = clean(body.text, LIMITS.reply);
      if (!text) return fail(400, 'empty', 'Write something first.');
      const rid = newId();
      await redis([['HSET', key(body.id), `r:${rid}`, JSON.stringify({ text, name, host: me.host, by: me.member, at: Date.now() })]]);
      return json({ ok: true, id: rid });
    }

    if (action === 'delete') {
      if (body.reply) {
        const [r] = await redis([['HGET', key(body.id), `r:${String(body.reply).replace(/[^a-z0-9]/g, '')}`]]);
        if (!r) return json({ ok: true });
        if (!me.host && JSON.parse(r).by !== me.member) return fail(403, 'not_yours', 'You can only remove your own replies.');
        await redis([['HDEL', key(body.id), `r:${String(body.reply).replace(/[^a-z0-9]/g, '')}`]]);
        return json({ ok: true });
      }
      if (!me.host && post.by !== me.member) return fail(403, 'not_yours', 'You can only remove your own posts.');
      const id = String(body.id).replace(/[^a-z0-9]/g, '');
      await redis([['DEL', key(id)], ['LREM', 'gcp:posts', 0, id]]);
      return json({ ok: true });
    }

    if (action === 'pin') {
      if (!me.host) return fail(403, 'host_only', 'Only Allaia can pin posts.');
      await redis([body.on ? ['SET', 'gcp:pinned', String(body.id)] : ['DEL', 'gcp:pinned']]);
      return json({ ok: true });
    }

    return fail(400, 'bad_action', 'Something went wrong. Try again.');
  } catch (e) {
    return fail(502, 'storage', 'That did not save. Try again in a minute.');
  }
}
