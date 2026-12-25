// Goddess Creator Program — her week, as a calendar she can change.
// An item repeats on the days she picks, or happens once on a date.
import type { WeekItem, WeekKind } from '../data/goddess-week';

type Seed = [string, WeekKind, string, number, number[]];
type Ctx = {
  data: { kinds: Record<WeekKind, string>; days: string[]; ideas: Seed[]; templates: { id: string; title: string; line: string; items: Seed[] }[] };
  get: () => { week?: WeekItem[]; daily: Record<string, Record<string, boolean>> };
  save: () => void;
  toast: (m: string) => void;
};
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll(sel)] as T[];
const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dow = (d: Date) => (d.getDay() + 6) % 7;
const add = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
const clock = (n: number) => `${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
const HOUR = 52; // px, same as --h in program.astro

export const until = (i: WeekItem) => clock(mins(i.time) + i.mins);
export const occurs = (i: WeekItem, d: Date) => (i.date ? i.date === iso(d) : i.days.includes(dow(d)) && !i.skip?.includes(iso(d)));
/** "Monday, Wednesday · 08:00 to 09:00", for Allaia's page. */
export const when = (i: WeekItem, days: string[]) => `${i.date || (i.days.length === 7 ? 'Every day' : i.days.map((d) => days[d]).join(', '))} · ${i.time} to ${until(i)}${i.note ? ` · ${i.note}` : ''}`;

export function initWeek(ctx: Ctx) {
  const { kinds, days, ideas, templates } = ctx.data;
  const root = $('#week-cal');
  const dlg = $<HTMLDialogElement>('#week-dialog');
  const form = $<HTMLFormElement>('#week-form');
  const list = () => (ctx.get().week ||= []);
  let offset = 0; // weeks from this one
  let sel = dow(new Date()); // the day a phone shows
  let editing: WeekItem | null = null;
  let onDay = new Date();

  const monday = () => { const t = new Date(); return add(t, -dow(t) + offset * 7); };
  const on = (d: Date) => list().filter((i) => occurs(i, d)).sort((a, b) => mins(a.time) - mins(b.time));
  const key = (i: WeekItem) => `e:${i.id}`;
  const done = (i: WeekItem, d: Date) => !!ctx.get().daily[iso(d)]?.[key(i)];
  const make = ([title, kind, time, m, d]: Seed): WeekItem => ({ id: crypto.randomUUID(), title, kind, time, mins: m, days: [...d] });
  const changed = () => { ctx.save(); render(); renderToday(); };

  /** Items that overlap sit side by side. */
  function lanes(items: WeekItem[]) {
    const out: { i: WeekItem; lane: number; of: number }[] = [];
    let group: typeof out = [], end = -1;
    const close = () => { const n = Math.max(0, ...group.map((g) => g.lane)) + 1; group.forEach((g) => (g.of = n)); out.push(...group); group = []; };
    for (const i of items) {
      const from = mins(i.time);
      if (group.length && from >= end) { close(); end = -1; }
      const busy = group.filter((g) => mins(g.i.time) + Math.max(30, g.i.mins) > from).map((g) => g.lane);
      let lane = 0;
      while (busy.includes(lane)) lane++;
      group.push({ i, lane, of: 1 });
      end = Math.max(end, from + Math.max(30, i.mins));
    }
    close();
    return out;
  }

  function render() {
    const kept = $('.gw-scroll', root)?.scrollTop || 0;
    const m = monday();
    const week = days.map((_, n) => add(m, n));
    const all = week.flatMap(on);
    const first = Math.min(7, ...all.map((i) => Math.floor(mins(i.time) / 60)));
    const last = Math.min(24, Math.max(22, ...all.map((i) => Math.ceil((mins(i.time) + i.mins) / 60))));
    const f = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-GB', o);
    const now = new Date(), nowTop = ((now.getHours() - first) * 60 + now.getMinutes()) / 60;
    root.innerHTML = `
      <div class="gw-bar">
        <div class="gw-nav"><button type="button" class="gp-icon-btn" data-w-go="-1" aria-label="Week before">‹</button><button type="button" class="gp-icon-btn" data-w-go="1" aria-label="Next week">›</button>
          <p aria-live="polite"><b>${offset === 0 ? 'This week' : offset === 1 ? 'Next week' : offset === -1 ? 'Last week' : 'Week of'}</b> ${f(m, { day: 'numeric', month: 'short' })} to ${f(week[6], { day: 'numeric', month: 'short' })}</p>
          ${offset ? '<button type="button" class="gp-link" data-w-go="0">Back to this week</button>' : ''}</div>
        <button type="button" class="gp-btn gp-btn-dark" data-w-add>Add to my week</button>
      </div>
      ${list().length ? '' : `<div class="gw-start"><p><b>Start with a week that looks like yours.</b> You can change everything after. Or tap any hour to add your own.</p><div>${templates.map((t) => `<button type="button" data-w-template="${t.id}"><b>${esc(t.title)}</b><small>${esc(t.line)}</small></button>`).join('')}</div></div>`}
      <div class="gw-days" role="group" aria-label="Choose a day">${week.map((d, n) => `<button type="button" data-w-day="${n}" aria-pressed="${n === sel}" class="${n === sel ? 'is-on' : ''}${iso(d) === iso(now) ? ' is-today' : ''}" aria-label="${days[n]} ${d.getDate()}, ${on(d).length} planned"><small>${days[n].slice(0, 3)}</small><b>${d.getDate()}</b></button>`).join('')}</div>
      <div class="gw-scroll"><div class="gw-grid" style="height:${(last - first) * HOUR}px">
        <div class="gw-hours" aria-hidden="true">${Array.from({ length: last - first }, (_, h) => `<span style="top:${h * HOUR}px">${clock((first + h) * 60)}</span>`).join('')}</div>
        ${week.map((d, n) => `<div class="gw-col${n === sel ? ' is-sel' : ''}${iso(d) === iso(now) ? ' is-today' : ''}" data-w-col="${n}" data-first="${first}">
          ${iso(d) === iso(now) && nowTop > 0 && nowTop < last - first ? `<i class="gw-now" style="top:${nowTop * HOUR}px"></i>` : ''}
          ${lanes(on(d)).map(({ i, lane, of }) => {
            const top = (mins(i.time) / 60 - first) * HOUR, h = Math.max(28, Math.min(i.mins / 60, last - mins(i.time) / 60) * HOUR - 3);
            return `<button type="button" class="gw-item gw-${i.kind}${h < 44 ? ' is-short' : ''}${done(i, d) ? ' is-done' : ''}" data-w-item="${esc(i.id)}" data-n="${n}" style="top:${top}px;height:${h}px;left:calc(${(lane / of) * 100}% + 2px);width:calc(${100 / of}% - 4px)" aria-label="${esc(`${i.title}, ${days[n]} ${i.time} to ${until(i)}, ${kinds[i.kind]}${done(i, d) ? ', done' : ''}. Change it`)}"><b>${esc(i.title)}</b><small>${i.time}</small></button>`;
          }).join('')}</div>`).join('')}
      </div></div>
      <ul class="gw-key">${Object.entries(kinds).map(([k, v]) => `<li><i class="gw-${k}"></i>${esc(v)}</li>`).join('')}</ul>
      ${list().length ? `<details class="gcl-more"><summary>Start again from a ready week</summary><div class="gw-start"><div>${templates.map((t) => `<button type="button" data-w-template="${t.id}"><b>${esc(t.title)}</b><small>${esc(t.line)}</small></button>`).join('')}</div></div></details>` : ''}`;
    $('.gw-scroll', root).scrollTop = kept;
  }
  /** On the home screen the hours scroll. Start at the first thing planned that day. */
  function toFirst() {
    const box = $('.gw-scroll', root);
    const tops = $$('.gw-col.is-sel .gw-item, .gw-col.is-sel .gw-now', box).map((e) => e.offsetTop);
    box.scrollTop = Math.max(0, (tops.length ? Math.min(...tops) : HOUR) - 20);
  }

  /** Today's plan, on the home screen. */
  function renderToday() {
    const t = new Date();
    const items = on(t);
    $('#day-events').innerHTML = items.length
      ? items.map((i) => `<li><label><input type="checkbox" data-w-done="${esc(i.id)}"${done(i, t) ? ' checked' : ''} /><span><small>${i.time}</small> ${esc(i.title)}</span></label></li>`).join('')
      : `<li class="py-2 text-sm">${list().length ? 'Nothing planned today. Enjoy the space.' : '<a class="gp-link" href="#my-week">Plan my week</a>'}</li>`;
  }

  // ------------------------------------------------------- add and change
  const field = <T extends HTMLElement = HTMLInputElement>(id: string) => $<T>(`#week-${id}`);
  function openForm(i: WeekItem | null, d: Date, seed?: Partial<WeekItem>) {
    editing = i; onDay = d;
    const v = { title: '', kind: 'me' as WeekKind, time: '09:00', mins: 60, days: [dow(d)], note: '', ...seed, ...i };
    $('#week-h').textContent = i ? 'Change it' : 'Add to my week';
    field('title').value = v.title;
    field('time').value = v.time;
    const len = field<HTMLSelectElement>('mins');
    len.querySelector('[data-own]')?.remove();
    if (![...len.options].some((o) => Number(o.value) === v.mins)) len.insertAdjacentHTML('beforeend', `<option data-own value="${v.mins}">${v.mins} minutes</option>`);
    len.value = String(v.mins);
    field('note').value = v.note || '';
    field('date').value = i?.date || iso(d);
    $<HTMLInputElement>(`[name="week-kind"][value="${v.kind}"]`, form).checked = true;
    $<HTMLInputElement>(`[name="week-rep"][value="${i?.date ? 'once' : 'weekly'}"]`, form).checked = true;
    $$<HTMLInputElement>('[name="week-day"]', form).forEach((c) => (c.checked = v.days.includes(Number(c.value))));
    $('#week-ideas').hidden = !!i;
    $('#week-manage').hidden = !i;
    $('#week-skip').hidden = !i || !!i.date;
    $('#week-skip').textContent = `Skip it on ${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}`;
    if (i) $('#week-done').textContent = done(i, d) ? 'Not done after all' : 'I did this';
    $('#week-err').textContent = '';
    repeat();
    dlg.showModal();
    dlg.scrollTop = 0;
    if (!i) field('title').focus();
  }
  const once = () => $<HTMLInputElement>('[name="week-rep"][value="once"]', form).checked;
  function repeat() { $('#week-days').hidden = once(); $('#week-once').hidden = !once(); }
  form.addEventListener('change', (e) => { if ((e.target as HTMLInputElement).name === 'week-rep') repeat(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = field('title').value.trim();
    const picked = $$<HTMLInputElement>('[name="week-day"]:checked', form).map((c) => Number(c.value));
    const err = !title ? 'Give it a name.' : !field('time').value ? 'Choose a time.' : once() ? (field('date').value ? '' : 'Choose a date.') : picked.length ? '' : 'Choose at least one day.';
    if (err) { $('#week-err').textContent = err; return; }
    const next: WeekItem = {
      id: editing?.id || crypto.randomUUID(), title, time: field('time').value, mins: Number(field('mins').value),
      kind: $<HTMLInputElement>('[name="week-kind"]:checked', form).value as WeekKind, days: once() ? [] : picked,
      ...(once() ? { date: field('date').value } : editing?.skip ? { skip: editing.skip } : {}),
      ...(field('note').value.trim() ? { note: field('note').value.trim() } : {}),
    };
    const at = list().findIndex((i) => i.id === next.id);
    if (at >= 0) list()[at] = next; else list().push(next);
    dlg.close();
    changed();
    ctx.toast(editing ? 'Changed' : 'Added to your week');
  });
  $('#week-ideas').addEventListener('click', (e) => {
    const n = (e.target as HTMLElement).closest<HTMLElement>('[data-w-idea]')?.dataset.wIdea;
    if (n == null) return;
    const s = make(ideas[Number(n)]);
    dlg.close();
    openForm(null, onDay, { title: s.title, kind: s.kind, time: s.time, mins: s.mins, days: s.days });
  });
  $('#week-manage').addEventListener('click', (e) => {
    const id = (e.target as HTMLElement).closest('button')?.id;
    if (!id || !editing) return;
    if (id === 'week-done') tick(editing, onDay, !done(editing, onDay));
    if (id === 'week-skip') { (editing.skip ||= []).push(iso(onDay)); ctx.toast('Skipped, just this once'); }
    if (id === 'week-delete') {
      if (!editing.date && editing.days.length > 1 && !confirm(`Delete ${editing.title} from every day?`)) return;
      list().splice(list().indexOf(editing), 1);
      ctx.toast('Deleted');
    }
    dlg.close();
    changed();
  });
  $('#week-cancel').addEventListener('click', () => dlg.close());

  function tick(i: WeekItem, d: Date, v: boolean) { (ctx.get().daily[iso(d)] ||= {})[key(i)] = v; }
  document.addEventListener('change', (e) => {
    const id = (e.target as HTMLInputElement).dataset?.wDone;
    const i = id && list().find((x) => x.id === id);
    if (i) { tick(i, new Date(), (e.target as HTMLInputElement).checked); ctx.save(); render(); }
  });

  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const b = t.closest<HTMLElement>('button');
    const m = monday();
    if (b?.dataset.wGo) { const n = Number(b.dataset.wGo); offset = n ? offset + n : 0; if (!n) sel = dow(new Date()); render(); $(`[data-w-go="${n || 1}"]`, root).focus({ preventScroll: true }); return; }
    if (b?.dataset.wDay) { sel = Number(b.dataset.wDay); render(); $(`[data-w-day="${sel}"]`, root).focus({ preventScroll: true }); return; }
    if (b?.dataset.wAdd !== undefined) return openForm(null, add(m, sel));
    if (b?.dataset.wItem) { const i = list().find((x) => x.id === b.dataset.wItem); if (i) openForm(i, add(m, Number(b.dataset.n))); return; }
    if (b?.dataset.wTemplate) {
      const tpl = templates.find((x) => x.id === b.dataset.wTemplate)!;
      if (list().length && !confirm(`Replace your whole week with "${tpl.title}"?`)) return;
      ctx.get().week = tpl.items.map(make);
      changed();
      ctx.toast('Your week is ready. Tap anything to change it.');
      return;
    }
    const col = !b && t.closest<HTMLElement>('[data-w-col]');
    if (col) {
      const at = Number(col.dataset.first) * 60 + Math.floor(((e as MouseEvent).clientY - col.getBoundingClientRect().top) / HOUR * 2) * 30;
      openForm(null, add(m, Number(col.dataset.wCol)), { time: clock(Math.max(0, Math.min(1410, at))) });
    }
  });
  return { render, renderToday, toFirst };
}
