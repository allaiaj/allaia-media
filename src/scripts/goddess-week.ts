// Goddess Creator Program — her week, as a calendar she can change.
// An item repeats on the days she picks, or happens once on a date.
import type { WeekItem, WeekKind } from '../data/goddess-week';
import { draggable } from './goddess-drag';
import { upcomingMoons, moonPath } from './moon';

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
const arrow = (d: string) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const hours = (m: number) => { const h = Math.round(m / 30) / 2; return `${h} ${h === 1 ? 'hour' : 'hours'}`; };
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
    const along = $('.gw-tray > div', root)?.scrollLeft || 0;
    const m = monday();
    const week = days.map((_, n) => add(m, n));
    const all = week.flatMap(on);
    const first = Math.min(7, ...all.map((i) => Math.floor(mins(i.time) / 60)));
    const last = Math.min(24, Math.max(22, ...all.map((i) => Math.ceil((mins(i.time) + i.mins) / 60))));
    const f = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-GB', o);
    const now = new Date(), nowTop = ((now.getHours() - first) * 60 + now.getMinutes()) / 60;
    const span = m.getMonth() === week[6].getMonth()
      ? `${m.getDate()} to ${week[6].getDate()} <em>${f(m, { month: 'long' })}</em>`
      : `${m.getDate()} <em>${f(m, { month: 'short' })}</em> to ${week[6].getDate()} <em>${f(week[6], { month: 'short' })}</em>`;
    const moons = upcomingMoons(m, 2);
    const moonOn = (d: Date) => moons.find((x) => iso(x.date) === iso(d));
    const spent = (Object.keys(kinds) as WeekKind[]).map((k) => ({ k, m: all.filter((i) => i.kind === k).reduce((n, i) => n + i.mins, 0) }));
    const hers = spent.filter((x) => ['me', 'move', 'ritual'].includes(x.k)).reduce((n, x) => n + x.m, 0);
    root.innerHTML = `
      <div class="gw-bar">
        <div class="gw-nav"><button type="button" class="gp-icon-btn" data-w-go="-1" aria-label="Week before">${arrow('M14.5 5.5 8 12l6.5 6.5')}</button><button type="button" class="gp-icon-btn" data-w-go="1" aria-label="Next week">${arrow('M9.5 5.5 16 12l-6.5 6.5')}</button>
          <p aria-live="polite"><b>${offset === 0 ? 'This week' : offset === 1 ? 'Next week' : offset === -1 ? 'Last week' : 'Week of'}</b> <span>${span}</span></p>
          ${offset ? '<button type="button" class="gp-link" data-w-go="0">Back to this week</button>' : ''}</div>
        <button type="button" class="gp-btn gp-btn-dark" data-w-add>Add to my week</button>
      </div>
      ${list().length ? '' : `<div class="gw-start"><p><b>Start with a week that looks like yours.</b> You can change everything after. Or tap any hour to add your own.</p><div>${templates.map((t) => `<button type="button" data-w-template="${t.id}"><b>${esc(t.title)}</b><small>${esc(t.line)}</small></button>`).join('')}</div></div>`}
      <div class="gw-tray"><p>Drag one into your week, or tap it.</p><div>${ideas.map(([t, k], n) => `<button type="button" class="gw-idea gw-${k}" data-w-tray="${n}"><svg viewBox="0 0 12 20" width="11" height="18" fill="currentColor" aria-hidden="true"><circle cx="3" cy="4" r="1.5"/><circle cx="9" cy="4" r="1.5"/><circle cx="3" cy="10" r="1.5"/><circle cx="9" cy="10" r="1.5"/><circle cx="3" cy="16" r="1.5"/><circle cx="9" cy="16" r="1.5"/></svg>${esc(t)}</button>`).join('')}</div></div>
      <div class="gw-days" role="group" aria-label="Choose a day">${week.map((d, n) => `<button type="button" data-w-day="${n}" aria-pressed="${n === sel}" class="${n === sel ? 'is-on' : ''}${iso(d) === iso(now) ? ' is-today' : ''}" aria-label="${days[n]} ${d.getDate()}, ${on(d).length} planned${moonOn(d) ? `, ${moonOn(d)!.type} moon` : ''}"><small>${days[n].slice(0, 3)}</small><b>${d.getDate()}</b><span class="gw-dots" aria-hidden="true">${moonOn(d) ? `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47"/><path d="${moonPath(moonOn(d)!.type === 'full' ? 0.5 : 0.001)}"/></svg><em>${moonOn(d)!.type === 'full' ? 'Full moon' : 'New moon'}</em>` : [...new Set(on(d).map((i) => i.kind))].slice(0, 4).map((k) => `<i class="gw-${k}"></i>`).join('')}</span></button>`).join('')}</div>
      <div class="gw-scroll"><div class="gw-grid" style="height:${(last - first) * HOUR}px">
        <div class="gw-hours" aria-hidden="true">${Array.from({ length: last - first }, (_, h) => `<span style="top:${h * HOUR}px">${clock((first + h) * 60)}</span>`).join('')}</div>
        ${week.map((d, n) => `<div class="gw-col${n === sel ? ' is-sel' : ''}${iso(d) === iso(now) ? ' is-today' : ''}" data-w-col="${n}" data-first="${first}">
          ${iso(d) === iso(now) && nowTop > 0 && nowTop < last - first ? `<i class="gw-now" style="top:${nowTop * HOUR}px"></i>` : ''}
          ${lanes(on(d)).map(({ i, lane, of }) => {
            const top = (mins(i.time) / 60 - first) * HOUR, h = Math.max(28, Math.min(i.mins / 60, last - mins(i.time) / 60) * HOUR - 3);
            return `<button type="button" class="gw-item gw-${i.kind}${h < 44 ? ' is-short' : ''}${done(i, d) ? ' is-done' : ''}" data-w-item="${esc(i.id)}" data-n="${n}" style="top:${top}px;height:${h}px;left:calc(${(lane / of) * 100}% + 2px);width:calc(${100 / of}% - 4px)" aria-label="${esc(`${i.title}, ${days[n]} ${i.time} to ${until(i)}, ${kinds[i.kind]}${done(i, d) ? ', done' : ''}. Change it`)}"><b>${esc(i.title)}</b><small>${i.time}${of === 1 && h > 70 ? ` to ${until(i)}` : ''}</small>${done(i, d) ? '<i class="gw-tick" aria-hidden="true">✓</i>' : ''}</button>`;
          }).join('')}</div>`).join('')}
      </div></div>
      ${all.length ? `<div class="gw-sum">
        <p>${hers ? `<b>${hours(hers)}</b> this week ${hers === 60 ? 'is' : 'are'} only for you.` : 'Nothing this week is only for you yet. Start with one hour.'}</p>
        <div class="gw-mix" aria-hidden="true">${spent.filter((x) => x.m).map((x) => `<i class="gw-${x.k}" style="flex-grow:${x.m}"></i>`).join('')}</div>
        <ul class="gw-key">${spent.filter((x) => x.m).map((x) => `<li><i class="gw-${x.k}"></i>${esc(kinds[x.k])} <small>${hours(x.m)}</small></li>`).join('')}</ul></div>` : ''}
      ${list().length ? `<details class="gcl-more"><summary>Start again from a ready week</summary><div class="gw-start"><div>${templates.map((t) => `<button type="button" data-w-template="${t.id}"><b>${esc(t.title)}</b><small>${esc(t.line)}</small></button>`).join('')}</div></div></details>` : ''}`;
    $('.gw-scroll', root).scrollTop = kept;
    $('.gw-tray > div', root).scrollLeft = along;
  }
  /** On the home screen the hours scroll. Start at the first thing planned that day. */
  function toFirst() {
    const box = $('.gw-scroll', root);
    if (!box) return; // not drawn yet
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
    if (b?.dataset.wTray) { const s = make(ideas[Number(b.dataset.wTray)]); return openForm(null, add(m, sel), { title: s.title, kind: s.kind, time: s.time, mins: s.mins, days: s.days }); }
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
  // ------------------------------------------------------------- dragging
  // What she drags is what moves: that one day, every week. Other days stay.
  let aim: { n: number; time?: string } | null = null;
  const mark = document.createElement('div');
  mark.className = 'gw-drop';
  const held = (el: HTMLElement) => (el.dataset.wItem ? list().find((x) => x.id === el.dataset.wItem)! : make(ideas[Number(el.dataset.wTray)]));
  const same = (a: WeekItem, b: WeekItem) => a !== b && !a.date && !b.date && a.title === b.title && a.time === b.time && a.mins === b.mins && a.kind === b.kind && (a.note || '') === (b.note || '');
  function move(i: WeekItem, from: number, to: number, time: string) {
    if (from === to && time === i.time) return;
    const m = monday();
    if (i.date) { i.date = iso(add(m, to)); i.time = time; return; }
    const was = done(i, add(m, from));
    let one = i;
    if (i.days.length > 1) {
      i.days = i.days.filter((d) => d !== from);
      one = { ...i, id: crypto.randomUUID(), days: [to], time };
      delete one.skip;
      list().push(one);
      if (was && from === to) tick(one, add(m, to), true);
    } else { i.days = [to]; i.time = time; delete i.skip; }
    const twin = list().find((x) => same(x, one));
    if (twin) { twin.days = [...new Set([...twin.days, to])].sort(); list().splice(list().indexOf(one), 1); }
  }
  draggable(root, '[data-w-item], [data-w-tray]', {
    over(el, x, y, top) {
      const at = document.elementFromPoint(x, y);
      const day = at?.closest<HTMLElement>('[data-w-day]');
      const col = at?.closest<HTMLElement>('[data-w-col]');
      $$('[data-w-day]', root).forEach((b) => b.classList.toggle('is-aim', b === day));
      if (day) { aim = { n: Number(day.dataset.wDay) }; mark.remove(); return; }
      if (!col) { aim = null; mark.remove(); return; }
      const i = held(el), first = Number(col.dataset.first) * 60;
      const from = el.dataset.wItem ? top : y - 14;
      const start = Math.max(0, Math.min(1440 - Math.max(15, i.mins), first + Math.round(((from - col.getBoundingClientRect().top) / HOUR) * 4) * 15));
      aim = { n: Number(col.dataset.wCol), time: clock(start) };
      mark.style.top = `${((start - first) / 60) * HOUR}px`;
      mark.style.height = `${Math.max(28, (i.mins / 60) * HOUR - 3)}px`;
      mark.textContent = clock(start);
      if (mark.parentElement !== col) col.append(mark);
    },
    drop(el) {
      if (!aim) return;
      const i = held(el), time = aim.time || i.time;
      if (el.dataset.wItem) move(i, Number(el.dataset.n), aim.n, time);
      else list().push({ ...i, time, days: [aim.n] });
      sel = aim.n;
      changed();
      ctx.toast(`${el.dataset.wItem ? 'Moved to' : 'Added to'} ${days[aim.n]}, ${time}`);
    },
    end() { mark.remove(); aim = null; $$('.is-aim', root).forEach((b) => b.classList.remove('is-aim')); },
  });
  return { render, renderToday, toFirst };
}
