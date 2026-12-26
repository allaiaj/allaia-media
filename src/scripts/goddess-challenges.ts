// Goddess Creator Program — the daily and weekly challenge. Allaia sets them,
// every goddess sees them on her home screen and in the community.
import type { ChallengeKind } from '@data/goddess-challenges';

type Challenge = { id: string; kind: ChallengeKind; start: string; title: string; text: string; count: number; mine: boolean; names?: string[] };
type Ctx = {
  ideas: Record<ChallengeKind, [string, string][]>;
  api: (method: 'GET' | 'POST', body?: unknown, query?: string) => Promise<any>;
  signedIn: () => boolean;
  host: () => boolean;
  toast: (m: string) => void;
  share: (placeholder: string) => void;
};
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const add = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const monday = (d: Date) => add(d, -((d.getDay() + 6) % 7));
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const nice = (s: string) => parse(s).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

export function initChallenges(ctx: Ctx) {
  let all: Challenge[] = [];
  let ready = false, at = 0;
  const box = $<HTMLDialogElement>('#challenge-dialog');
  const form = $<HTMLFormElement>('#challenge-form');
  const start = (k: ChallengeKind, d = new Date()) => iso(k === 'week' ? monday(d) : d);
  const now = (k: ChallengeKind) => all.find((c) => c.kind === k && c.start === start(k));
  const others = (n: number) => `${n} ${n === 1 ? 'goddess' : 'goddesses'} did it`;

  function card(k: ChallengeKind) {
    const c = now(k), host = ctx.host();
    const kicker = k === 'week' ? 'This week’s challenge' : 'Today’s challenge';
    if (!c) return host ? `<article class="ch ch-${k} is-empty"><p class="gc-kicker">${kicker}</p><h4>${k === 'week' ? 'What do you want them to feel this week?' : 'One small thing for today'}</h4><div class="ch-foot"><button type="button" class="gp-btn" data-ch-set="${k}">Set ${k === 'week' ? 'this week’s' : 'today’s'} challenge</button></div></article>` : '';
    return `<article class="ch ch-${k}${c.mine ? ' is-done' : ''}">
      <p class="gc-kicker">${kicker}</p><h4>${esc(c.title)}</h4><p class="ch-text">${esc(c.text)}</p>
      <div class="ch-foot"><button type="button" class="gp-btn" data-ch-done="${esc(c.id)}" aria-pressed="${c.mine}">${c.mine ? '✓ I did it' : 'I did it'}</button>
        ${c.mine ? `<button type="button" class="ch-link" data-ch-share="${esc(c.id)}">Tell the others how it felt</button>` : ''}
        ${host ? `<button type="button" class="ch-link" data-ch-edit="${esc(c.id)}">Change it</button>` : ''}</div>
      <p class="ch-count">${c.count ? others(c.count) + (host && c.names?.length ? `: ${esc(c.names.join(', '))}` : '') : host ? 'Nobody has ticked it yet.' : 'Be the first.'}</p></article>`;
  }
  function render() {
    const html = ready ? card('week') + card('day') : '';
    $$('[data-challenges]').forEach((el) => {
      el.hidden = !html;
      el.innerHTML = html ? `<div class="ch-head"><h3 class="gh-h">Challenges <em>from Allaia</em></h3>${ctx.host() ? '<button type="button" class="gp-link" data-ch-plan>Plan challenges</button>' : ''}</div><div class="ch-cards">${html}</div>${ctx.host() ? '' : '<p class="ch-note">Only Allaia can see who did it. You never have to post anything.</p>'}` : '';
    });
  }
  async function load(force = false) {
    if (!ctx.signedIn()) { all = []; ready = false; render(); return; }
    if (!force && Date.now() - at < 30_000) return;
    at = Date.now();
    try { all = (await ctx.api('GET', undefined, '?only=challenges')).challenges; ready = true; } catch { /* keep what she has on screen */ }
    render();
    if (box.open) planned();
  }

  // ------------------------------------------------- setting one (Allaia)
  const kind = () => $<HTMLInputElement>('[name="ch-kind"]:checked', form).value as ChallengeKind;
  const day = $<HTMLInputElement>('#ch-date');
  function setKind(k: ChallengeKind, d?: string) {
    $<HTMLInputElement>(`[name="ch-kind"][value="${k}"]`, form).checked = true;
    day.value = d || start(k);
    when();
  }
  function when() {
    const k = kind();
    $('#ch-ideas').innerHTML = ctx.ideas[k].map(([t], i) => `<button type="button" data-ch-idea="${i}">${esc(t)}</button>`).join('');
    if (!day.value) { $('#ch-when').textContent = ''; return; }
    const s = start(k, parse(day.value));
    const has = all.find((c) => c.kind === k && c.start === s);
    $('#ch-when').textContent = `${k === 'week' ? `Shows from ${nice(s)} until Sunday.` : `Shows on ${nice(s)}.`}${has ? ` This replaces "${has.title}".` : ''}`;
  }
  function planned() {
    const l = all.filter((c) => c.start >= start(c.kind)).sort((a, b) => a.start.localeCompare(b.start) || b.kind.localeCompare(a.kind));
    $('#ch-planned').innerHTML = l.length ? `<p class="gp-label">Planned</p><ul>${l.map((c) => `<li><span><b>${esc(c.title)}</b><small>${c.kind === 'week' ? 'Week of ' : ''}${nice(c.start)}</small></span><button type="button" class="gp-link" data-ch-edit="${esc(c.id)}">Change</button><button type="button" class="gp-link" data-ch-delete="${esc(c.id)}" aria-label="Delete ${esc(c.title)}">Delete</button></li>`).join('')}</ul>` : '';
  }
  function open(k: ChallengeKind, c?: Challenge) {
    $<HTMLInputElement>('#ch-title').value = c?.title || '';
    $<HTMLTextAreaElement>('#ch-text').value = c?.text || '';
    $('#ch-err').textContent = '';
    setKind(k, c?.start);
    planned();
    if (!box.open) box.showModal();
    box.scrollTop = 0;
  }
  form.addEventListener('change', (e) => { const t = e.target as HTMLInputElement; if (t.name === 'ch-kind') setKind(kind()); else if (t === day) when(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = $<HTMLInputElement>('#ch-title').value.trim(), text = $<HTMLTextAreaElement>('#ch-text').value.trim();
    const err = !title ? 'Give it a short name.' : !text ? 'Write what they should do.' : !day.value ? 'Choose a day.' : '';
    $('#ch-err').textContent = err;
    if (err) return;
    const b = $<HTMLButtonElement>('[type="submit"]', form);
    b.disabled = true;
    try {
      const k = kind(), s = start(k, parse(day.value));
      await ctx.api('POST', { action: 'challenge', kind: k, start: s, title, text });
      ctx.toast(s <= start(k) ? 'Your goddesses can see it now' : `Planned for ${nice(s)}`);
      await load(true);
      // Ready for the next one.
      const next = iso(add(parse(s), k === 'week' ? 7 : 1));
      open(k);
      setKind(k, next);
    } catch (x: any) { $('#ch-err').textContent = x.message; } finally { b.disabled = false; }
  });
  $('#ch-close').addEventListener('click', () => box.close());

  document.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    const d = b.dataset;
    if (d.chSet) return open(d.chSet as ChallengeKind);
    if (d.chPlan !== undefined) return open('week');
    if (d.chEdit) { const c = all.find((x) => x.id === d.chEdit); if (c) open(c.kind, c); return; }
    if (d.chIdea) { const [t, x] = ctx.ideas[kind()][Number(d.chIdea)]; $<HTMLInputElement>('#ch-title').value = t; $<HTMLTextAreaElement>('#ch-text').value = x; $('#ch-err').textContent = ''; return; }
    if (d.chShare) { const c = all.find((x) => x.id === d.chShare); if (c) ctx.share(`${c.title}. How did it feel?`); return; }
    if (d.chDelete) {
      if (!confirm('Delete this challenge?')) return;
      try { await ctx.api('POST', { action: 'challenge-delete', id: d.chDelete }); ctx.toast('Deleted'); await load(true); when(); } catch (x: any) { ctx.toast(x.message); }
      return;
    }
    if (d.chDone) {
      const c = all.find((x) => x.id === d.chDone);
      if (!c) return;
      const where = b.closest<HTMLElement>('[data-challenges]')!;
      c.mine = !c.mine; c.count += c.mine ? 1 : -1;
      render();
      $(`[data-ch-done="${c.id}"]`, where)?.focus({ preventScroll: true });
      if (c.mine) ctx.toast('You did it. Be proud of yourself.');
      try { await ctx.api('POST', { action: 'challenge-done', id: c.id, on: c.mine }); if (ctx.host()) load(true); }
      catch (x: any) { c.mine = !c.mine; c.count += c.mine ? 1 : -1; render(); ctx.toast(x.message); }
    }
  });
  return { load, render };
}
