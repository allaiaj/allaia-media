// Goddess Creator Program — building her day: drag a ritual into her morning,
// midday or evening, move it around, or tap it. And eight glasses of water.
import type { Slot } from '../data/goddess-rituals';
import { draggable } from './goddess-drag';

type Ctx = {
  library: Record<Slot, [string, string][]>;
  label: (s: Slot) => string;
  get: () => Record<Slot, string[]>;
  changed: () => void;
  toast: (m: string) => void;
  water: () => number;
  setWater: (n: number) => void;
};
const SLOTS: Slot[] = ['morning', 'midday', 'evening'];
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const GRIP = '<svg viewBox="0 0 12 20" width="12" height="20" fill="currentColor" aria-hidden="true"><circle cx="3" cy="4" r="1.5"/><circle cx="9" cy="4" r="1.5"/><circle cx="3" cy="10" r="1.5"/><circle cx="9" cy="10" r="1.5"/><circle cx="3" cy="16" r="1.5"/><circle cx="9" cy="16" r="1.5"/></svg>';

export function initRoutine(ctx: Ctx) {
  const root = $('#routine-card');
  const lib = $('#habit-library');
  const dock = $('#habit-dock');
  const looks: Record<string, string> = {};
  SLOTS.forEach((s) => ctx.library[s].forEach(([t, l]) => (looks[t] = l)));
  let tab: Slot = 'morning';
  const where = (t: string) => SLOTS.find((s) => ctx.get()[s].includes(t));

  function render() {
    SLOTS.forEach((s) => {
      const items = ctx.get()[s];
      $(`[data-slot-count="${s}"]`).textContent = items.length ? `${items.length} ${items.length === 1 ? 'ritual' : 'rituals'}` : '';
      $(`[data-slot-list="${s}"]`).innerHTML = items.length
        ? items.map((t, i) => `<li class="rb-item lk-${looks[t] || 'own'}" data-r="${s}:${i}"><button type="button" class="rb-grip" data-grip aria-label="${esc(`Move ${t}. ${ctx.label(s)}, ${i + 1} of ${items.length}. Use the arrow keys.`)}">${GRIP}</button><span>${esc(t)}</span><button type="button" class="gp-remove" data-no-drag data-slot-remove="${s}:${i}" aria-label="Remove ${esc(t)}">×</button></li>`).join('')
        : '<li class="rb-none">Drop your first ritual here</li>';
    });
    $$<HTMLButtonElement>('[data-lib-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.libTab === tab)));
    lib.innerHTML = ctx.library[tab].map(([t, l]) => { const on = !!where(t); return `<button type="button" class="rb-lib lk-${l}${on ? ' is-added' : ''}" data-lib="${esc(t)}" aria-pressed="${on}">${GRIP}<span>${esc(t)}</span><i aria-hidden="true">${on ? '✓' : '+'}</i></button>`; }).join('');
  }

  function put(text: string, to: Slot, at = Infinity) {
    const from = where(text);
    const r = ctx.get();
    if (from) {
      const i = r[from].indexOf(text);
      r[from].splice(i, 1);
      if (from === to && i < at) at--;
    }
    r[to].splice(Math.min(at, r[to].length), 0, text);
    ctx.changed();
    return from;
  }

  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!b) return;
    if (b.dataset.libTab) { tab = b.dataset.libTab as Slot; render(); lib.scrollLeft = 0; return; }
    if (b.dataset.lib) {
      const t = b.dataset.lib, s = where(t);
      if (s) { ctx.get()[s] = ctx.get()[s].filter((x) => x !== t); ctx.changed(); ctx.toast('Taken out of your routine'); }
      else { put(t, tab); ctx.toast(`Added to your ${tab}`); }
      $$<HTMLElement>('[data-lib]', lib).find((x) => x.dataset.lib === t)?.focus({ preventScroll: true });
      return;
    }
    if (b.dataset.slotRemove) {
      const [s, i] = b.dataset.slotRemove.split(':');
      ctx.get()[s as Slot].splice(Number(i), 1);
      ctx.changed();
    }
  });
  root.addEventListener('keydown', (e) => {
    const li = (e.target as HTMLElement).closest('[data-grip]')?.closest<HTMLElement>('[data-r]');
    if (!li || !e.key.startsWith('Arrow')) return;
    e.preventDefault();
    const [s, n] = li.dataset.r!.split(':') as [Slot, string];
    const i = Number(n), text = ctx.get()[s][i];
    const to = SLOTS[SLOTS.indexOf(s) + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0)];
    if (!to || (e.key === 'ArrowUp' && !i)) return;
    if (to !== s) put(text, to); else put(text, s, e.key === 'ArrowUp' ? i - 1 : i + 2);
    const now = `${to}:${ctx.get()[to].indexOf(text)}`;
    $(`[data-r="${now}"] [data-grip]`).focus();
  });

  // ------------------------------------------------------------- dragging
  const gap = document.createElement('li');
  gap.className = 'rb-gap';
  let aim: { to: Slot; at: number } | null = null;
  const text = (el: HTMLElement) => { if (el.dataset.lib) return el.dataset.lib; const [s, i] = el.dataset.r!.split(':'); return ctx.get()[s as Slot][Number(i)]; };
  draggable(root, '[data-lib], [data-r]', {
    start: () => { dock.hidden = false; },
    still: () => getComputedStyle(dock).display !== 'none',
    over(_el, x, y) {
      const zone = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-drop-slot]');
      $$('[data-drop-slot]').forEach((z) => z.classList.toggle('is-over', z === zone));
      if (!zone) { aim = null; gap.remove(); return; }
      const to = zone.dataset.dropSlot as Slot;
      if (dock.contains(zone)) { aim = { to, at: Infinity }; gap.remove(); return; }
      const items = $$('[data-r]', zone);
      const next = items.find((li) => { const r = li.getBoundingClientRect(); return y < r.top + r.height / 2; });
      aim = { to, at: next ? Number(next.dataset.r!.split(':')[1]) : Infinity };
      $('ul', zone).insertBefore(gap, next || null);
    },
    drop(el) {
      if (!aim) return;
      const t = text(el);
      const from = put(t, aim.to, aim.at);
      if (from !== aim.to) ctx.toast(`${from ? 'Moved' : 'Added'} to your ${aim.to}`);
    },
    end() { dock.hidden = true; gap.remove(); aim = null; $$('[data-drop-slot]').forEach((z) => z.classList.remove('is-over')); },
  });

  // --------------------------------------------------------------- water
  const GLASS = 'M7 3h34l-4.4 53.2A4 4 0 0 1 32.6 60H15.4a4 4 0 0 1-4-3.8Z';
  $$('[data-water]').forEach((el, k) => {
    el.innerHTML = `<div class="wt-say"><p class="gc-kicker">Water today</p><p class="wt-n"><b></b> <span>of 8 glasses</span></p><p class="wt-line" aria-live="polite"></p></div>
      <div class="wt-row">${Array.from({ length: 8 }, (_, i) => `<button type="button" data-glass="${i + 1}" style="--i:${i}"><svg viewBox="0 0 48 62" aria-hidden="true"><clipPath id="wt-${k}-${i}"><path d="${GLASS}"/></clipPath><path class="wt-glass" d="${GLASS}"/><g clip-path="url(#wt-${k}-${i})"><g class="wt-fill"><path d="M-48 14q12-5 24 0t24 0 24 0 24 0 24 0 24 0V70H-48Z"/></g></g><path class="wt-edge" d="${GLASS}"/><path class="wt-shine" d="M14 12l2.6 34"/></svg></button>`).join('')}</div>`;
    el.addEventListener('click', (e) => {
      const n = Number((e.target as HTMLElement).closest<HTMLElement>('[data-glass]')?.dataset.glass);
      if (n) ctx.setWater(ctx.water() === n ? n - 1 : n);
    });
  });
  function renderWater() {
    const n = ctx.water();
    const line = ['Start with one. Your body will thank you.', 'A good start.', 'Keep it close to you.', 'Your skin loves this.', 'Halfway.', 'You are taking care of her.', 'Almost there.', 'One more.', 'Eight glasses. You are glowing.'][n];
    $$('[data-water]').forEach((el) => {
      el.classList.toggle('is-full', n === 8);
      $('.wt-n b', el).textContent = String(n);
      $('.wt-line', el).textContent = line;
      $$('[data-glass]', el).forEach((b, i) => { b.classList.toggle('is-on', i < n); b.setAttribute('aria-pressed', String(i < n)); b.setAttribute('aria-label', `${i + 1} ${i ? 'glasses' : 'glass'}`); });
    });
  }
  return { render, renderWater };
}
