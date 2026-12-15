// Goddess Creator Program — member app behaviour.
// Everything a member does is saved to localStorage under one key, so a
// backup is a single JSON file and nothing ever leaves her device.

type Tier = 'rising' | 'creator' | 'inner';
type Deal = { id: string; brand: string; contact: string; sent: string; status: string; value: number; notes: string };
type State = {
  v: 1;
  tier?: Tier;
  checks: Record<string, boolean>;
  notes: Record<string, string>;
  brand: Record<string, string>;
  routine: string[];
  daily: Record<string, Record<string, boolean>>; // yyyy-mm-dd -> item -> done
  deals: Deal[];
};

type AppData = {
  program: { name: string; startDate: string; totalDays: number; liveWeeks: number; callTime: string; links: Record<string, string> };
  tiers: Record<Tier, { name: string; short: string; rank: number }>;
  weeks: { n: number; title: string; walkAway: string; callDate: string }[];
  roadmap: { week: number; theme: string; tasks: string[] }[];
  prompts: { id: string; category: string; title: string; use: string; prompt: string; tier?: Tier }[];
  defaultMorningRoutine: string[];
  confidenceRitual: string[];
  affirmations: string[];
  outreachStatuses: string[];
  followUpDays: number[];
  pitchTemplates: { id: string; title: string; subject?: string; body: string }[];
  accessHashes: Record<string, Tier>;
};

const KEY = 'gcp:v1';
const DAY = 86_400_000;
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll(sel)] as T[];
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// Local calendar dates, so "today" flips at her midnight, not UTC's.
const isoLocal = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseLocal = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const daysBetween = (a: Date, b: Date) => Math.round((parseLocal(isoLocal(b)).getTime() - parseLocal(isoLocal(a)).getTime()) / DAY);
const fmt = (d: Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => d.toLocaleDateString('en-GB', opts);

function load(): State {
  const blank: State = { v: 1, checks: {}, notes: {}, brand: {}, routine: [], daily: {}, deals: [] };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    return raw && raw.v === 1 ? { ...blank, ...raw } : blank;
  } catch {
    return blank;
  }
}

