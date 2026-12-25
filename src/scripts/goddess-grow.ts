// Goddess Creator Program — the tools that turn learning into results.
//   My results: her starting numbers, a Sunday check-in, and her growth since day 1.
//   Content plan: 30 days of posts made from her niche and pillars, ticked as she posts.
//   Media kit & rates: what to charge, and a media kit she saves as a PDF.
// Saved on her phone with the rest of her work.

type PostKind = 'life' | 'teach' | 'face' | 'sell';
type Idea = { format: string; idea: string; hook: string };
type Data = {
  resultsIntro: { eyebrow: string; title: string; accent: string; lead: string };
  resultsCheckinNote: string;
  planRhythm: Record<number, PostKind>;
  planKinds: Record<PostKind, { label: string; why: string }>;
  planIdeas: Record<PostKind, Idea[]>;
  planCaptionPrompt: string;
  rateNotes: string[];
  kitServices: string[];
};
export type Snap = { date: string; followers: number; views: number; income: number; deals: number };
export type Check = { id: string; date: string; followers: number; posts: number; money: number; gifts: number; win: string; goals: string[]; done?: number[] };
export type Results = { start?: Snap; weeks: Check[] };
export type Plan = { start: string; posted: Record<number, string>; swap: Record<number, number> };
type Deal = { status: string; value: number };
type Ctx = {
  data: Data;
  get: () => {
    results?: Results; plan?: Plan; kit?: Record<string, string>;
    brand: Record<string, string>; profile: { name: string; handle: string }; deals: Deal[];
  };
  save: () => void;
  toast: (m: string) => void;
  copy: (t: string) => void;
  share: (text: string) => void;
  fill: (tpl: string, extra?: Record<string, string>) => string;
  download: (name: string, text: string, type?: string) => void;
};

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const DAY = 86_400_000;
const today = () => iso(new Date());
const daysSince = (s: string) => Math.round((parse(today()).getTime() - parse(s).getTime()) / DAY);
const fmt = (s: string, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => parse(s).toLocaleDateString('en-GB', o);
const uid = () => Math.random().toString(36).slice(2, 10);
const num = (v: FormDataEntryValue | null) => { const n = Number(String(v ?? '').replace(/[^0-9.]/g, '')); return Number.isFinite(n) ? n : 0; };
const short = (n: number) => (n >= 10_000 ? `${(n / 1000).toFixed(n >= 100_000 ? 0 : 1).replace(/\.0$/, '')}K` : n.toLocaleString('en-US'));
const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
const signed = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + short(Math.abs(n));
const PLAN_DAYS = 30;

export function initGrow(ctx: Ctx) {
  const D = ctx.data;
  const s = () => ctx.get();
  const results = (): Results => (s().results ||= { weeks: [] });
  const kit = () => (s().kit ||= {});

  // ================================================================ RESULTS
  const latest = () => results().weeks[results().weeks.length - 1];
  const totals = () => {
    const r = results();
    const paid = (s().deals || []).filter((d) => d.status === 'Paid deal');
    const gifted = (s().deals || []).filter((d) => d.status === 'Gifted').length;
    const followersNow = latest()?.followers || r.start?.followers || 0;
    return {
      followersNow,
      grown: r.start ? followersNow - r.start.followers : 0,
      money: r.weeks.reduce((a, w) => a + w.money, 0) + paid.reduce((a, d) => a + (d.value || 0), 0),
      posts: r.weeks.reduce((a, w) => a + w.posts, 0),
      gifts: r.weeks.reduce((a, w) => a + w.gifts, 0) + gifted + paid.length,
    };
  };
  const checkinDue = () => !!results().start && (!latest() || daysSince(latest().date) >= 6);

  function chart() {
    const r = results();
    const pts = [...(r.start ? [{ date: r.start.date, v: r.start.followers }] : []), ...r.weeks.map((w) => ({ date: w.date, v: w.followers }))];
    if (pts.length < 2) return '<p class="gp-gr-empty">Your growth line appears after your first Sunday check-in.</p>';
    const W = 320, H = 120, P = 8;
    const vs = pts.map((p) => p.v);
    const lo = Math.min(...vs), hi = Math.max(...vs), span = hi - lo || 1;
    const xy = pts.map((p, i) => [P + (i * (W - 2 * P)) / (pts.length - 1), H - P - ((p.v - lo) / span) * (H - 2 * P)]);
    const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    const area = `${line} L${xy[xy.length - 1][0].toFixed(1)} ${H} L${xy[0][0].toFixed(1)} ${H} Z`;
    return `<figure class="gp-gr-chart">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Followers from ${short(pts[0].v)} to ${short(pts[pts.length - 1].v)}">
        <defs><linearGradient id="gr-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#C9A36A" stop-opacity="0.35"/><stop offset="1" stop-color="#C9A36A" stop-opacity="0"/></linearGradient></defs>
        <path d="${area}" fill="url(#gr-fill)"/>
        <path d="${line}" fill="none" stroke="#B85542" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        ${xy.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#FFFCF7" stroke="#B85542" stroke-width="1.6"/>`).join('')}
      </svg>
      <figcaption><span>${fmt(pts[0].date)}</span><span>Followers</span><span>${fmt(pts[pts.length - 1].date)}</span></figcaption>
    </figure>`;
  }

  function renderResults() {
    const root = $('#results');
    if (!root) return;
    const r = results();
    if (!r.start || root.dataset.editStart) {
      const st = r.start;
      root.innerHTML = `<form class="gp-card gp-gr-start" data-gr="start">
        <p class="gp-label">Day 1</p>
        <h3 class="font-display text-3xl mt-2">Where you are starting</h3>
        <p class="gp-gr-sub">Write today's numbers. Only you and Allaia can see them. They are how you will prove to yourself that she is real.</p>
        <div class="gp-gr-fields">
          <label><span class="gp-label">Followers</span><input class="gp-input" name="followers" inputmode="numeric" required value="${st?.followers ?? ''}" placeholder="1,240" /></label>
          <label><span class="gp-label">Average reel views</span><input class="gp-input" name="views" inputmode="numeric" value="${st?.views ?? ''}" placeholder="800" /></label>
          <label><span class="gp-label">Money from content, per month</span><input class="gp-input" name="income" inputmode="numeric" value="${st?.income ?? ''}" placeholder="$0" /></label>
          <label><span class="gp-label">Brand deals or gifts so far</span><input class="gp-input" name="deals" inputmode="numeric" value="${st?.deals ?? ''}" placeholder="0" /></label>
        </div>
        <div class="gp-gr-actions"><button class="gp-btn gp-btn-dark" type="submit">Save my starting point</button>${st ? '<button class="gp-btn gp-btn-ghost" type="button" data-gr-cancel>Cancel</button>' : ''}</div>
      </form>`;
      return;
    }
    const t = totals();
    const pct = r.start.followers ? Math.round((t.grown / r.start.followers) * 100) : 0;
    const last = latest();
    const due = checkinDue();
    const goals = last?.goals.filter(Boolean) || [];
    root.innerHTML = `
      <div class="gp-gr-stats">
        <div class="gp-stat"><b>${short(t.followersNow)}</b><span>Followers · <em class="${t.grown >= 0 ? 'is-up' : ''}">${signed(t.grown)}${r.start.followers ? ` (${pct >= 0 ? '+' : ''}${pct}%)` : ''}</em> since day 1</span></div>
        <div class="gp-stat"><b>${money(t.money)}</b><span>Made from your brand</span></div>
        <div class="gp-stat"><b>${t.posts}</b><span>Posts published</span></div>
        <div class="gp-stat"><b>${t.gifts}</b><span>Gifts and collabs</span></div>
      </div>

      <div class="gp-grid mt-4">
        <div class="gp-card col-span-12 lg:col-span-7">
          <div class="flex flex-wrap items-baseline justify-between gap-2"><h3 class="font-display text-2xl">Your growth</h3><span class="gp-label">Started ${fmt(r.start.date, { day: 'numeric', month: 'long' })} · <button type="button" class="gp-link" data-gr-edit-start>edit</button></span></div>
          ${chart()}
        </div>
        <div class="gp-card col-span-12 lg:col-span-5">
          <h3 class="font-display text-2xl">This week's goals</h3>
          ${goals.length ? `<ul class="gp-gr-goals">${goals.map((g, i) => `<li><label><input type="checkbox" data-gr-goal="${i}" ${last!.done?.includes(i) ? 'checked' : ''}/> <span>${esc(g)}</span></label></li>`).join('')}</ul>` : '<p class="gp-gr-empty">Set three goals in your Sunday check-in. They will live here all week.</p>'}
        </div>
      </div>

      <form class="gp-card gp-gr-check mt-4 ${due ? 'is-due' : ''}" data-gr="check">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <h3 class="font-display text-3xl">${due ? 'Your Sunday check-in' : 'Check in again'}</h3>
          <span class="gp-label">${last ? `Last check-in ${fmt(last.date)}` : 'Your first check-in'}</span>
        </div>
        <p class="gp-gr-sub">${esc(D.resultsCheckinNote)}</p>
        <div class="gp-gr-fields">
          <label><span class="gp-label">Followers now</span><input class="gp-input" name="followers" inputmode="numeric" required placeholder="${short(t.followersNow)}" /></label>
          <label><span class="gp-label">Posts this week</span><input class="gp-input" name="posts" inputmode="numeric" placeholder="${Math.min(7, postedThisWeek())}" value="${postedThisWeek() || ''}" /></label>
          <label><span class="gp-label">Money made this week</span><input class="gp-input" name="money" inputmode="numeric" placeholder="$0" /></label>
          <label><span class="gp-label">Gifts or collabs this week</span><input class="gp-input" name="gifts" inputmode="numeric" placeholder="0" /></label>
        </div>
        <label class="gp-gr-wide"><span class="gp-label">Your biggest win this week</span><textarea class="gp-textarea" name="win" rows="2" placeholder="A brand replied. I posted my face for the first time. Someone said I inspire them."></textarea></label>
        <fieldset class="gp-gr-wide"><legend class="gp-label">Three goals for next week</legend>
          <div class="gp-gr-goalin">${[0, 1, 2].map((i) => `<input class="gp-input" name="goal${i}" placeholder="${['Post 5 times', 'Pitch 3 brands', 'Morning ritual every day'][i]}" />`).join('')}</div>
        </fieldset>
        <div class="gp-gr-actions"><button class="gp-btn gp-btn-dark" type="submit">Save my check-in</button></div>
      </form>

      ${r.weeks.length ? `<div class="gp-card mt-4"><h3 class="font-display text-2xl">Every week so far</h3><ol class="gp-gr-hist">${r.weeks.slice().reverse().map((w) => `<li data-gr-week="${w.id}">
        <div class="gp-gr-hist-top"><b>${fmt(w.date, { weekday: 'short', day: 'numeric', month: 'short' })}</b><span>${short(w.followers)} followers · ${w.posts} ${w.posts === 1 ? 'post' : 'posts'}${w.money ? ` · ${money(w.money)}` : ''}${w.gifts ? ` · ${w.gifts} ${w.gifts === 1 ? 'gift' : 'gifts'}` : ''}</span></div>
        ${w.win ? `<p class="font-serif">${esc(w.win)}</p>` : ''}
        <div class="gp-gr-hist-act">${w.win ? '<button type="button" class="gp-link" data-gr-share>Share this win</button>' : ''}<button type="button" class="gp-link gp-link-quiet" data-gr-del>Remove</button></div>
      </li>`).join('')}</ol></div>` : ''}`;
  }

  // ============================================================== CONTENT PLAN
  const pillars = () => {
    const raw = s().brand.pillars || '';
    const list = raw.split(/[,;\n·|]+| and /).map((x) => x.trim()).filter(Boolean).slice(0, 5);
    return list.length ? list : ['your life', 'what you know', 'you, on camera', 'your offer'];
  };
  const niche = () => (s().brand.niche || '').trim() || 'your world';
  const dayDate = (p: Plan, i: number) => iso(new Date(parse(p.start).getTime() + i * DAY));
  function dayPost(p: Plan, i: number) {
    const date = parse(dayDate(p, i));
    const kind = D.planRhythm[date.getDay()];
    let seen = 0;
    for (let k = 0; k < i; k++) if (D.planRhythm[parse(dayDate(p, k)).getDay()] === kind) seen++;
    const list = D.planIdeas[kind];
    const idea = list[(seen + (p.swap[i] || 0)) % list.length];
    const ps = pillars();
    const n = niche();
    const sub = (t: string) => t.replace(/\{niche\}/g, n);
    return { kind, pillar: ps[i % ps.length], format: idea.format, idea: sub(idea.idea), hook: sub(idea.hook) };
  }
  const planDay = (p: Plan) => Math.max(0, Math.min(PLAN_DAYS - 1, daysSince(p.start)));
  function postedThisWeek() {
    const p = s().plan;
    if (!p) return 0;
    return Object.values(p.posted).filter((d) => daysSince(d) < 7).length;
  }

  function renderPlan() {
    const root = $('#plan');
    if (!root) return;
    const p = s().plan;
    const b = s().brand;
    if (!p) {
      root.innerHTML = `<div class="gp-card gp-gr-start">
        <p class="gp-label">Before you start</p>
        <h3 class="font-display text-3xl mt-2">Your plan is made from your brand</h3>
        <p class="gp-gr-sub">It uses your niche and your content pillars. The clearer they are, the better your plan.</p>
        <dl class="gp-gr-brand">
          <div><dt class="gp-label">Niche</dt><dd>${b.niche ? esc(b.niche) : '<span class="gp-gr-missing">Not written yet</span>'}</dd></div>
          <div><dt class="gp-label">Pillars</dt><dd>${b.pillars ? esc(b.pillars) : '<span class="gp-gr-missing">Not written yet</span>'}</dd></div>
        </dl>
        ${!b.niche || !b.pillars ? '<p class="gp-gr-sub">Find them in <a class="gp-link" href="#brand">Build your brand</a> first, or start now and the plan will update when you add them.</p>' : ''}
        <div class="gp-gr-actions"><button class="gp-btn gp-btn-dark" type="button" data-plan-start>Start my 30 days today</button></div>
      </div>`;
      return;
    }
    const nowI = daysSince(p.start);
    const done = Object.keys(p.posted).length;
    const days = Array.from({ length: PLAN_DAYS }, (_, i) => i);
    const card = (i: number) => {
      const post = dayPost(p, i);
      const k = D.planKinds[post.kind];
      const isToday = i === nowI;
      const posted = !!p.posted[i];
      return `<li class="gp-gr-day ${isToday ? 'is-today' : ''} ${posted ? 'is-posted' : ''} ${i < nowI && !posted ? 'is-missed' : ''}" data-plan-day="${i}">
        <div class="gp-gr-day-top">
          <span class="gp-gr-day-n">Day ${i + 1}</span>
          <span class="gp-label">${isToday ? 'Today' : fmt(dayDate(p, i), { weekday: 'short', day: 'numeric', month: 'short' })}</span>
        </div>
        <div class="gp-gr-day-tags"><span class="gp-tag">${esc(k.label)}</span><span class="gp-tag gp-tag-soft">${esc(post.format)}</span><span class="gp-tag gp-tag-soft">${esc(post.pillar)}</span></div>
        <p class="gp-gr-day-idea font-serif">${esc(post.idea)}</p>
        <p class="gp-gr-day-hook"><span class="gp-label">Hook</span> “${esc(post.hook)}”</p>
        <div class="gp-gr-day-act">
          <button type="button" class="gp-btn ${posted ? 'gp-btn-ghost' : 'gp-btn-dark'} gp-btn-sm" data-plan-posted aria-pressed="${posted}">${posted ? '✓ Posted' : 'Mark as posted'}</button>
          <button type="button" class="gp-link" data-plan-caption>Caption with AI</button>
          <button type="button" class="gp-link gp-link-quiet" data-plan-swap>Another idea</button>
        </div>
      </li>`;
    };
    const weeks = [0, 7, 14, 21, 28];
    root.innerHTML = `
      <div class="gp-gr-stats">
        <div class="gp-stat"><b>${Math.min(PLAN_DAYS, nowI + 1)}<small>/${PLAN_DAYS}</small></b><span>${nowI >= PLAN_DAYS ? 'Your 30 days are done' : 'Day of your plan'}</span></div>
        <div class="gp-stat"><b>${done}</b><span>Posts ticked</span></div>
        <div class="gp-stat"><b>${streak(p)}</b><span>Day streak</span></div>
      </div>
      <p class="gp-gr-sub mt-3">${Object.entries(D.planKinds).map(([, v]) => `<b>${esc(v.label)}:</b> ${esc(v.why)}`).join(' ')}</p>
      ${weeks.map((w, wi) => `<h3 class="gp-gr-weekh font-display">Week ${wi + 1}</h3><ol class="gp-gr-days">${days.slice(w, w + 7).map(card).join('')}</ol>`).join('')}
      <div class="gp-gr-actions mt-6"><button type="button" class="gp-btn gp-btn-ghost" data-plan-restart>Start a new 30 days</button></div>`;
  }
  function streak(p: Plan) {
    let n = 0;
    for (let i = Math.min(PLAN_DAYS - 1, daysSince(p.start)); i >= 0; i--) {
      if (p.posted[i]) n++;
      else if (i !== daysSince(p.start)) break; // today not posted yet does not break it
    }
    return n;
  }

  // ========================================================= MEDIA KIT & RATES
  function rates() {
    const k = kit();
    const f = num(k.followers), v = num(k.views), er = num(k.er);
    if (!f && !v) return null;
    let base = Math.max((f / 1000) * 10, (v / 1000) * 20, 80);
    if (er >= 4) base *= 1.2;
    else if (er && er < 1.5) base *= 0.85;
    const r = (x: number) => (x < 200 ? Math.round(x / 10) * 10 : Math.round(x / 25) * 25);
    const range = (m: number, lo = 0.8, hi = 1.5) => [r(base * m * lo), r(base * m * hi)] as const;
    return [
      { label: D.kitServices[0], range: range(1) },
      { label: D.kitServices[1], range: range(0.5) },
      { label: D.kitServices[2], range: range(1.3) },
      { label: D.kitServices[3], range: v < 5000 ? ([150, 350] as const) : ([250, 500] as const) },
      { label: D.kitServices[4], range: range(1), note: 'stay or meal plus this fee' },
    ];
  }
  const rateText = (x: { range: readonly [number, number] }) => `${money(x.range[0])}–${money(x.range[1])}`;

  function kitDefaults() {
    const k = kit(), b = s().brand, pr = s().profile, st = results().start, last = latest();
    k.name ||= b.name || pr.name || '';
    k.handle ||= b.handle || pr.handle || '';
    k.niche ||= b.niche || '';
    k.about ||= b.positioning || b.story || '';
    if (!k.followers && (last?.followers || st?.followers)) k.followers = String(last?.followers || st?.followers);
    if (!k.views && st?.views) k.views = String(st.views);
  }

  function renderKit() {
    const root = $('#kit');
    if (!root) return;
    kitDefaults();
    const k = kit();
    const field = (id: string, label: string, ph: string, extra = '') => `<label><span class="gp-label">${label}</span><input class="gp-input" data-kit="${id}" value="${esc(k[id] || '')}" placeholder="${esc(ph)}" ${extra}/></label>`;
    root.innerHTML = `
      <div class="gp-grid">
        <form class="gp-card col-span-12 lg:col-span-7" data-kit-form>
          <h3 class="font-display text-3xl">Your numbers</h3>
          <p class="gp-gr-sub">Find them in Instagram: Professional dashboard, then Insights. Use the last 30 days.</p>
          <div class="gp-gr-fields">
            ${field('followers', 'Followers', '12,400', 'inputmode="numeric"')}
            ${field('views', 'Average reel views', '6,000', 'inputmode="numeric"')}
            ${field('er', 'Engagement rate %', '4.2', 'inputmode="decimal"')}
            ${field('women', 'Audience: women %', '86', 'inputmode="numeric"')}
            ${field('age', 'Main age group', '25–34')}
            ${field('countries', 'Top countries or cities', 'UAE, Philippines, UK')}
          </div>
          <h3 class="font-display text-2xl mt-6">About you</h3>
          <div class="gp-gr-fields">
            ${field('name', 'Name', 'Sofia')}
            ${field('handle', 'Instagram', '@sofia.becoming')}
            ${field('niche', 'Niche', 'slow luxury and wellness')}
            ${field('base', 'Based in', 'Dubai')}
            ${field('email', 'Email for brands', 'hello@you.com', 'type="email"')}
            ${field('photo', 'Photo link (optional)', 'https://…')}
          </div>
          <label class="gp-gr-wide"><span class="gp-label">About you, in two lines</span><textarea class="gp-textarea" data-kit="about" rows="2" placeholder="I share a soft, slow, beautiful life for women becoming her.">${esc(k.about || '')}</textarea></label>
          <label class="gp-gr-wide"><span class="gp-label">Brands you have worked with, one per line</span><textarea class="gp-textarea" data-kit="collabs" rows="3" placeholder="Hotel name&#10;Skincare brand&#10;Restaurant">${esc(k.collabs || '')}</textarea></label>
          <label class="gp-check-row"><input type="checkbox" data-kit="showRates" ${k.showRates === 'yes' ? 'checked' : ''}/> <span>Show my rates on the media kit</span></label>
        </form>

        <div class="col-span-12 lg:col-span-5 gp-gr-ratecol">
          <div class="gp-card gp-gr-rates" id="kit-rates"></div>
          <div class="gp-card mt-4"><h3 class="font-display text-2xl">How to use your rates</h3><ul class="gp-gr-notes">${D.rateNotes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></div>
        </div>
      </div>`;
    renderRates();
  }
  function renderRates() {
    const el = $('#kit-rates');
    if (!el) return;
    const rs = rates();
    el.innerHTML = rs
      ? `<p class="gp-label">What to charge</p>
        <ul class="gp-gr-ratelist">${rs.map((x) => `<li><span>${esc(x.label)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</span><b>${rateText(x)}</b></li>`).join('')}</ul>
        <div class="gp-gr-actions"><button type="button" class="gp-btn gp-btn-dark" data-kit-open>Open my media kit</button><button type="button" class="gp-btn gp-btn-ghost" data-kit-copy>Copy my rates</button></div>`
      : `<p class="gp-label">What to charge</p><p class="gp-gr-empty">Add your followers or average reel views, and your rates appear here.</p>`;
  }

  function kitHtml() {
    const k = kit();
    const rs = k.showRates === 'yes' ? rates() : null;
    const collabs = (k.collabs || '').split('\n').map((x) => x.trim()).filter(Boolean);
    const stat = (v: string, l: string) => (v ? `<div class="st"><b>${esc(v)}</b><span>${l}</span></div>` : '');
    const handle = (k.handle || '').replace(/^@?/, '@');
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(k.name || 'Media kit')} — media kit</title>
<style>
*{box-sizing:border-box;margin:0}body{font-family:Georgia,'Times New Roman',serif;background:#F6EFE6;color:#1A1A1A;padding:28px}
.kit{max-width:760px;margin:0 auto;background:#FFFCF7;border-radius:28px;overflow:hidden;box-shadow:0 30px 60px -40px rgba(80,55,35,.5)}
.top{display:grid;grid-template-columns:${k.photo ? '1fr 1.2fr' : '1fr'};}.ph{background:#E9D9C4 center/cover no-repeat;min-height:320px}
.hd{padding:40px 36px;background:linear-gradient(160deg,#2B211A,#4A3426);color:#FAF6EE}.ey{font:600 11px/1 Helvetica,Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#EED9A8}
h1{font-weight:400;font-size:46px;line-height:1;margin-top:14px}.hd p{margin-top:14px;font-size:17px;line-height:1.5;color:rgba(250,246,238,.85)}.hn{margin-top:18px;font:500 14px/1 Helvetica,Arial,sans-serif;color:#F3DDB0}
.sec{padding:28px 36px;border-top:1px solid rgba(26,26,26,.08)}.sec h2{font:600 11px/1 Helvetica,Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#8A5A2B;margin-bottom:16px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px}.st{background:#F6EFE6;border-radius:18px;padding:16px}.st b{display:block;font-weight:400;font-size:30px}.st span{display:block;margin-top:6px;font:500 11px/1.3 Helvetica,Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#7A6F62}
ul{list-style:none;padding:0;display:grid;gap:8px}li{font-size:17px;line-height:1.4}.rates li{display:flex;justify-content:space-between;gap:16px;border-bottom:1px solid rgba(26,26,26,.08);padding-bottom:8px}.rates b{font-weight:400;white-space:nowrap}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:24px}.ct{font-size:18px}.ct a{color:#B85542}
.bar{max-width:760px;margin:0 auto 16px;display:flex;justify-content:flex-end}.bar button{font:500 13px/1 Helvetica,Arial,sans-serif;border:0;border-radius:999px;background:#1A1A1A;color:#FAF6EE;padding:13px 20px;cursor:pointer}
@media print{body{background:#fff;padding:0}.bar{display:none}.kit{box-shadow:none;border-radius:0}}
@media (max-width:560px){.top{grid-template-columns:1fr}.ph{min-height:260px}h1{font-size:38px}.hd,.sec{padding:26px 22px}}
</style></head><body>
<div class="bar"><button onclick="window.print()">Save as PDF</button></div>
<main class="kit">
<div class="top">${k.photo ? `<div class="ph" style="background-image:url('${esc(k.photo)}')"></div>` : ''}<div class="hd"><p class="ey">Media kit${k.base ? ' · ' + esc(k.base) : ''}</p><h1>${esc(k.name || 'Your name')}</h1>${k.niche ? `<p>${esc(k.niche)}</p>` : ''}${handle !== '@' ? `<p class="hn">${esc(handle)}</p>` : ''}</div></div>
${k.about ? `<section class="sec"><h2>About</h2><p style="font-size:18px;line-height:1.55">${esc(k.about)}</p></section>` : ''}
<section class="sec"><h2>Audience</h2><div class="stats">${stat(k.followers ? short(num(k.followers)) : '', 'Followers')}${stat(k.views ? short(num(k.views)) : '', 'Avg reel views')}${stat(k.er ? k.er.replace(/%?$/, '%') : '', 'Engagement')}${stat(k.women ? k.women.replace(/%?$/, '%') : '', 'Women')}${stat(k.age || '', 'Main age')}</div>${k.countries ? `<p style="margin-top:14px;font-size:16px;color:#3A3530">Top locations: ${esc(k.countries)}</p>` : ''}</section>
<section class="sec"><div class="cols">${collabs.length ? `<div><h2>Worked with</h2><ul>${collabs.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>` : ''}<div><h2>What I offer</h2><ul class="${rs ? 'rates' : ''}">${(rs || D.kitServices.map((l) => ({ label: l, range: null }))).map((x: any) => `<li><span>${esc(x.label)}</span>${x.range ? `<b>${rateText(x)}</b>` : ''}</li>`).join('')}</ul></div></div></section>
<section class="sec"><h2>Let's work together</h2><p class="ct">${k.email ? `<a href="mailto:${esc(k.email)}">${esc(k.email)}</a>` : 'Add your email'}${handle !== '@' ? ` · ${esc(handle)}` : ''}</p></section>
</main></body></html>`;
  }

  // ============================================================== HOME CARD
  function renderHome() {
    const el = $('#home-grow');
    if (!el) return;
    const p = s().plan;
    const r = results();
    const parts: string[] = [];
    if (p && daysSince(p.start) < PLAN_DAYS) {
      const i = planDay(p);
      const post = dayPost(p, i);
      const posted = !!p.posted[i];
      parts.push(`<div class="gp-gr-home-post">
        <p class="gp-label">Today's post · day ${i + 1} of ${PLAN_DAYS}</p>
        <p class="font-serif gp-gr-home-idea">${esc(post.idea)}</p>
        <p class="gp-gr-day-hook"><span class="gp-label">Hook</span> “${esc(post.hook)}”</p>
        <div class="gp-gr-day-act"><button type="button" class="gp-btn ${posted ? 'gp-btn-ghost' : 'gp-btn-dark'} gp-btn-sm" data-home-posted="${i}">${posted ? '✓ Posted' : 'Mark as posted'}</button><a class="gp-link" href="#plan">See the whole plan</a></div>
      </div>`);
    } else {
      parts.push(`<div class="gp-gr-home-post"><p class="gp-label">Your content plan</p><p class="font-serif gp-gr-home-idea">${p ? 'Your 30 days are done. Start the next 30 when you are ready.' : 'Thirty days of posts, made from your brand. One idea every day.'}</p><a class="gp-btn gp-btn-dark gp-btn-sm" href="#plan">${p ? 'Start the next 30 days' : 'Start my plan'}</a></div>`);
    }
    if (!r.start) {
      parts.push(`<div class="gp-gr-home-res"><p class="gp-label">My results</p><p class="font-serif gp-gr-home-idea">Write your starting numbers, so you can see how far she comes.</p><a class="gp-link" href="#results">Write my day 1 numbers</a></div>`);
    } else {
      const t = totals();
      parts.push(`<div class="gp-gr-home-res"><p class="gp-label">My results</p>
        <p class="gp-gr-home-big"><b class="font-display">${signed(t.grown)}</b> followers since day 1</p>
        ${t.money ? `<p class="gp-gr-home-small">${money(t.money)} made from your brand</p>` : ''}
        ${checkinDue() ? '<a class="gp-btn gp-btn-dark gp-btn-sm" href="#results">Do my Sunday check-in</a>' : '<a class="gp-link" href="#results">See my results</a>'}</div>`);
    }
    el.innerHTML = `<div class="gp-gr-home">${parts.join('')}</div>`;
  }

  // ================================================================ EVENTS
  document.addEventListener('submit', (e) => {
    const f = e.target as HTMLFormElement;
    const kind = f.dataset?.gr;
    if (!kind) return;
    e.preventDefault();
    const fd = new FormData(f);
    if (kind === 'start') {
      results().start = { date: results().start?.date || today(), followers: num(fd.get('followers')), views: num(fd.get('views')), income: num(fd.get('income')), deals: num(fd.get('deals')) };
      delete $('#results').dataset.editStart;
      ctx.save(); renderResults(); renderHome();
      ctx.toast('Day 1 saved. Now go and become her.');
      return;
    }
    if (kind === 'check') {
      const followers = num(fd.get('followers'));
      if (!followers) { ctx.toast('Add your followers number.'); return; }
      results().weeks.push({
        id: uid(), date: today(), followers, posts: num(fd.get('posts')), money: num(fd.get('money')), gifts: num(fd.get('gifts')),
        win: String(fd.get('win') || '').trim(), goals: [0, 1, 2].map((i) => String(fd.get('goal' + i) || '').trim()), done: [],
      });
      ctx.save(); renderResults(); renderHome();
      ctx.toast('Check-in saved. Look how far she has come.');
    }
  });

  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    // results
    if (t.closest('[data-gr-edit-start]')) { $('#results').dataset.editStart = '1'; renderResults(); return; }
    if (t.closest('[data-gr-cancel]')) { delete $('#results').dataset.editStart; renderResults(); return; }
    const wk = t.closest<HTMLElement>('[data-gr-week]');
    if (wk) {
      const w = results().weeks.find((x) => x.id === wk.dataset.grWeek);
      if (!w) return;
      if (t.closest('[data-gr-share]')) { ctx.share(`This week's win: ${w.win}`); return; }
      if (t.closest('[data-gr-del]') && confirm('Remove this check-in?')) {
        results().weeks = results().weeks.filter((x) => x !== w);
        ctx.save(); renderResults(); renderHome();
      }
      return;
    }
    // plan
    if (t.closest('[data-plan-start]')) { s().plan = { start: today(), posted: {}, swap: {} }; ctx.save(); renderPlan(); renderHome(); ctx.toast('Day 1. Your first post is waiting.'); return; }
    if (t.closest('[data-plan-restart]')) {
      if (!confirm('Start a new 30 days from today? Your ticks from this plan will be cleared.')) return;
      s().plan = { start: today(), posted: {}, swap: {} }; ctx.save(); renderPlan(); renderHome(); window.scrollTo({ top: 0 }); return;
    }
    const hp = t.closest<HTMLElement>('[data-home-posted]');
    if (hp) { togglePosted(Number(hp.dataset.homePosted)); return; }
    const day = t.closest<HTMLElement>('[data-plan-day]');
    const p = s().plan;
    if (day && p) {
      const i = Number(day.dataset.planDay);
      if (t.closest('[data-plan-posted]')) { togglePosted(i); return; }
      if (t.closest('[data-plan-swap]')) { p.swap[i] = (p.swap[i] || 0) + 1; ctx.save(); renderPlan(); renderHome(); return; }
      if (t.closest('[data-plan-caption]')) {
        const post = dayPost(p, i);
        ctx.copy(ctx.fill(D.planCaptionPrompt, { format: post.format.toLowerCase(), idea: post.idea, hook: post.hook }));
        return;
      }
    }
    // kit
    if (t.closest('[data-kit-copy]')) {
      const rs = rates();
      if (rs) ctx.copy(rs.map((x) => `${x.label}: ${rateText(x)}`).join('\n'));
      return;
    }
    if (t.closest('[data-kit-open]')) {
      const html = kitHtml();
      const w = window.open('', '_blank');
      if (w) { w.document.open(); w.document.write(html); w.document.close(); }
      else ctx.download('media-kit.html', html, 'text/html');
    }
  });
  function togglePosted(i: number) {
    const p = s().plan;
    if (!p) return;
    if (p.posted[i]) delete p.posted[i];
    else { p.posted[i] = today(); ctx.toast('Posted. She showed up today.'); }
    ctx.save(); renderPlan(); renderHome();
  }

  document.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    const goal = t.dataset?.grGoal;
    if (goal !== undefined) {
      const w = latest();
      if (!w) return;
      const i = Number(goal);
      w.done = (w.done || []).filter((x) => x !== i);
      if (t.checked) w.done.push(i);
      ctx.save();
      return;
    }
    const k = t.dataset?.kit;
    if (k === undefined) return;
    kit()[k] = t.type === 'checkbox' ? (t.checked ? 'yes' : '') : t.value;
    ctx.save();
    renderRates();
  });

  return {
    render() { renderResults(); renderPlan(); renderKit(); },
    renderResults, renderPlan, renderKit, renderHome,
  };
}
