// Goddess Creator Program — spoiled by the universe.
// Her evidence jar (every way life looked after her), her wish list (what she
// is calling in, moved into the jar when it arrives), and a card on home.
// Saved on her phone with the rest of her work.

export type Spoil = { id: string; date: string; text: string; kind?: string; wished?: string };
export type Wish = { id: string; text: string; added: string };
type Kind = { id: string; label: string; glyph: string };
type Data = {
  intro: { eyebrow: string; title: string; accent: string; lead: string };
  kinds: Kind[];
  questions: string[];
  principles: { h: string; p: string }[];
  ritualId: string;
};
type Ctx = {
  data: Data;
  get: () => { spoils?: Spoil[]; wishes?: Wish[] };
  save: () => void;
  toast: (m: string) => void;
  share: (text: string) => void;
};

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const DAY = 86_400_000;
const uid = () => Math.random().toString(36).slice(2, 10);
const fmt = (s: string, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => parse(s).toLocaleDateString('en-GB', o);

export function initSpoiled(ctx: Ctx) {
  const D = ctx.data;
  const K = new Map(D.kinds.map((k) => [k.id, k]));
  let kind = ''; // the chip chosen for the next entry
  let filter = 'all';

  const spoils = () => (ctx.get().spoils ||= []);
  const wishes = () => (ctx.get().wishes ||= []);
  const today = () => iso(new Date());
  const question = () => D.questions[Math.floor(parse(today()).getTime() / DAY) % D.questions.length];

  function stats() {
    const all = spoils();
    const now = parse(today());
    const weekAgo = new Date(now.getTime() - 6 * DAY);
    const week = all.filter((s) => parse(s.date) >= weekAgo).length;
    const month = all.filter((s) => s.date.slice(0, 7) === today().slice(0, 7)).length;
    const days = new Set(all.map((s) => s.date));
    let streak = 0;
    const c = new Date(now);
    if (!days.has(iso(c))) c.setDate(c.getDate() - 1); // today is still open
    while (days.has(iso(c))) { streak++; c.setDate(c.getDate() - 1); }
    const byKind = new Map<string, number>();
    for (const s of all) if (s.kind) byKind.set(s.kind, (byKind.get(s.kind) || 0) + 1);
    const top = [...byKind].sort((a, b) => b[1] - a[1])[0];
    const arrived = all.filter((s) => s.wished).length;
    return { week, month, total: all.length, streak, top: top ? K.get(top[0]) : undefined, arrived };
  }

  function add(text: string, k: string, wished?: string) {
    const t = text.trim();
    if (!t) { ctx.toast('Write what you received first.'); return false; }
    spoils().unshift({ id: uid(), date: today(), text: t.slice(0, 280), kind: k || undefined, wished });
    ctx.save();
    return true;
  }

  // -------------------------------------------------------------- the panel
  function entry(s: Spoil) {
    const k = s.kind ? K.get(s.kind) : undefined;
    const days = s.wished ? Math.max(0, Math.round((parse(s.date).getTime() - parse(s.wished).getTime()) / DAY)) : null;
    return `<li class="gp-sp-entry">
      <span class="gp-sp-glyph" aria-hidden="true">${k ? k.glyph : '✧'}</span>
      <div class="min-w-0">
        <p>${esc(s.text)}</p>
        <p class="mt-1 text-xs text-ink-mute">${fmt(s.date, { weekday: 'short', day: 'numeric', month: 'short' })}${k ? ` · ${esc(k.label)}` : ''}${days != null ? ` · from your wish list, ${days === 0 ? 'the same day' : days === 1 ? 'in 1 day' : `in ${days} days`}` : ''}</p>
      </div>
      <div class="gp-sp-actions">
        <button type="button" class="gp-qz-copy" data-sp-share="${s.id}">Share</button>
        <button type="button" class="gp-sp-x" data-sp-del="${s.id}" aria-label="Remove">×</button>
      </div>
    </li>`;
  }

  function render() {
    const root = document.getElementById('spoiled');
    if (!root) return;
    const st = stats();
    const list = spoils().filter((s) => filter === 'all' || (filter === 'wish' ? !!s.wished : s.kind === filter));
    const months = new Map<string, Spoil[]>();
    for (const s of list) {
      const m = s.date.slice(0, 7);
      if (!months.has(m)) months.set(m, []);
      months.get(m)!.push(s);
    }
    root.innerHTML = `
      <div class="grid gap-5 lg:grid-cols-12">
        <form class="gp-card gp-sp-today lg:col-span-7" id="sp-form" autocomplete="off">
          <p class="gp-label">Today · ${fmt(today(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <label for="sp-text" class="mt-2 block font-display text-[clamp(1.7rem,3vw,2.3rem)] leading-tight">${esc(question())}</label>
          <textarea id="sp-text" class="gp-textarea mt-4" rows="2" maxlength="280" placeholder="A free coffee, an upgrade, a client who said yes, the sun on my face"></textarea>
          <div class="gp-qz-chips mt-3" role="group" aria-label="What kind?">
            ${D.kinds.map((k) => `<button type="button" class="gp-qz-chip${kind === k.id ? ' is-on' : ''}" data-sp-kind="${k.id}" aria-pressed="${kind === k.id}"><span aria-hidden="true">${k.glyph}</span>${esc(k.label)}</button>`).join('')}
          </div>
          <button type="submit" class="gp-btn gp-btn-dark mt-4">Add to my evidence</button>
        </form>
        <div class="gp-card lg:col-span-5">
          <p class="gp-label">Your evidence</p>
          <div class="mt-3 grid grid-cols-2 gap-4">
            <div><p class="gp-sp-num">${st.week}</p><p class="text-sm text-ink-mute">this week</p></div>
            <div><p class="gp-sp-num">${st.month}</p><p class="text-sm text-ink-mute">this month</p></div>
            <div><p class="gp-sp-num">${st.streak}</p><p class="text-sm text-ink-mute">${st.streak === 1 ? 'day' : 'days'} in a row</p></div>
            <div><p class="gp-sp-num">${st.arrived}</p><p class="text-sm text-ink-mute">${st.arrived === 1 ? 'wish' : 'wishes'} arrived</p></div>
          </div>
          <p class="mt-4 text-sm">${st.total ? (st.top ? `The universe spoils you most with <b>${esc(st.top.label.replace(/^An? /, '').toLowerCase())}</b>. ` : '') + `${st.total} ${st.total === 1 ? 'gift' : 'gifts'} from the universe so far.` : 'Your jar is empty. Start with one small thing from today.'}</p>
          <button type="button" class="gp-link mt-3" data-open-ritual="${D.ritualId}">The receiving ritual</button>
        </div>

        <div class="gp-card lg:col-span-5">
          <h3 class="gp-h3">What I am calling in</h3>
          <p class="mt-1 text-sm text-ink-mute">Be specific, and a little bigger than feels comfortable. When it arrives, tap it.</p>
          <form class="mt-4 flex gap-2" id="wish-form" autocomplete="off">
            <label for="wish-text" class="sr-only">Something you are calling in</label>
            <input id="wish-text" class="gp-input" maxlength="160" placeholder="A sea-view room for my birthday" />
            <button type="submit" class="gp-btn gp-btn-ghost flex-none">Add</button>
          </form>
          <ul class="mt-4 grid gap-2">
            ${wishes().length
              ? wishes().map((w) => `<li class="gp-sp-wish"><div class="min-w-0"><p>${esc(w.text)}</p><p class="text-xs text-ink-mute">Since ${fmt(w.added)}</p></div><button type="button" class="gp-btn gp-btn-ghost gp-sp-arrived" data-wish-arrived="${w.id}">It arrived</button><button type="button" class="gp-sp-x" data-wish-del="${w.id}" aria-label="Remove">×</button></li>`).join('')
              : '<li class="text-sm text-ink-mute">Nothing yet. What would make you feel spoiled this month?</li>'}
          </ul>
        </div>

        <div class="gp-card lg:col-span-7">
          <div class="flex flex-wrap items-baseline gap-3">
            <h3 class="gp-h3">My evidence jar</h3>
            <span class="ml-auto text-sm text-ink-mute">${list.length} ${list.length === 1 ? 'entry' : 'entries'}</span>
          </div>
          <div class="gp-filters mt-3" role="group" aria-label="Show">
            <button type="button" class="${filter === 'all' ? 'is-on' : ''}" data-sp-filter="all">Everything</button>
            <button type="button" class="${filter === 'wish' ? 'is-on' : ''}" data-sp-filter="wish">From my wish list</button>
            ${D.kinds.filter((k) => spoils().some((s) => s.kind === k.id)).map((k) => `<button type="button" class="${filter === k.id ? 'is-on' : ''}" data-sp-filter="${k.id}">${esc(k.label)}</button>`).join('')}
          </div>
          ${months.size
            ? [...months].map(([m, xs]) => `<p class="gp-label mt-5">${parse(m + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</p><ul class="mt-2 grid gap-2">${xs.map(entry).join('')}</ul>`).join('')
            : `<p class="mt-5 text-sm text-ink-mute">${spoils().length ? 'Nothing here yet.' : 'Every way life looks after you will live here. Small things count.'}</p>`}
        </div>
      </div>

      <section class="mt-10">
        <h3 class="gp-h2 !text-[2rem]">How to be <span class="italic gp-accent">spoiled</span></h3>
        <div class="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          ${D.principles.map((p, i) => `<div class="gp-card"><p class="gp-sp-pn">${String(i + 1).padStart(2, '0')}</p><h4 class="gp-h3 mt-1">${esc(p.h)}</h4><p class="mt-2 text-[0.95rem] leading-relaxed">${esc(p.p)}</p></div>`).join('')}
        </div>
        <div class="mt-5 flex flex-wrap gap-3">
          <button type="button" class="gp-btn gp-btn-dark" data-open-ritual="${D.ritualId}">Open the receiving ritual</button>
          <a href="#affirmations" class="gp-btn gp-btn-ghost">Spoiled by the universe affirmations</a>
        </div>
      </section>`;
  }

  // ------------------------------------------------------------- home card
  function renderHome() {
    const el = document.getElementById('home-spoiled');
    if (!el) return;
    const st = stats();
    const last = spoils()[0];
    el.innerHTML = `
      <div class="flex flex-wrap items-baseline gap-3">
        <h3 class="gp-h3">Spoiled by the universe</h3>
        <a href="#spoiled" class="gp-link ml-auto">My evidence jar</a>
      </div>
      <form class="mt-3 grid gap-3 md:grid-cols-[1fr_auto] md:items-end" id="sp-home-form" autocomplete="off">
        <div><label for="sp-home-text" class="font-display text-[1.45rem] leading-tight">${esc(question())}</label>
        <input id="sp-home-text" class="gp-input mt-2" maxlength="280" placeholder="Write it down. Small things count." /></div>
        <button type="submit" class="gp-btn gp-btn-dark">Add</button>
      </form>
      <p class="mt-3 text-sm text-ink-mute">${st.total ? `${st.week} this week${st.streak > 1 ? ` · ${st.streak} days in a row` : ''}${last ? ` · latest: “${esc(last.text.length > 70 ? last.text.slice(0, 68) + '…' : last.text)}”` : ''}` : 'Your evidence jar is empty. Start with one thing from today.'}</p>`;
  }

  // ---------------------------------------------------------------- events
  document.addEventListener('submit', (e) => {
    const f = e.target as HTMLElement;
    if (f.id === 'sp-form') {
      e.preventDefault();
      if (add($<HTMLTextAreaElement>('#sp-text').value, kind)) { kind = ''; ctx.toast('Received. Say thank you, out loud.'); render(); renderHome(); }
    } else if (f.id === 'sp-home-form') {
      e.preventDefault();
      if (add($<HTMLInputElement>('#sp-home-text').value, '')) { ctx.toast('Received. Say thank you, out loud.'); renderHome(); render(); }
    } else if (f.id === 'wish-form') {
      e.preventDefault();
      const v = $<HTMLInputElement>('#wish-text').value.trim();
      if (!v) return ctx.toast('Write what you are calling in.');
      wishes().unshift({ id: uid(), text: v.slice(0, 160), added: today() });
      ctx.save();
      render();
      $<HTMLInputElement>('#wish-text')?.focus();
    }
  });
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (!t.closest('#spoiled')) return;
    const k = t.closest<HTMLElement>('[data-sp-kind]');
    if (k) {
      kind = kind === k.dataset.spKind ? '' : k.dataset.spKind!;
      document.querySelectorAll<HTMLElement>('[data-sp-kind]').forEach((b) => { const on = b.dataset.spKind === kind; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      return;
    }
    const f = t.closest<HTMLElement>('[data-sp-filter]');
    if (f) { filter = f.dataset.spFilter!; render(); return; }
    const del = t.closest<HTMLElement>('[data-sp-del]');
    if (del) { ctx.get().spoils = spoils().filter((s) => s.id !== del.dataset.spDel); ctx.save(); render(); renderHome(); return; }
    const sh = t.closest<HTMLElement>('[data-sp-share]');
    if (sh) { const s = spoils().find((x) => x.id === sh.dataset.spShare); if (s) ctx.share(s.wished ? `It arrived: ${s.text}. I wrote it on my wish list and the universe delivered.` : s.text); return; }
    const arr = t.closest<HTMLElement>('[data-wish-arrived]');
    if (arr) {
      const w = wishes().find((x) => x.id === arr.dataset.wishArrived);
      if (!w) return;
      ctx.get().wishes = wishes().filter((x) => x.id !== w.id);
      add(w.text, '', w.added);
      ctx.toast('It arrived. It is in your evidence jar now.');
      render(); renderHome();
      return;
    }
    const wd = t.closest<HTMLElement>('[data-wish-del]');
    if (wd) { ctx.get().wishes = wishes().filter((x) => x.id !== wd.dataset.wishDel); ctx.save(); render(); }
  });

  return { render, renderHome };
}