export function initProgramApp() {
  const data: AppData = JSON.parse($('#gp-data').textContent || '{}');
  let state = load();
  if (!state.routine.length) state.routine = [...data.defaultMorningRoutine];

  let saveTimer = 0;
  const save = () => {
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(state)); }
      catch { toast('Could not save. Download a backup in Resources.'); }
    }, 150);
  };

  const toastEl = $('#toast');
  let toastTimer = 0;
  function toast(msg: string) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-on'), 2200);
  }

  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); toast('Copied'); }
    catch {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('Copied');
    }
  }

  function download(name: string, text: string, type = 'text/plain') {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ------------------------------------------------------------------ gate
  const gate = $('#gate');
  const app = $('#app');

  async function hash(code: string) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code.trim().toUpperCase()));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  $('#gate-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $<HTMLInputElement>('#gate-code');
    const tier = data.accessHashes[await hash(input.value)];
    if (!tier) {
      $('#gate-err').textContent = 'That code does not match. Check your welcome email, or email Allaia.';
      input.select();
      return;
    }
    state.tier = tier;
    save();
    enter();
  });

  function enter() {
    gate.hidden = true;
    gate.style.display = 'none';
    app.hidden = false;
    document.body.dataset.tier = state.tier!;
    $('#tier-chip').innerHTML = `<span style="width:6px;height:6px;border-radius:50%;background:#D4AF6C"></span>${esc(data.tiers[state.tier!].name)}`;
    renderAll();
    route();
  }

  // ----------------------------------------------------------------- tabs
  const tabIds = $$<HTMLAnchorElement>('[data-tab]').map((a) => a.dataset.tab!);
  function route() {
    let id = location.hash.slice(1);
    if (!tabIds.includes(id) || (id === 'vip' && state.tier !== 'inner')) id = 'today';
    $$<HTMLElement>('[data-panel]').forEach((p) => (p.hidden = p.dataset.panel !== id));
    $$<HTMLAnchorElement>('[data-tab]').forEach((a) => a.setAttribute('aria-selected', String(a.dataset.tab === id)));
    $(`[data-tab="${id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  window.addEventListener('hashchange', () => { route(); window.scrollTo({ top: 0 }); });

  // ------------------------------------------------------- program clock
  const start = parseLocal(data.program.startDate);
  function clock() {
    const now = new Date();
    const dayIndex = daysBetween(start, now) + 1; // 1-based
    const day = Math.max(0, Math.min(dayIndex, data.program.totalDays));
    const week = dayIndex < 1 ? 1 : Math.min(Math.ceil(dayIndex / 7), data.roadmap.length);
    return { now, dayIndex, day, week, before: dayIndex < 1, after: dayIndex > data.program.totalDays };
  }

  // --------------------------------------------------- generic checkboxes
  function syncChecks() {
    $$<HTMLInputElement>('input[data-check]').forEach((c) => (c.checked = !!state.checks[c.dataset.check!]));
  }
  document.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.dataset?.check) {
      state.checks[el.dataset.check] = el.checked;
      // The same roadmap task can show on Today and on Roadmap.
      $$<HTMLInputElement>(`input[data-check="${el.dataset.check}"]`).forEach((c) => (c.checked = el.checked));
      save();
      renderProgress();
      if (el.checked && el.dataset.check.endsWith('-done')) toast('Beautiful. That one is yours.');
    }
  });

  $$('[data-reset-prefix]').forEach((b) =>
    b.addEventListener('click', () => {
      const p = b.dataset.resetPrefix!;
      Object.keys(state.checks).forEach((k) => k.startsWith(p) && delete state.checks[k]);
      save(); syncChecks();
    })
  );

  // ---------------------------------------------------------------- today
  function renderToday() {
    const c = clock();
    const w = data.weeks[Math.min(c.week, data.weeks.length) - 1];
    const live = c.week <= data.program.liveWeeks;
    if (c.before) {
      const n = 1 - c.dayIndex;
      $('#today-eyebrow').textContent = `${data.program.name} · begins ${fmt(start, { weekday: 'long', day: 'numeric', month: 'long' })}`;
      $('#today-title').innerHTML = `Day 1 is in <span class="italic gp-accent">${n} ${n === 1 ? 'day' : 'days'}</span>`;
      $('#today-sub').textContent = 'Start now. Build your morning routine, fill in My brand in the AI prompts tab, and read week 1 before the first call.';
    } else if (c.after) {
      $('#today-eyebrow').textContent = `${data.program.name} · complete`;
      $('#today-title').innerHTML = `Day 90. <span class="italic gp-accent">You became her.</span>`;
      $('#today-sub').textContent = 'Write your day 90 reflection in the workbook, then set your next 90 days.';
    } else {
      $('#today-eyebrow').textContent = `Week ${c.week} · ${live ? w.title : data.roadmap[c.week - 1].theme}`;
      $('#today-title').innerHTML = `Day <span class="italic gp-accent">${c.day}</span> of ${data.program.totalDays}`;
      $('#today-sub').textContent = live
        ? `This week you walk away with: ${w.walkAway.toLowerCase()}.`
        : 'The live weeks are done. This is where your rhythm becomes your life.';
    }
    $('#day-chip').textContent = c.before ? `Begins ${fmt(start)}` : c.after ? 'Day 90 complete' : `Day ${c.day} of ${data.program.totalDays}`;

    const aff = data.affirmations;
    $('#today-affirmation').textContent = aff[(Math.max(c.dayIndex, 1) - 1) % aff.length];

    // Next live call
    const next = data.weeks.find((wk) => daysBetween(c.now, parseLocal(wk.callDate)) >= 0);
    const nc = $('#next-call');
    if (next) {
      const d = parseLocal(next.callDate);
      const inDays = daysBetween(c.now, d);
      const when = inDays === 0 ? 'Today' : inDays === 1 ? 'Tomorrow' : fmt(d, { weekday: 'long', day: 'numeric', month: 'short' });
      const live = state.tier !== 'rising';
      const link = data.program.links.liveCall;
      nc.innerHTML = `
        <p class="text-eyebrow uppercase text-ink-mute">${live ? 'Next live call' : 'Next call recording'}</p>
        <p class="mt-2 font-display text-2xl">Week ${next.n} · ${esc(next.title)}</p>
        <p class="mt-1 text-ink-soft">${when}${data.program.callTime ? ' · ' + esc(data.program.callTime) : ''}${live ? '' : ' · recording shortly after'}</p>
        ${live && link && inDays === 0 ? `<a class="gp-btn gp-btn-dark mt-4" href="${esc(link)}" target="_blank" rel="noopener">Join the live call</a>` : ''}`;
    } else {
      nc.innerHTML = `<p class="text-eyebrow uppercase text-ink-mute">Live calls</p><p class="mt-2 text-ink-soft">All six calls are done. Every recording is in <a class="gp-link" href="#weeks">The 6 weeks</a>.</p>`;
    }

    // This week's roadmap tasks
    const rm = data.roadmap[c.week - 1];
    $('#week-theme').textContent = `Week ${rm.week} · ${rm.theme}`;
    $('#week-tasks').innerHTML = rm.tasks
      .map((t, i) => `<li><label><input type="checkbox" data-check="rm-${rm.week}-${i}" /><span>${esc(t)}</span></label></li>`)
      .join('');

    renderDaily();
  }

  // Daily lists reset each morning: stored per date.
  const today = () => isoLocal(new Date());
  function dailyList(el: HTMLElement, prefix: string, items: string[], editable: boolean) {
    const done = state.daily[today()] || {};
    el.innerHTML = items
      .map((t, i) => `<li><label><input type="checkbox" data-daily="${prefix}${i}" ${done[prefix + i] ? 'checked' : ''} /><span>${esc(t)}</span></label>${
        editable && editing ? `<button type="button" class="gp-remove" data-remove="${i}" aria-label="Remove ${esc(t)}">×</button>` : ''
      }</li>`)
      .join('');
  }

  let editing = false;
  function renderDaily() {
    dailyList($('#routine-list'), 'r', state.routine, true);
    dailyList($('#ritual-list'), 'c', data.confidenceRitual, false);
    // Streak: consecutive days with the whole morning routine done.
    const complete = (iso: string) => {
      const d = state.daily[iso];
      return !!d && state.routine.every((_, i) => d['r' + i]);
    };
    let streak = 0;
    const cursor = new Date();
    if (!complete(today())) cursor.setDate(cursor.getDate() - 1); // today still in progress
    while (complete(isoLocal(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1); }
    $('#routine-streak').textContent = streak
      ? `${streak} ${streak === 1 ? 'day' : 'days'} in a row. Keep your standards.`
      : 'Finish your whole routine to start your streak.';
  }

  document.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    if (!el.dataset?.daily) return;
    const d = (state.daily[today()] ||= {});
    d[el.dataset.daily] = el.checked;
    save();
    renderDaily();
    if (el.dataset.daily.startsWith('r') && state.routine.every((_, i) => d['r' + i])) toast('Morning routine done. She would be proud.');
  });

  $('#routine-edit').addEventListener('click', () => {
    editing = !editing;
    $('#routine-edit').textContent = editing ? 'Done' : 'Edit';
    $('#routine-form').classList.toggle('hidden', !editing);
    renderDaily();
    if (editing) $<HTMLInputElement>('#routine-new').focus();
  });
  $('#routine-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $<HTMLInputElement>('#routine-new');
    const v = input.value.trim();
    if (!v) return;
    state.routine.push(v);
    input.value = '';
    save(); renderDaily();
  });
  $('#routine-list').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-remove]');
    if (!b) return;
    state.routine.splice(Number(b.dataset.remove), 1);
    // Re-key today's ticks so they stay on the right items.
    state.daily[today()] = {};
    save(); renderDaily();
  });

  // ------------------------------------------------- weeks + roadmap meta
  function renderProgress() {
    const c = clock();
    // Roadmap
    let total = 0, done = 0;
    data.roadmap.forEach((r) => {
      const wkDone = r.tasks.filter((_, i) => state.checks[`rm-${r.week}-${i}`]).length;
      total += r.tasks.length; done += wkDone;
      const card = $(`[data-rm-week="${r.week}"]`);
      card.classList.toggle('is-now', !c.before && !c.after && r.week === c.week);
      card.classList.toggle('is-done', wkDone === r.tasks.length);
      const from = new Date(start.getTime() + (r.week - 1) * 7 * DAY);
      const to = new Date(Math.min(from.getTime() + 6 * DAY, start.getTime() + (data.program.totalDays - 1) * DAY));
      $(`[data-rm-dates="${r.week}"]`).textContent = `${fmt(from)} – ${fmt(to)}`;
    });
    const pct = Math.round((done / total) * 100);
    $('#roadmap-bar').style.width = pct + '%';
    $('#roadmap-progress').textContent = `${done} of ${total} done · ${pct}%`;

    // Today bar: how far through the 90 days
    const dayPct = Math.round((c.day / data.program.totalDays) * 100);
    $('#today-bar').style.width = dayPct + '%';
    $('#today-progress').textContent = `${dayPct}% of the 90 days · ${pct}% of your roadmap done`;

    // Weeks: status on each summary row
    data.weeks.forEach((w) => {
      const meta = $(`[data-week-meta="${w.n}"]`);
      const d = parseLocal(w.callDate);
      const isNow = !c.before && c.week === w.n;
      meta.classList.toggle('is-now', isNow);
      meta.textContent = state.checks[`wk-${w.n}-done`] ? 'Done' : isNow ? 'This week' : fmt(d);
    });
  }

  function openCurrentWeek() {
    const c = clock();
    const n = c.before ? 1 : Math.min(c.week, data.weeks.length);
    $<HTMLDetailsElement>(`[data-week="${n}"]`).open = true;
  }

  // -------------------------------------------------------------- workbook
  function renderNotes() {
    $$<HTMLTextAreaElement>('textarea[data-note]').forEach((t) => (t.value = state.notes[t.dataset.note!] || ''));
  }
  document.addEventListener('input', (e) => {
    const el = e.target as HTMLTextAreaElement;
    if (el.dataset?.note !== undefined) { state.notes[el.dataset.note] = el.value; save(); }
  });
  $('#wb-download').addEventListener('click', () => {
    let out = `${data.program.name} · My workbook\nDownloaded ${fmt(new Date(), { day: 'numeric', month: 'long', year: 'numeric' })}\n`;
    let section = '';
    $$<HTMLTextAreaElement>('textarea[data-note]').forEach((t) => {
      if (t.dataset.section !== section) { section = t.dataset.section!; out += `\n\n=== ${section} ===\n`; }
      out += `\n${t.dataset.q}\n${(state.notes[t.dataset.note!] || '').trim() || '—'}\n`;
    });
    download('goddess-creator-workbook.txt', out);
  });
  $('#wb-print').addEventListener('click', () => window.print());

  // --------------------------------------------------------------- prompts
  const fill = (tpl: string, extra: Record<string, string> = {}, html = false) => {
    const vals: Record<string, string> = { ...state.brand, ...extra };
    const text = html ? esc(tpl) : tpl;
    return text.replace(/\{\{(\w+)\}\}/g, (_, k) => {
      const v = (vals[k] || '').trim();
      if (!html) return v || `[${k}]`;
      return v ? `<mark>${esc(v)}</mark>` : `<mark class="is-empty">[${k}]</mark>`;
    });
  };

  let filter = 'all';
  const rank = (t?: Tier) => data.tiers[t || 'rising'].rank;
  function renderPrompts() {
    const mine = rank(state.tier);
    $('#prompt-list').innerHTML = data.prompts
      .filter((p) => filter === 'all' || p.category === filter)
      .map((p) => {
        const locked = rank(p.tier) > mine;
        return `<article class="gp-card gp-prompt ${locked ? 'is-locked' : ''}">
          <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span class="gp-num">${esc(p.category)}</span>
            <h3 class="gp-h3">${esc(p.title)}</h3>
          </div>
          <p class="mt-1 text-sm text-ink-mute">${esc(p.use)}</p>
          <pre class="gp-pre mt-4">${locked ? esc(p.prompt) : fill(p.prompt, {}, true)}</pre>
          ${locked
            ? `<p class="mt-4 text-sm text-ink-soft">Included in Goddess Creator and the Divine Inner Circle. <a class="gp-link" href="#deals">Upgrade</a></p>`
            : `<button class="gp-btn gp-btn-dark mt-4" type="button" data-copy-prompt="${p.id}">Copy prompt</button>`}
        </article>`;
      })
      .join('');
  }
  $$<HTMLButtonElement>('[data-filter]').forEach((b) =>
    b.addEventListener('click', () => {
      filter = b.dataset.filter!;
      $$('[data-filter]').forEach((x) => x.classList.toggle('is-on', x === b));
      renderPrompts();
    })
  );
  $('#prompt-list').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-copy-prompt]');
    if (!b) return;
    const p = data.prompts.find((x) => x.id === b.dataset.copyPrompt)!;
    copy(fill(p.prompt));
  });
  function renderBrand() {
    $$<HTMLInputElement>('input[data-brand]').forEach((i) => (i.value = state.brand[i.dataset.brand!] || ''));
  }
  $('#brand-form').addEventListener('input', (e) => {
    const i = e.target as HTMLInputElement;
    state.brand[i.dataset.brand!] = i.value;
    save();
    renderPrompts();
    renderTemplate();
  });
  $('#brand-form').addEventListener('submit', (e) => e.preventDefault());

  // ----------------------------------------------------------- brand deals
  const followUp = (d: Deal): { label: string; due: boolean } | null => {
    if (!d.sent || !['Pitched', 'Followed up'].includes(d.status)) return null;
    const sent = parseLocal(d.sent);
    const age = daysBetween(sent, new Date());
    // Pitched: follow up on day 4. Followed up: last nudge on day 10.
    const target = d.status === 'Pitched' ? data.followUpDays[0] : data.followUpDays[1];
    const left = target - age;
    const date = new Date(sent.getTime() + target * DAY);
    if (left <= 0) return { label: left === 0 ? 'Due today' : `Overdue · ${fmt(date)}`, due: true };
    return { label: `Day ${target} · ${fmt(date)}`, due: false };
  };

  function renderDeals() {
    const rows = $('#deal-rows');
    const deals = [...state.deals].sort((a, b) => (followUp(b)?.due ? 1 : 0) - (followUp(a)?.due ? 1 : 0));
    $('#deal-empty').hidden = deals.length > 0;
    rows.innerHTML = deals
      .map((d) => {
        const f = followUp(d);
        return `<tr data-deal="${d.id}">
          <td><b>${esc(d.brand)}</b>${d.notes ? `<small>${esc(d.notes)}</small>` : ''}</td>
          <td>${esc(d.contact) || '<span class="text-ink-faint">—</span>'}</td>
          <td>${d.sent ? fmt(parseLocal(d.sent)) : '<span class="text-ink-faint">Not yet</span>'}</td>
          <td>${f ? `<span class="gp-due ${f.due ? 'is-due' : ''}">${f.label}</span>` : '<span class="text-ink-faint">—</span>'}</td>
          <td><select data-deal-status aria-label="Status for ${esc(d.brand)}">${data.outreachStatuses
            .map((s) => `<option ${s === d.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
          <td>${d.value ? '$' + d.value.toLocaleString('en-US') : '<span class="text-ink-faint">—</span>'}</td>
          <td class="whitespace-nowrap">
            <button type="button" class="gp-link" data-deal-pitch>Pitch</button>
            <button type="button" class="gp-remove" data-deal-del aria-label="Remove ${esc(d.brand)}">×</button>
          </td>
        </tr>`;
      })
      .join('');

    const pitched = state.deals.filter((d) => d.status !== 'To pitch').length;
    const due = state.deals.filter((d) => followUp(d)?.due).length;
    const paid = state.deals.filter((d) => d.status === 'Paid deal');
    const value = paid.reduce((s, d) => s + (d.value || 0), 0);
    $('#deal-stats').innerHTML = [
      [state.deals.length, 'Brands on your list'],
      [pitched, 'Pitched'],
      [due, 'Follow-ups due'],
      ['$' + value.toLocaleString('en-US'), `Paid · ${paid.length} ${paid.length === 1 ? 'deal' : 'deals'}`],
    ].map(([n, l]) => `<div class="gp-stat"><b>${n}</b><span>${l}</span></div>`).join('');

    $('#tpl-brands').innerHTML = state.deals.map((d) => `<option value="${esc(d.brand)}"></option>`).join('');
  }

  $('#deal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target as HTMLFormElement;
    const v = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).value.trim();
    state.deals.push({
      id: Math.random().toString(36).slice(2, 10),
      brand: v('brand'), contact: v('contact'), sent: v('sent'),
      status: v('sent') ? 'Pitched' : 'To pitch',
      value: Number(v('value')) || 0, notes: v('notes'),
    });
    f.reset();
    save(); renderDeals();
    (f.elements.namedItem('brand') as HTMLInputElement).focus();
  });

  $('#deal-rows').addEventListener('change', (e) => {
    const sel = e.target as HTMLSelectElement;
    if (!sel.matches('[data-deal-status]')) return;
    const d = state.deals.find((x) => x.id === sel.closest<HTMLElement>('tr')!.dataset.deal)!;
    const was = d.status;
    d.status = sel.value;
    if (was === 'To pitch' && d.status === 'Pitched' && !d.sent) d.sent = today();
    if (d.status === 'Followed up' && was === 'Pitched') toast('Last nudge on day 10.');
    if (d.status === 'Paid deal') {
      if (!d.value) {
        const amt = prompt(`What is the ${d.brand} deal worth, in dollars?`);
        if (amt && !isNaN(Number(amt))) d.value = Number(amt);
      }
      toast('A paid deal. Know your worth. Then charge it.');
    }
    save(); renderDeals();
  });

  $('#deal-rows').addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const row = t.closest<HTMLElement>('tr');
    if (!row) return;
    const d = state.deals.find((x) => x.id === row.dataset.deal)!;
    if (t.closest('[data-deal-del]')) {
      if (!confirm(`Remove ${d.brand} from your tracker?`)) return;
      state.deals = state.deals.filter((x) => x !== d);
      save(); renderDeals();
    } else if (t.closest('[data-deal-pitch]')) {
      $<HTMLInputElement>('#tpl-brand').value = d.brand;
      $<HTMLInputElement>('#tpl-contact').value = /@/.test(d.contact) ? '' : d.contact.split(' ')[0];
      const f = followUp(d);
      $<HTMLSelectElement>('#tpl-pick').value = d.status === 'To pitch' ? 'cold-email' : f ? 'follow-up' : $<HTMLSelectElement>('#tpl-pick').value;
      renderTemplate();
      $('#tpl-out').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  $('#deal-export').addEventListener('click', () => {
    const cell = (s: string | number) => `"${String(s).replace(/"/g, '""')}"`;
    const head = ['Brand', 'Contact', 'Date sent', 'Next follow-up', 'Status', 'Deal value', 'Notes'];
    const lines = state.deals.map((d) => [d.brand, d.contact, d.sent, followUp(d)?.label || '', d.status, d.value || '', d.notes].map(cell).join(','));
    download('outreach-tracker.csv', [head.map(cell).join(','), ...lines].join('\n'), 'text/csv');
  });

  function templateText() {
    const t = data.pitchTemplates.find((x) => x.id === $<HTMLSelectElement>('#tpl-pick').value)!;
    const extra = {
      brand: $<HTMLInputElement>('#tpl-brand').value,
      contact: $<HTMLInputElement>('#tpl-contact').value || 'there',
    };
    return { t, extra };
  }
  function renderTemplate() {
    const { t, extra } = templateText();
    $('#tpl-out').innerHTML = (t.subject ? `Subject: ${fill(t.subject, extra, true)}\n\n` : '') + fill(t.body, extra, true);
  }
  ['#tpl-pick', '#tpl-brand', '#tpl-contact'].forEach((s) => $(s).addEventListener('input', renderTemplate));
  $('#tpl-copy').addEventListener('click', () => {
    const { t, extra } = templateText();
    copy((t.subject ? `Subject: ${fill(t.subject, extra)}\n\n` : '') + fill(t.body, extra));
  });

  // ---------------------------------------------------------- backup/reset
  $('#backup-download').addEventListener('click', () =>
    download(`goddess-creator-backup-${today()}.json`, JSON.stringify(state, null, 2), 'application/json')
  );
  $<HTMLInputElement>('#backup-restore').addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (next?.v !== 1) throw new Error('bad file');
      if (!confirm('Replace what is saved on this device with this backup?')) return;
      // Keep the tier unlocked on this device rather than trusting the file.
      state = { ...load(), ...next, tier: state.tier };
      localStorage.setItem(KEY, JSON.stringify(state));
      renderAll();
      toast('Backup restored');
    } catch {
      toast('That file is not a Goddess Creator backup');
    } finally {
      (e.target as HTMLInputElement).value = '';
    }
  });
  $('#sign-out').addEventListener('click', () => {
    if (!confirm('Sign out on this device? Your saved work stays here for next time.')) return;
    delete state.tier;
    localStorage.setItem(KEY, JSON.stringify(state));
    location.hash = '';
    location.reload();
  });

  // ------------------------------------------------------------------ boot
  function renderAll() {
    renderToday();
    renderPrompts();
    renderBrand();
    renderNotes();
    renderDeals();
    renderTemplate();
    syncChecks();
    renderProgress();
    openCurrentWeek();
  }

  // Refresh "today" if the app is left open past midnight.
  let lastDay = today();
  setInterval(() => {
    if (today() !== lastDay && state.tier) { lastDay = today(); renderToday(); syncChecks(); renderProgress(); }
  }, 60_000);

  // Validate a remembered tier against the current codes' tiers.
  if (state.tier && Object.values(data.accessHashes).includes(state.tier)) enter();
  else $<HTMLInputElement>('#gate-code').focus();
}
