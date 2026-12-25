// Goddess Creator Program — her login, and keeping her work safe.
// The app always works from what is on the device. When she has a login, the
// same work is also saved to her account, a few seconds after each change.
// Two devices at once: changes are merged, never overwritten.

export type Account = { uid: string; email: string; name: string; tier: 'rising' | 'creator' | 'inner'; host: boolean };
type Work = Record<string, any>;
type Loaded = { user: Account; rev: number; data: string | null; shared: Record<string, number> };
export type SyncStatus = 'none' | 'saved' | 'saving' | 'offline' | 'signedout';

const ACCT = 'gcp:acct';
const BASE = 'gcp:base';
const OUT = 'gcp:out'; // signed out while offline: tell the server next time
// Stays on the device: her access, and her birth details (we promise that).
const LOCAL_ONLY = ['tier', 'host', 'code', 'birth', 'memberId', 'circleStamp'];

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);
const isObj = (x: any) => !!x && typeof x === 'object' && !Array.isArray(x);
const hasIds = (a: any[]) => a.every((x) => isObj(x) && x.id != null);

/** Three-way merge: what both devices changed since they last agreed. */
export function merge(base: any, mine: any, theirs: any): any {
  if (same(mine, theirs) || same(theirs, base)) return mine;
  if (same(mine, base)) return theirs;
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const was: any[] = Array.isArray(base) ? base : [];
    if ([...mine, ...theirs].some((x) => typeof x === 'number' || x == null)) return mine; // quiz answers: never mix two runs
    if (hasIds(mine) && hasIds(theirs) && hasIds(was)) {
      const by = (l: any[]) => Object.fromEntries(l.map((x) => [x.id, x]));
      const m = merge(by(was), by(mine), by(theirs));
      const order = [...new Set([...mine, ...theirs].map((x) => String(x.id)))];
      return order.filter((id) => m[id] !== undefined).map((id) => m[id]);
    }
    const has = (l: any[], x: any) => l.some((y) => same(x, y));
    return [...mine.filter((x) => has(theirs, x) || !has(was, x)), ...theirs.filter((x) => !has(mine, x) && !has(was, x))];
  }
  if (isObj(mine) && isObj(theirs)) {
    const b = isObj(base) ? base : {};
    const out: Work = {};
    for (const k of new Set([...Object.keys(mine), ...Object.keys(theirs)])) {
      const v = merge(b[k], mine[k], theirs[k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  // The same journal answer, written differently on two devices: keep both.
  if (typeof mine === 'string' && typeof theirs === 'string' && Math.min(mine.length, theirs.length) > 40) {
    return mine.includes(theirs) ? mine : theirs.includes(mine) ? theirs : `${mine}\n\n${theirs}`;
  }
  return mine === undefined ? theirs : mine;
}

const pick = (state: Work) => {
  const out: Work = {};
  for (const [k, v] of Object.entries(state)) if (!LOCAL_ONLY.includes(k) && v !== undefined) out[k] = v;
  return JSON.parse(JSON.stringify(out));
};
const read = (k: string) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full: the account still has it */ } };

export async function call(body?: Record<string, unknown>, opts: RequestInit = {}) {
  let r: Response;
  try {
    r = await fetch('/api/account', body
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), ...opts }
      : opts);
  } catch { throw Object.assign(new Error('No connection. Check your internet and try again.'), { status: 0 }); }
  let out: any = null;
  try { out = await r.json(); } catch { /* no server behind this page */ }
  if (!r.ok || !out) throw Object.assign(new Error(out?.message || 'Something went wrong. Try again.'), { status: out ? r.status : 503, out });
  return out;
}

