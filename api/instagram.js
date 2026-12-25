// Comment-to-DM automation for Instagram, without ManyChat.
// Instagram calls this when someone comments on a post or reel. If the comment
// has a keyword from src/data/instagram-automation.js, she gets the opener DM
// with a button, and a short public reply under her comment. When she taps the
// button (or DMs the keyword), she gets the whole sequence of messages.
//
// GET  /api/instagram   Meta's webhook check (hub.challenge), and the daily
//                       token refresh from the Vercel cron (?refresh=1).
// POST /api/instagram   comment events from Meta, signed with the app secret.
//
// Environment (Vercel → Settings → Environment Variables)
//   IG_ACCESS_TOKEN  long-lived Instagram token (lasts 60 days)
//   IG_USER_ID       the Instagram account's ID
//   IG_APP_SECRET    the app secret(s) that prove each event is from Meta: the Instagram app
//                    secret, or it and the Meta app secret separated by a comma
//   IG_VERIFY_TOKEN  any password you choose, typed again in Meta's webhook form
//   CRON_SECRET      any password; Vercel sends it with the daily refresh
// With the community storage (Upstash) connected, the token renews itself every
// day and each comment is answered only once even if Meta sends it twice.
import crypto from 'node:crypto';
import { rules } from '../src/data/instagram-automation.js';

const GRAPH = () => process.env.IG_GRAPH_URL || 'https://graph.instagram.com/v21.0';
const redisUrl = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const redisToken = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const hasRedis = () => !!(redisUrl() && redisToken());

