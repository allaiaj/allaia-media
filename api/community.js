// Goddess Creator Program — the community wall.
// A Vercel function: GET /api/community reads the wall, POST changes it.
// Every request carries the member's access code (x-gcp-code) and her
// private device id (x-gcp-member); only codes that open the app get in.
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
//   gcp:rl:<action>:<member>  a 3-second lock against double posting
import { createHash, randomBytes } from 'node:crypto';
import { who } from '../src/data/goddess-access.js';

const CATEGORIES = ['win', 'intro', 'question', 'accountability', 'gratitude', 'spoiled'];
const FEED = 40;
const LIMITS = { post: 1200, reply: 500, name: 40, becoming: 120 };
const CIRCLE = 80;

const redisUrl = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const redisToken = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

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
const memberKey = (id) => createHash('sha256').update('m:' + id).digest('hex').slice(0, 16);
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

/** Checks the code and device id. Returns the caller, or a Response. */
function caller(request) {
  if (!redisUrl() || !redisToken()) return fail(503, 'not_configured', 'The community is opening soon.');
  const access = who(request.headers.get('x-gcp-code'), process.env);
  if (!access) return fail(401, 'bad_code', 'Enter your access code again to join the conversation.');
  const id = request.headers.get('x-gcp-member') || '';
  if (!/^[a-z0-9-]{16,64}$/.test(id)) return fail(400, 'bad_member', 'Reload the app and try again.');
  return { ...access, member: memberKey(id) };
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

// Upstash returns HGETALL as a flat [field, value, ...] array.
const toObj = (arr) => {
  const o = {};
  for (let i = 0; arr && i < arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
};

export async function GET(request) {
  const me = caller(request);
  if (me instanceof Response) return me;
  try {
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
  const me = caller(request);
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