export function initSync(ctx: {
  get: () => Work;
  /** Take in merged work. fresh: nothing on this device belongs to her. */
  replace: (work: Work, fresh?: boolean) => void;
  progress: () => { pct: number; module: string };
  onStatus: (s: SyncStatus) => void;
}) {
  let acct: { uid: string; email: string; rev: number } | null = read(ACCT);
  let base: Work = read(BASE) || {};
  let shared: Record<string, number> = {};
  let status: SyncStatus = 'none';
  let timer = 0;
  let busy: Promise<void> | null = null;

  const set = (s: SyncStatus) => { status = s; ctx.onStatus(s); };
  // base is always its own copy. Shared with the live work, every change would
  // look like it was already saved.
  const agree = (rev: number, work: Work) => {
    acct!.rev = rev; base = structuredClone(work);
    write(BASE, base); write(ACCT, acct);
  };

  /** Fold the server's copy into this device. */
  function take(l: { rev: number; data: string | null; shared?: Record<string, number> }) {
    const theirs = l.data ? JSON.parse(l.data) : {};
    if (l.shared) shared = l.shared;
    if (l.data) {
      const mine = pick(ctx.get());
      const next = merge(base, mine, theirs);
      if (!same(next, mine)) ctx.replace(next);
    }
    agree(l.rev, theirs);
  }

  async function push(keepalive = false) {
    for (let tries = 0; tries < 5; tries++) {
      const mine = pick(ctx.get());
      if (same(mine, base)) { set('saved'); return; }
      set('saving');
      const data = JSON.stringify(mine);
      try {
        const r = await call({ action: 'save', uid: acct!.uid, rev: acct!.rev, data, progress: ctx.progress() }, { keepalive: keepalive && data.length < 50_000 });
        if (!acct) return;
        agree(r.rev, mine);
      } catch (e: any) {
        if (!acct) return;
        if (e.status === 409) { take(e.out); continue; }
        set(e.status === 401 ? 'signedout' : 'offline');
        if (e.status !== 401) later(30_000);
        return;
      }
    }
  }
  const run = (keepalive = false) => (busy ||= push(keepalive).finally(() => { busy = null; }));
  function later(ms = 3000) {
    if (!acct || status === 'signedout' || timer) return;
    timer = window.setTimeout(() => { timer = 0; run(); }, ms);
  }
  addEventListener('online', () => { if (acct && status !== 'signedout') run(); });

  /** She just signed in or signed up on this device. */
  function start(l: Loaded, keepLocal: boolean) {
    const known = acct?.uid === l.user.uid;
    if (!known) base = {};
    acct = { uid: l.user.uid, email: l.user.email, rev: l.rev };
    shared = l.shared || {};
    const theirs = l.data ? JSON.parse(l.data) : null;
    if (known) take(l);
    else {
      // The account wins where both have something. What only this device has is added.
      if (!keepLocal) ctx.replace(theirs || {}, true);
      else if (theirs) ctx.replace(merge({}, theirs, pick(ctx.get())));
      agree(l.rev, theirs || {});
    }
    set('saved');
    later(200);
  }

  return {
    get account() { return acct; },
    get shared() { return shared; },
    get status() { return status; },
    changed: () => later(),
    leaving: () => { if (acct && timer) { clearTimeout(timer); timer = 0; run(true); } },
    /** Wait until everything is on the server. False when it could not be saved. */
    async finish() {
      if (!acct) return true;
      clearTimeout(timer); timer = 0;
      if (busy) await busy;
      await run();
      return status === 'saved';
    },
    /** Opening the app. Resolves to the account, or why there is none. */
    async open(): Promise<Account | 'closed' | 'out' | 'offline'> {
      try {
        if (localStorage.getItem(OUT)) { await call({ action: 'logout' }); localStorage.removeItem(OUT); }
        const l = await call();
        if (!l.user) { if (acct) set('signedout'); return 'out'; }
        // Signed in as someone else than the work on this device: ask again.
        if (acct && acct.uid !== l.user.uid) { await call({ action: 'logout' }); set('signedout'); return 'out'; }
        if (!acct) { start(l, false); return l.user; }
        take(l);
        set('saved');
        later(200);
        return l.user;
      } catch (e: any) {
        if (acct) { set('offline'); later(30_000); }
        return e.status === 503 ? 'closed' : 'offline';
      }
    },
    start,
    async share(part: number, items: { q: string; a: string }[]) { shared[part] = (await call({ action: 'share', part, items })).at; },
    async unshare(part: number) { await call({ action: 'unshare', part }); delete shared[part]; },
    async logout() { try { await call({ action: 'logout' }); } catch { localStorage.setItem(OUT, '1'); } },
    /** Leave nothing of hers behind. */
    forget() { acct = null; base = {}; clearTimeout(timer); [ACCT, BASE].forEach((k) => localStorage.removeItem(k)); },
  };
}
