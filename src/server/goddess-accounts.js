// Goddess Creator Program — accounts, shared by /api/account and /api/community.
//
// Storage is Upstash Redis over its REST API, connected from Vercel's Storage
// tab. Until it is connected, both APIs answer 503 and the app keeps working
// the way it did before logins: a code, and work saved on her own device.
//
// Keys
//   gca:user:<uid>      hash: email, name, tier, host, created, seen, progress,
//                       pw (scrypt), sv (session version)
//   gca:email:<sha>     uid
//   gca:users           set of uids
//   gca:host            the one uid that is Allaia. Claimed once, by the first
//                       person who creates a login with the host code.
//   gca:state:<uid>     hash: rev, data (her work, as the app saves it)
//   gca:shared:<uid>    hash: part -> what she chose to share for that session
//   gca:photos:<uid>    hash: photo id -> small JPEG, for her vision board
//   gca:session:<sha>   "uid:sv", 90 days
//   gca:link:<sha>      an invite or a new-password link, used once
//   gca:invites         set of invite link hashes, so Allaia can see them
//   gca:rl:<what>       attempt counters
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
export const SESSION_DAYS = 90;
const COOKIE = 'gcp_session';

// Vercel can put a prefix in front of these names (STORAGE_KV_REST_API_URL).
// The plain names win. Address and token always come from the same database.
const store = (() => {
  const env = process.env;
  const urls = Object.keys(env).filter((k) => /(^|_)(KV_REST_API_URL|UPSTASH_REDIS_REST_URL)$/.test(k)).sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
  for (const k of urls) {
    const token = env[k.replace(/URL$/, 'TOKEN')];
    if (/^https?:/.test(env[k]) && token) return { url: env[k].replace(/\/$/, ''), token };
  }
  return null;
})();
const redisUrl = () => store?.url;
const redisToken = () => store?.token;
export const configured = () => !!(redisUrl() && redisToken());

export async function redis(commands) {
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

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });
export const fail = (status, error, message) => json({ error, message }, status);

export const sha256 = (s) => createHash('sha256').update(s).digest('hex');
export const newToken = () => randomBytes(32).toString('base64url');
export const newUid = () => randomBytes(12).toString('hex');
export const emailKey = (e) => `gca:email:${sha256(e)}`;
/** Her id on the community wall. Never the account id itself. */
export const memberOf = (uid) => sha256('m:u:' + uid).slice(0, 16);

// Upstash returns HGETALL as a flat [field, value, ...] array.
export const toObj = (arr) => {
  const o = {};
  for (let i = 0; arr && i < arr.length; i += 2) o[arr[i]] = arr[i + 1];
  return o;
};

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password.normalize('NFKC'), salt, 32);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}
export async function checkPassword(password, stored) {
  // With no account, do the same work, so the answer takes as long.
  const [salt, key] = (stored || `${'0'.repeat(32)}:${'0'.repeat(64)}`).split(':');
  const got = await scryptAsync(String(password).normalize('NFKC'), Buffer.from(salt, 'hex'), 32);
  return timingSafeEqual(got, Buffer.from(key, 'hex')) && !!stored;
}

/** Counts an attempt. True when there have been too many in the window. */
export async function tooMany(what, max, seconds) {
  const key = `gca:rl:${what}`;
  const [, n] = await redis([['SET', key, 0, 'EX', seconds, 'NX'], ['INCR', key]]);
  return n > max;
}

/** Only our own pages may send changes. */
export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  try { return new URL(origin).host === host; } catch { return false; }
}

const cookieHeader = (value, age) => `${COOKIE}=${value}; Path=/api; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`;
export const clearCookie = () => cookieHeader('', 0);
const cookieToken = (request) => (request.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([\\w-]{20,})`))?.[1];

export async function startSession(uid, sv) {
  const token = newToken();
  await redis([['SET', `gca:session:${sha256(token)}`, `${uid}:${sv}`, 'EX', SESSION_DAYS * 86400]]);
  return cookieHeader(token, SESSION_DAYS * 86400);
}

/** The signed-in account, or null. */
export async function session(request) {
  const token = cookieToken(request);
  if (!token) return null;
  const key = `gca:session:${sha256(token)}`;
  const [value] = await redis([['GET', key]]);
  if (!value) return null;
  const [uid, sv] = value.split(':');
  const [raw] = await redis([['HGETALL', `gca:user:${uid}`], ['EXPIRE', key, SESSION_DAYS * 86400]]);
  const user = toObj(raw);
  // Gone, or signed out everywhere by a new password.
  if (!user.email || user.sv !== sv) return null;
  return { uid, key, token, email: user.email, name: user.name || '', tier: user.tier, host: user.host === '1', sv, pw: user.pw };
}
export const refreshCookie = (me) => cookieHeader(me.token, SESSION_DAYS * 86400);