async function redis(cmd) {
  const r = await fetch(redisUrl(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${redisToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error(`storage ${r.status}`);
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

const text = (body, status = 200) => new Response(body, { status, headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' } });

async function token() {
  if (hasRedis()) {
    try { const t = await redis(['GET', 'ig:token']); if (t) return t; } catch { /* fall back to the env token */ }
  }
  return process.env.IG_ACCESS_TOKEN;
}

const words = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').match(/[\p{L}\p{N}]+/gu) || [];
export function matchRule(comment, mediaId) {
  const w = new Set(words(comment));
  return rules.find((r) => (!r.posts?.length || r.posts.includes(mediaId)) && r.keywords.some((k) => {
    const kw = words(k);
    return kw.length === 1 ? w.has(kw[0]) : words(comment).join(' ').includes(kw.join(' '));
  }));
}

function signed(raw, header) {
  // One secret, or two separated by a comma (the Instagram app secret and the Meta app secret).
  const secrets = String(process.env.IG_APP_SECRET || '').split(',').map((x) => x.trim()).filter(Boolean);
  if (!secrets.length || !header) return false;
  const got = Buffer.from(header);
  return secrets.some((secret) => {
    const want = Buffer.from('sha256=' + crypto.createHmac('sha256', secret).update(raw).digest('hex'));
    return want.length === got.length && crypto.timingSafeEqual(want, got);
  });
}

async function graph(path, body, tok) {
  const r = await fetch(`${GRAPH()}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${path} ${r.status} ${j?.error?.message || ''}`.trim());
  return j;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const once = async (key) => {
  if (!hasRedis()) return true;
  return (await redis(['SET', key, '1', 'NX', 'EX', '1209600']).catch(() => 'OK')) === 'OK';
};

async function sendSequence(rule, userId, tok) {
  const me = process.env.IG_USER_ID;
  for (const [i, msg] of rule.sequence.entries()) {
    if (i) await sleep(1200);
    await graph(`/${me}/messages`, { recipient: { id: userId }, message: { text: msg } }, tok);
  }
}

// A DM to the account: her tap on the opener button, or a message with a keyword.
async function handleMessage(m, tok) {
  const me = process.env.IG_USER_ID;
  const from = m?.sender?.id;
  if (!from || from === me || m.message?.is_echo || m.read || m.reaction) return 'skip';
  const payload = m.message?.quick_reply?.payload || m.postback?.payload || '';
  let rule = payload.startsWith('seq:') ? rules.find((r) => r.id === payload.slice(4)) : null;
  if (!rule && m.message?.text) rule = matchRule(m.message.text, null);
  if (!rule) return 'no keyword';
  const mid = m.message?.mid || m.postback?.mid || `${from}:${m.timestamp}`;
  if (!(await once(`ig:msg:${mid}`))) return 'already answered';
  // Once a day per person per rule, so tapping twice does not resend everything.
  if (!(await once(`ig:seq:${rule.id}:${from}:${new Date().toISOString().slice(0, 10)}`))) return 'already sent today';
  await sendSequence(rule, from, tok);
  return 'sequence sent';
}

async function handleComment(c, tok) {
  const me = process.env.IG_USER_ID;
  if (!c?.id || !c.text || c.from?.id === me) return 'skip';
  const rule = matchRule(c.text, c.media?.id);
  if (!rule) return 'no keyword';
  if (!(await once(`ig:done:${c.id}`))) return 'already answered';
  // The opener: a private reply to the comment. Instagram allows one, within 7 days.
  const to = { comment_id: c.id };
  try {
    await graph(`/${me}/messages`, { recipient: to, message: { text: rule.opener, quick_replies: [{ content_type: 'text', title: rule.button, payload: `seq:${rule.id}` }] } }, tok);
  } catch (e) {
    // If Instagram refuses the button, nothing was sent, so send the plain version.
    console.error('instagram: opener with button refused, sending text', e.message);
    await graph(`/${me}/messages`, { recipient: to, message: { text: `${rule.opener}\n\n(reply "${rule.keywords[0]}" here ✨)` } }, tok);
  }
  const replies = rule.publicReplies || [];
  if (replies.length) {
    const msg = replies[Math.floor(Math.random() * replies.length)];
    await graph(`/${c.id}/replies`, { message: msg }, tok).catch((e) => console.error('public reply', e.message));
  }
  return 'sent';
}

export async function GET(request) {
  const u = new URL(request.url);
  if (u.searchParams.get('hub.mode') === 'subscribe') {
    const ok = process.env.IG_VERIFY_TOKEN && u.searchParams.get('hub.verify_token') === process.env.IG_VERIFY_TOKEN;
    return ok ? text(u.searchParams.get('hub.challenge') || '') : text('Wrong verify token', 403);
  }
  if (u.searchParams.has('refresh')) {
    if (!process.env.CRON_SECRET || request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return text('Not allowed', 401);
    if (!hasRedis()) return text('Storage not connected: renew the token by hand every 60 days.', 200);
    const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(await token())}`);
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) return text(`Refresh failed: ${j?.error?.message || r.status}`, 502);
    await redis(['SET', 'ig:token', j.access_token]);
    return text(`Token renewed for ${Math.round((j.expires_in || 0) / 86400)} days.`);
  }
  return text('Instagram comment automation is running.');
}

export async function POST(request) {
  const raw = await request.text();
  if (!signed(raw, request.headers.get('x-hub-signature-256'))) return text('Bad signature', 401);
  let body;
  try { body = JSON.parse(raw); } catch { return text('Bad JSON', 400); }
  const tok = await token();
  if (!tok || !process.env.IG_USER_ID) { console.error('instagram: token or user id missing'); return text('ok'); }
  const results = [];
  for (const entry of body.entry || []) {
    for (const m of entry.messaging || []) {
      try { results.push(await handleMessage(m, tok)); }
      catch (e) { console.error('instagram:', e.message); results.push('error'); }
    }
    for (const ch of entry.changes || []) {
      if (ch.field !== 'comments' && ch.field !== 'live_comments') continue;
      try { results.push(await handleComment(ch.value, tok)); }
      catch (e) { console.error('instagram:', e.message); results.push('error'); }
    }
  }
  // Always 200, so Meta does not keep re-sending (and disable the webhook).
  return text(results.join(',') || 'ok');
}
