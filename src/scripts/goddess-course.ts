// Goddess Creator Program — the course player.
// #course is the list of modules. #course/m1/0 is one screen of module 1.
// Back and Next move one screen at a time and always work: nothing is locked.
// A screen she leaves unanswered stays open, so she can see what is left.
import type { CourseModule, CourseStep } from '../data/goddess-course';
import type { SchoolStep } from '../data/goddess-brand-school';
import type { SelfRead } from '../data/goddess-chart-self';
import { when } from './goddess-week';
import { chartSigns, type School } from './goddess-brand';
import { SIGN_NAMES } from './goddess-profile';

type Slot = 'morning' | 'midday' | 'evening';
export type CourseState = {
  at?: string; // the last screen she was on, "m1/0"
  done: Record<string, boolean>;
  quiz: Record<string, number[]>;
  picks: Record<string, string[]>;
  rate: Record<string, number>;
};
type Session = { n: number; part: number; modules: [number, number]; title: string; about: string; prep: { id: string; q: string }[] };
type Ctx = {
  data: { parts: { n: number; title: string; line: string }[]; modules: CourseModule[]; sessions: Session[] };
  school: SchoolStep[];
  chart: { self: SelfRead[]; signs: Record<string, any>[]; rituals: Record<string, string>; areas: { short: string; title: string; q: string }[]; lifeSigns: string[]; lifePlanets: Record<string, string> };
  get: () => { chartText?: string; course?: CourseState; notes: Record<string, string>; checks: Record<string, boolean>; brand: Record<string, string>; school?: School; tier?: string; myAffirmations?: string[]; profile: { name: string } };
  save: () => void;
  weekDays: string[];
  start: string; // Day 1, 2027-01-07
  noteTitle: (id: string) => string;
  toast: (m: string) => void;
  copy: (t: string) => void;
  hasHabit: (t: string) => boolean;
  toggleHabit: (slot: Slot, t: string) => void;
  affirmed: () => void;
  onBrandChange: () => void;
};

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const lineBreaks = (s: string) => esc(s).replace(/\n/g, '<br>');
const KIND: Record<CourseStep['type'], string> = {
  lesson: 'Lesson', 'brand-lesson': 'Lesson', quiz: 'Quiz', check: 'Quiz', journal: 'Journal', pick: 'Choose', compose: 'Write',
  affirm: 'Affirmation', rate: 'Check in', habits: 'Build', 'brand-answer': 'Your brand', do: 'Do it', chart: 'Your chart',
};
const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

export function initCourse(ctx: Ctx) {
  const { modules, parts, sessions } = ctx.data;
  const root = $('#course-root');
  let mod: CourseModule | null = null;
  let idx = 0;
  let qi = 0; // the question showing in a quiz
  let reps = 0; // times she said the affirmation

  // peek: Allaia reading a client's work, with the same code that shows her own.
  let peek: ReturnType<Ctx['get']> | null = null;
  const get = () => peek || ctx.get();
  const st = (): CourseState => (get().course ||= { done: {}, quiz: {}, picks: {}, rate: {} });
  const note = (id: string) => (get().notes[id] || '').trim();
  const answers = () => (get().school ||= { step: 0, a: {}, checks: {} }).a;
  const schoolStep = (id: string) => ctx.school.find((s) => s.id === id)!;
  const minutes = (m: CourseModule) => m.steps.reduce((n, s) => n + (s.min || 1), 0);

  // --------------------------------------------------------- where she is
  /** Has she done what this screen asks? Lessons only ask to be read. */
  function answered(s: CourseStep): boolean {
    switch (s.type) {
      case 'quiz': return (st().quiz[s.id] || []).filter((x) => x != null).length === s.questions.length;
      case 'check': return st().quiz[s.id]?.[0] != null;
      case 'journal': return s.prompts.some((p) => note(p.id));
      case 'pick': return !!st().picks[s.id]?.length;
      case 'compose': return s.parts.every((p) => note(p.id));
      case 'rate': return s.areas.every((a) => st().rate[a.id]);
      case 'habits': return s.groups.some((g) => g.items.some(ctx.hasHabit));
      case 'brand-answer': return !!(get().brand[schoolStep(s.school).output.field] || '').trim();
      case 'affirm': return !!st().done[s.id] || reps >= 3;
      case 'do': return !s.tasks || s.tasks.every((_, i) => get().checks[`${s.id}-${i}`]);
      case 'chart': return !!chart();
      default: return true;
    }
  }
  /** Her signs, or null before she adds her birth details. */
  function chart() { const c = chartSigns(get().chartText); return c.Sun == null ? null : c; }
  /** Her twelve areas, counted from her rising sign, or her Sun without a birth time. */
  function lifeRead() {
    const c = chart();
    if (!c) return [];
    const first = c.Rising ?? c.Sun;
    return ctx.chart.areas.map((a, i) => {
      const sign = (first + i) % 12;
      return { ...a, n: i + 1, sign, planets: Object.keys(ctx.chart.lifePlanets).filter((p) => c[p] === sign) };
    });
  }
  const PG: Record<string, string> = { Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂', Jupiter: '♃', Saturn: '♄' };
  function lifeWheel() {
    const at = (deg: number, r: number) => { const a = ((deg - 90) * Math.PI) / 180; return `${(210 + r * Math.cos(a)).toFixed(1)} ${(210 + r * Math.sin(a)).toFixed(1)}`; };
    const tint = ['#FBE3E6', '#FCE9D6', '#FDF0CF', '#E6F0E4', '#DDEBF3', '#E9E1F5'];
    return `<svg class="gc-wheel" viewBox="0 0 420 420" aria-hidden="true">${lifeRead().map((a, i) => {
      const d = i * 30, [x, y] = at(d + 15, 152).split(' ');
      return `<g data-c-area="${a.n}"><path d="M${at(d, 74)} L${at(d, 206)} A206 206 0 0 1 ${at(d + 30, 206)} L${at(d + 30, 74)} A74 74 0 0 0 ${at(d, 74)}Z" fill="${tint[i % 6]}" class="${note(`c-ld-${a.n}`) ? 'is-on' : ''}"/>
        <text x="${x}" y="${y}">${esc(a.short)}</text><text x="${x}" y="${Number(y) + 20}" class="gc-wheel-p">${a.planets.map((p) => PG[p] + '\uFE0E').join(' ')}</text></g>`;
    }).join('')}<text x="210" y="205" class="gc-wheel-c">My life</text><text x="210" y="230">2027</text></svg>`;
  }
  type Read = { k: string; t: string; p: string };
  function chartRead(view: 'self' | 'rituals' | 'life' | 'look'): Read[] {
    const c = chart();
    if (!c) return [];
    const self = (i: number) => ctx.chart.self[i];
    const row = (planet: string, k: string, f: (i: number) => string): Read[] => (c[planet] == null ? [] : [{ k, t: `${planet} in ${SIGN_NAMES[c[planet]]}`, p: f(c[planet]) }]);
    if (view === 'self') return [
      ...row('Sun', 'Your strength', (i) => self(i).gift),
      ...row('Sun', 'Where you lose yourself', (i) => self(i).shadow),
      ...row('Moon', 'How you feel', (i) => self(i).heart),
      ...row('Rising', 'How you meet the world', (i) => self(i).door),
      ...row('Mars', 'How you handle goals and conflict', (i) => self(i).drive),
    ];
    if (view === 'rituals') return [
      ...row('Moon', 'What feeds you', (i) => ctx.chart.signs[i].nourish),
      ...row('Moon', 'What I recommend', (i) => `${self(i).ritualWhy}`),
    ];
    return [
      ...row('Rising', 'Your first impression', (i) => ctx.chart.signs[i].aesthetic),
      ...row('Venus', 'Your aesthetic', (i) => self(i).style),
      ...row('Midheaven', 'How to appear in public', (i) => ctx.chart.signs[i].known),
    ];
  }
  const doneIn = (m: CourseModule) => m.steps.filter((s) => st().done[s.id]).length;
  const isDone = (m: CourseModule) => doneIn(m) === m.steps.length;
  const allDone = () => modules.every(isDone);
  const pct = (ms: CourseModule[]) => Math.round((ms.reduce((n, m) => n + doneIn(m), 0) / ms.reduce((n, m) => n + m.steps.length, 0)) * 100);
  const started = () => !!st().at;

  /** The screen the Continue button opens. */
  function resume(): { m: CourseModule; i: number } {
    const [id, n] = (st().at || '').split('/');
    const m = modules.find((x) => x.id === id);
    if (m && !isDone(m)) return { m, i: Math.min(Number(n) || 0, m.steps.length - 1) };
    const next = modules.find((x) => !isDone(x)) || modules[0];
    return { m: next, i: Math.max(0, next.steps.findIndex((s) => !st().done[s.id])) };
  }
  const href = (m: CourseModule, i: number | 'end') => `#course/${m.id}/${i}`;
  const openHref = (m: CourseModule) => href(m, isDone(m) ? 0 : Math.max(0, m.steps.findIndex((s) => !st().done[s.id])));

  function declaration(kind: 'purpose' | 'declaration') {
    const step = modules.flatMap((m) => m.steps).find((s) => s.type === 'compose' && s.kind === kind) as Extract<CourseStep, { type: 'compose' }>;
    if (!step || !step.parts.every((p) => note(p.id))) return '';
    return step.parts.map((p) => (p.before.startsWith(',') ? '' : ' ') + p.before + ' ' + note(p.id).replace(/[.,\s]+$/, '')).join('').trim() + '.';
  }

  /** The 1:1 call that comes after this module, if there is one. */
  const callAfter = (m: CourseModule) => (get().tier === 'inner' ? sessions.find((x) => x.modules[1] === m.n) : undefined);
  const weekOf = (n: number) => {
    const d = (k: number) => { const t = new Date(ctx.start + 'T12:00'); t.setDate(t.getDate() + (n - 1) * 7 + k); return t.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); };
    return `${d(0)} to ${d(6)}`;
  };
  const callRow = (m: CourseModule) => { const x = callAfter(m); return x ? `<li><a class="gc-session" href="#vip/${x.n}"><b>Week ${x.n}: your 1:1 call with Allaia</b><span>${get().checks[`vip-call-${x.n}`] ? 'Done' : weekOf(x.n)}</span></a></li>` : ''; };

  // ------------------------------------------------------------ the map
  function renderMap() {
    const r = resume();
    root.innerHTML = `
      <header class="gp-panel-head">
        <h2 class="gp-h2">Your <span class="italic gp-accent">course</span></h2>
        <p class="gp-lead">Three parts, ${modules.length} modules. Start at the top and go one at a time. You can always go back.</p>
        <div class="gc-total"><div class="gc-bar" aria-hidden="true"><span style="width:${pct(modules)}%"></span></div><span>${pct(modules)}% done</span></div>
      </header>
      ${parts.map((p) => {
        const ms = modules.filter((m) => m.part === p.n);
        return `<section class="gc-part gc-p${p.n}" aria-labelledby="part-${p.n}">
          <div class="gc-part-head"><p class="gc-kicker">Part ${p.n}</p><h3 id="part-${p.n}">${esc(p.title)}</h3><p>${esc(p.line)}</p></div>
          <ol class="gc-mods">${ms.map((m) => {
            const d = doneIn(m), full = isDone(m), now = m === r.m && !allDone();
            return `<li><a href="${openHref(m)}" class="gc-mod${now ? ' is-now' : ''}${full ? ' is-done' : ''}">
              <span class="gc-mod-n">${full ? TICK : m.n}</span>
              <span class="min-w-0"><b>${esc(m.title)}</b><small>${esc(m.promise)}</small>
                <span class="gc-mod-meta">${full ? 'Done' : d ? `${d} of ${m.steps.length} steps` : `${m.steps.length} steps · about ${minutes(m)} min`}</span></span>
              <span class="gc-go">${full ? 'Review' : now ? (started() ? 'Continue' : 'Start') : d ? 'Continue' : 'Open'}</span>
            </a></li>${callRow(m)}`;
          }).join('')}</ol>
        </section>`;
      }).join('')}`;
  }

  // --------------------------------------------------------- one screen
  const noteField = (p: { id: string; q: string; hint?: string }) => `
    <div class="gc-field"><label for="cn-${p.id}">${esc(p.q)}</label>${p.hint ? `<p class="gc-hint">${esc(p.hint)}</p>` : ''}
    <textarea id="cn-${p.id}" class="gp-textarea" rows="5" data-note="${p.id}" placeholder="Write here">${esc(get().notes[p.id] || '')}</textarea></div>`;

  function body(s: CourseStep): string {
    switch (s.type) {
      case 'lesson':
        return `<div class="gc-read">${s.body.map((p) => `<p>${esc(p)}</p>`).join('')}</div>${s.key ? `<p class="gc-key">${esc(s.key)}</p>` : ''}`;

      case 'quiz': {
        const a = st().quiz[s.id] || [];
        if (qi >= s.questions.length) {
          const tally: Record<string, number> = {};
          a.forEach((v, i) => { const to = s.questions[i].options[v].to; tally[to] = (tally[to] || 0) + 1; });
          const top = Object.entries(tally).sort((x, y) => y[1] - x[1])[0][0];
          const r = s.results[top];
          return `<div class="gc-result"><p class="gc-kicker">Your result</p><h3>${esc(r.title)}</h3><p>${esc(r.body)}</p><p class="gc-result-next">${esc(r.next)}</p></div>
            <button type="button" class="gp-link" data-c-again>Take the quiz again</button>`;
        }
        const q = s.questions[qi];
        return `${qi === 0 ? `<p class="gc-intro">${esc(s.intro)}</p>` : ''}
          <p class="gc-count">Question ${qi + 1} of ${s.questions.length}</p>
          <h3 class="gc-q" id="gc-q">${esc(q.q)}</h3>
          <div class="gc-opts" role="group" aria-labelledby="gc-q">${q.options.map((o, i) => `<button type="button" class="${a[qi] === i ? 'is-on' : ''}" data-c-quiz="${i}">${esc(o.label)}</button>`).join('')}</div>
          ${qi ? '<button type="button" class="gp-link" data-c-qback>Previous question</button>' : ''}`;
      }

      case 'check': {
        const v = st().quiz[s.id]?.[0];
        return `<h3 class="gc-q" id="gc-q">${esc(s.q)}</h3>
          <div class="gc-opts" role="group" aria-labelledby="gc-q">${s.options.map((o, i) => `<button type="button" class="${v === i ? (i === s.right ? 'is-right' : 'is-wrong') : v != null && i === s.right ? 'is-right' : ''}" data-c-check="${i}">${esc(o)}</button>`).join('')}</div>
          ${v != null ? `<div class="gc-why" role="status"><b>${v === s.right ? 'Yes. That is her.' : 'Not quite. Look at the highlighted answer.'}</b><p>${esc(s.why)}</p></div>` : ''}`;
      }

      case 'journal':
        return `${s.intro ? `<p class="gc-intro">${esc(s.intro)}</p>` : ''}${s.prompts.map(noteField).join('')}<p class="gc-saved">Saves as you type. You can find it again in My journal.</p>`;

      case 'pick': {
        const p = st().picks[s.id] || [];
        return `<p class="gc-intro">${esc(s.intro)}</p><p class="gc-count" aria-live="polite">${p.length} of ${s.max} chosen</p>
          <div class="gc-chips">${s.options.map((o) => `<button type="button" class="${p.includes(o) ? 'is-on' : ''}" aria-pressed="${p.includes(o)}" data-c-pick="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
      }

      case 'compose':
        return `<p class="gc-intro">${esc(s.intro)}</p>
          ${s.parts.map((p) => `<div class="gc-field"><label for="cn-${p.id}">${esc(p.label)}</label><input id="cn-${p.id}" class="gp-input" maxlength="140" data-note="${p.id}" value="${esc(get().notes[p.id] || '')}" placeholder="${esc(p.placeholder)}" /></div>`).join('')}
          <div class="gc-compose" aria-live="polite"><p class="gc-kicker">${esc(s.lead)}</p><p data-c-composed>${esc(declaration(s.kind)) || 'Your sentence appears here.'}</p></div>`;

      case 'affirm': {
        const n = st().done[s.id] && !reps ? 3 : reps;
        return `<div class="gc-affirm"><p class="gc-affirm-text">${esc(s.text)}</p><p class="gc-hint">${esc(s.note)}</p>
          <div class="gc-reps" aria-hidden="true">${[0, 1, 2].map((i) => `<span class="${i < n ? 'is-on' : ''}"></span>`).join('')}</div>
          ${n < 3 ? `<button type="button" class="gp-btn gp-btn-dark" data-c-said>${['I said it', 'Again', 'One more time'][n]}</button>` : '<p class="gc-count" role="status">Beautiful. That one is yours.</p>'}
          <button type="button" class="gp-link" data-c-keep="${esc(s.text)}">${(get().myAffirmations || []).includes(s.text) ? 'Saved in my affirmations' : 'Save to my affirmations'}</button></div>`;
      }

      case 'rate': {
        const r = st().rate;
        const full = s.areas.every((a) => r[a.id]);
        const low = full ? [...s.areas].sort((a, b) => r[a.id] - r[b.id]).slice(0, 2) : [];
        return `<p class="gc-intro">${esc(s.intro)}</p>
          ${s.areas.map((a) => `<fieldset class="gc-rate"><legend>${esc(a.label)}</legend><p class="gc-hint">${esc(a.hint)}</p>
            <div>${Array.from({ length: 10 }, (_, i) => `<button type="button" class="${r[a.id] >= i + 1 ? 'is-on' : ''}" aria-pressed="${r[a.id] === i + 1}" aria-label="${esc(a.label)}: ${i + 1} of 10" data-c-rate="${a.id}:${i + 1}">${i + 1}</button>`).join('')}</div></fieldset>`).join('')}
          ${full ? `<div class="gc-why" role="status"><b>Start with ${esc(low[0].label.toLowerCase())} and ${esc(low[1].label.toLowerCase())}.</b><p>These two need you most. The rest can wait. You will work on them on the next screen.</p></div>` : ''}`;
      }

      case 'habits':
        return `<p class="gc-intro">${esc(s.intro)}</p>${s.groups.map((g) => `<div class="gc-habits"><h3>${esc(g.title)}</h3><div class="gc-chips">${g.items.map((h) => `<button type="button" class="${ctx.hasHabit(h) ? 'is-on' : ''}" aria-pressed="${ctx.hasHabit(h)}" data-c-habit="${g.slot}" data-h="${esc(h)}">${esc(h)}</button>`).join('')}</div></div>`).join('')}
          <p class="gc-saved">Want to write your own? <a class="gp-link" href="#wellness">Open my routine</a></p>`;

      case 'brand-lesson': {
        const b = schoolStep(s.school);
        return `<div class="gc-read"><p>${esc(b.intro)}</p></div>
          <div class="gc-points">${b.lesson.map((l) => `<section><h3>${esc(l.h)}</h3><p>${esc(l.p)}</p></section>`).join('')}</div>
          ${b.examples ? `<div class="gc-ex"><p class="gc-kicker">${esc(b.exampleLabel || 'Examples')}</p>${b.examples.map((e) => `<p><s>${esc(e.bad)}</s><b>${esc(e.good)}</b></p>`).join('')}</div>` : ''}`;
      }

      case 'brand-answer': {
        const b = schoolStep(s.school);
        const val = (id: string) => answers()[`${b.id}.${id}`] || (b.id === 'her' && id === 'becoming' ? get().notes['w1-her'] || '' : '');
        return `<p class="gc-intro">Answer what you can. Then write the one line at the bottom. That line is what you keep.</p>
          ${b.questions.map((q) => `<div class="gc-field"><label for="cs-${q.id}">${esc(q.q)}</label>${q.hint ? `<p class="gc-hint">${esc(q.hint)}</p>` : ''}${
            q.long ? `<textarea id="cs-${q.id}" class="gp-textarea" rows="3" data-c-sq="${b.id}.${q.id}">${esc(val(q.id))}</textarea>`
              : `<input id="cs-${q.id}" class="gp-input" data-c-sq="${b.id}.${q.id}" value="${esc(val(q.id))}" />`}</div>`).join('')}
          <div class="gc-keep"><label for="cs-out">${esc(b.output.label)}</label><p class="gc-hint">Fill in the blanks: ${lineBreaks(b.output.formula)}</p>
            <textarea id="cs-out" class="gp-textarea" rows="3" data-c-out="${b.output.field}" placeholder="${esc('For example: ' + b.output.placeholder)}">${esc(get().brand[b.output.field] || '')}</textarea></div>
          <p class="gc-saved">Stuck? <a class="gp-link" href="#brand">Build your brand</a> has more help, and can draft it with AI.</p>`;
      }

      case 'chart': {
        const c = chart();
        if (!c) return `<p class="gc-intro">${esc(s.intro)}</p><div class="gc-read"><p>Add your date, time and place of birth once, and your reading appears here. If you do not know the time, ask your mother or check your birth certificate. You can start without it.</p></div>
          <a class="gp-btn gp-btn-dark" href="#profile">Add my birth details</a><p class="gc-saved">When you are done, use the button at the top to come back here.</p>`;
        if (s.view === 'life') {
          const loud = lifeRead().filter((a) => a.planets.length).sort((a, b) => b.planets.length - a.planets.length).slice(0, 3);
          return `<p class="gc-intro">${esc(s.intro)}</p>${lifeWheel()}
            <div class="gc-why"><b>Start with ${loud.map((a) => esc(a.title.toLowerCase())).join(loud.length > 2 ? ', then ' : ' and ')}.</b><p>This is where your chart is the busiest, so this is where a change will be felt the most.</p></div>
            <div class="gc-areas">${lifeRead().map((a) => `<details data-area="${a.n}"><summary><span><b>${esc(a.title)}</b><small>${SIGN_NAMES[a.sign]}${a.planets.length ? ' · ' + a.planets.join(', ') : ''}</small></span><em>${note(`c-ld-${a.n}`) ? 'Written' : 'Open'}</em></summary>
              <p>${esc(ctx.chart.lifeSigns[a.sign])}</p>${a.planets.map((p) => `<p>${esc(ctx.chart.lifePlanets[p])}</p>`).join('')}${noteField({ id: `c-ld-${a.n}`, q: a.q })}</details>`).join('')}</div>
            <p class="gc-saved">Saves as you type. You can find it again in My journal.${c.Rising == null ? ' Without your time of birth, the areas are counted from your Sun sign. <a class="gp-link" href="#profile">Add your time</a> for your exact chart.' : ''}</p>`;
        }
        const pal = s.view === 'look' ? ctx.chart.signs[c.Rising ?? c.Venus].palette as [string, string][] : null;
        return `<p class="gc-intro">${esc(s.intro)}</p>
          <div class="gc-points">${chartRead(s.view).map((r) => `<section><p class="gc-kicker">${esc(r.t)}</p><h3>${esc(r.k)}</h3><p>${esc(r.p)}</p></section>`).join('')}</div>
          ${pal ? `<div class="gc-pal"><p class="gc-kicker">Colours to start with</p><div>${pal.map(([n, hex]) => `<span><i style="background:${hex}"></i>${esc(n)}</span>`).join('')}</div></div>` : ''}
          ${s.view === 'rituals' ? `<div class="gc-chips">${ctx.chart.self[c.Moon].rituals.map((r) => `<button type="button" data-open-ritual="${r}">Open: ${esc(ctx.chart.rituals[r])}</button>`).join('')}</div>` : ''}
          ${s.view !== 'rituals' && c.Rising == null ? '<p class="gc-saved">Without your time of birth, your rising sign and Midheaven are missing. <a class="gp-link" href="#profile">Add it</a> when you know it.</p>' : ''}`;
      }

      case 'do':
        return `<div class="gc-read"><p>${esc(s.body)}</p></div>
          ${s.link ? `<a class="gp-btn gp-btn-dark" href="${s.link.href}">${esc(s.link.label)}</a>` : ''}
          ${s.tasks ? `<ul class="gp-checks gc-tasks">${s.tasks.map((t, i) => `<li><label><input type="checkbox" data-check="${s.id}-${i}"${get().checks[`${s.id}-${i}`] ? ' checked' : ''} /><span>${esc(t)}</span></label></li>`).join('')}</ul>` : ''}`;
    }
  }

  function nextLabel() {
    const s = mod!.steps[idx];
    if (!answered(s) && !st().done[s.id]) return 'Skip for now';
    return idx === mod!.steps.length - 1 ? 'Finish module' : 'Next';
  }
  const syncNext = () => {
    const b = $('[data-c-next]', root);
    if (!b || !mod) return;
    const l = nextLabel();
    b.textContent = l;
    b.classList.toggle('gp-btn-dark', l !== 'Skip for now');
    b.classList.toggle('gp-btn-ghost', l === 'Skip for now');
  };

  function renderStep(focus = false) {
    const m = mod!, s = m.steps[idx];
    root.innerHTML = `<div class="gc-player gc-p${m.part}">
      <div class="gc-topline">
        <a href="#course" class="gc-exit">All modules</a>
        <p>Module ${m.n} · ${esc(parts.find((p) => p.n === m.part)!.title)}</p>
        <p class="gc-stepno">${idx + 1} of ${m.steps.length}</p>
      </div>
      <div class="gc-bar" role="progressbar" aria-label="Module progress" aria-valuemin="0" aria-valuemax="${m.steps.length}" aria-valuenow="${idx + 1}"><span style="width:${((idx + 1) / m.steps.length) * 100}%"></span></div>
      <div class="gc-cols">
        <article class="gc-stage">
          <p class="gc-tag">${KIND[s.type]}${s.min ? ` · ${s.min} min` : ''}</p>
          <h2 class="gc-title" tabindex="-1">${esc(s.title)}</h2>
          <div data-c-body>${body(s)}</div>
        </article>
        <nav class="gc-outline" aria-label="In this module"><p>In this module</p><ol>${m.steps.map((x, i) => `<li><a href="${href(m, i)}" class="${st().done[x.id] ? 'is-done' : ''}"${i === idx ? ' aria-current="step"' : ''}><span class="gc-dot">${st().done[x.id] ? TICK : ''}</span><span>${esc(x.title)}<small>${KIND[x.type]}</small></span></a></li>`).join('')}</ol></nav>
      </div>
      <div class="gc-foot"><button type="button" class="gp-btn gp-btn-ghost" data-c-back>Back</button><button type="button" class="gp-btn" data-c-next></button></div>
    </div>`;
    syncNext();
    if (focus) $('.gc-title', root).focus({ preventScroll: true });
  }
  const repaint = () => { $('[data-c-body]', root).innerHTML = body(mod!.steps[idx]); syncNext(); };

  function renderEnd() {
    const m = mod!;
    const next = modules[modules.indexOf(m) + 1];
    const left = m.steps.map((s, i) => ({ s, i })).filter(({ s }) => !st().done[s.id]);
    const lastOfPart = !next || next.part !== m.part;
    const p = parts.find((x) => x.n === m.part)!;
    const talk = callAfter(m);
    root.innerHTML = `<div class="gc-player gc-p${m.part}"><div class="gc-end">
      <p class="gc-tag">Module ${m.n}</p>
      <h2 class="gc-title" tabindex="-1">${left.length ? 'Almost there' : next ? 'Module complete' : 'You became her'}</h2>
      ${left.length
        ? `<p class="gc-intro">You skipped ${left.length === 1 ? 'one step' : `${left.length} steps`}. Do ${left.length === 1 ? 'it' : 'them'} now, or carry on and come back later.</p>
           <ul class="gc-left">${left.map(({ s, i }) => `<li><a href="${href(m, i)}"><span>${esc(s.title)}</span><small>${KIND[s.type]}</small></a></li>`).join('')}</ul>`
        : `<p class="gc-intro">${esc(m.have)}</p>`}
      ${(lastOfPart || talk) && !left.length ? `<p class="gc-key">${lastOfPart ? `That was part ${p.n}. ${esc(p.title)}.` : ''}${talk ? ` Now it is time for your week ${talk.n} call with Allaia.` : ''}</p>` : ''}
      <div class="gc-end-act">
        ${talk ? `<a class="gp-btn ${left.length ? 'gp-btn-ghost' : 'gp-btn-dark'}" href="#vip/${talk.n}">Prepare my week ${talk.n} call</a>` : ''}
        ${next ? `<a class="gp-btn ${left.length || talk ? 'gp-btn-ghost' : 'gp-btn-dark'}" href="${openHref(next)}">Go to module ${next.n}: ${esc(next.title)}</a>` : '<a class="gp-btn gp-btn-dark" href="#workbook">Read my journal</a>'}
        <a class="gp-link" href="#course">All modules</a>
      </div></div></div>`;
    $('.gc-title', root).focus({ preventScroll: true });
  }

  /** sub is what follows #course: "", "m1/0" or "m1/end". */
  function open(sub: string) {
    const [id, n] = sub.split('/');
    mod = modules.find((m) => m.id === id) || null;
    document.body.classList.toggle('is-studying', !!mod);
    if (!mod) return renderMap();
    if (n === 'end') return renderEnd();
    idx = Math.max(0, Math.min(Number(n) || 0, mod.steps.length - 1));
    reps = 0;
    const s = mod.steps[idx];
    qi = s.type === 'quiz' && answered(s) ? s.questions.length : 0;
    st().at = `${mod.id}/${idx}`;
    ctx.save();
    renderStep(true);
  }

  // -------------------------------------------------------------- events
  root.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!t || !mod) return;
    const s = mod.steps[idx];
    const d = t.dataset;
    if (d.cNext !== undefined) {
      if (answered(s)) st().done[s.id] = true;
      ctx.save();
      location.hash = href(mod, idx === mod.steps.length - 1 ? 'end' : idx + 1);
    } else if (d.cBack !== undefined) {
      location.hash = idx ? href(mod, idx - 1) : '#course';
    } else if (d.cQuiz !== undefined && s.type === 'quiz') {
      (st().quiz[s.id] ||= [])[qi] = Number(d.cQuiz);
      qi++;
      ctx.save(); repaint();
      const h = $('.gc-q, .gc-result h3', root);
      h.tabIndex = -1; h.focus({ preventScroll: true });
    } else if (d.cQback !== undefined) { qi--; repaint();
    } else if (d.cAgain !== undefined) { delete st().quiz[s.id]; delete st().done[s.id]; qi = 0; ctx.save(); repaint();
    } else if (d.cCheck !== undefined) { st().quiz[s.id] = [Number(d.cCheck)]; ctx.save(); repaint();
    } else if (d.cPick !== undefined && s.type === 'pick') {
      const p = (st().picks[s.id] ||= []);
      const i = p.indexOf(d.cPick);
      if (i >= 0) p.splice(i, 1);
      else if (s.max === 1) p.splice(0, 1, d.cPick);
      else if (p.length >= s.max) return ctx.toast(`You have ${s.max}. Take one away to add another.`);
      else p.push(d.cPick);
      ctx.save(); repaint();
      $(`[data-c-pick="${CSS.escape(d.cPick)}"]`, root)?.focus({ preventScroll: true });
    } else if (d.cRate) {
      const [a, v] = d.cRate.split(':');
      st().rate[a] = Number(v);
      ctx.save(); repaint();
      $(`[data-c-rate="${d.cRate}"]`, root)?.focus({ preventScroll: true });
    } else if (d.cHabit) {
      ctx.toggleHabit(d.cHabit as Slot, d.h!);
      const on = ctx.hasHabit(d.h!);
      t.classList.toggle('is-on', on); t.setAttribute('aria-pressed', String(on)); syncNext();
    } else if (d.cSaid !== undefined) {
      reps++;
      if (reps >= 3) { st().done[s.id] = true; ctx.save(); ctx.affirmed(); }
      repaint();
      $('[data-c-said]', root)?.focus({ preventScroll: true });
    } else if (d.cKeep) {
      const mine = (get().myAffirmations ||= []);
      if (!mine.includes(d.cKeep)) { mine.unshift(d.cKeep); ctx.save(); ctx.affirmed(); ctx.toast('Saved to your affirmations'); }
      t.textContent = 'Saved in my affirmations';
    }
  });
  root.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.dataset.cSq) { answers()[el.dataset.cSq] = el.value; ctx.save(); }
    if (el.dataset.cOut) { get().brand[el.dataset.cOut] = el.value; ctx.save(); ctx.onBrandChange(); }
    if (el.dataset.note) get().notes[el.dataset.note] = el.value;
    const s = mod?.steps[idx];
    if (s?.type === 'compose') $('[data-c-composed]', root).textContent = declaration(s.kind) || 'Your sentence appears here.';
    syncNext();
  });
  root.addEventListener('change', () => setTimeout(syncNext));

  // ---------------------------------------------------------------- home
  function renderHome() {
    const r = resume();
    const s = r.m.steps[r.i];
    const done = allDone();
    const dec = declaration('declaration');
    $('#dash-dec').textContent = dec || (started() ? 'One screen at a time. You are already on your way.' : '2027 starts with who you are. Everything else is built on that.');
    $('#dash-dec').classList.toggle('is-hers', !!dec);
    $('#home-continue').className = `gc-continue gc-p${r.m.part}`;
    $('#home-continue').innerHTML = done
      ? `<div><p class="gc-kicker">Course complete</p><h3>You became her.</h3><p>Every module is still here. Come back whenever you need a reminder.</p></div><a class="gp-btn gp-btn-dark" href="#course">Look back</a>`
      : `<div><p class="gc-kicker">${started() ? 'Your next step' : 'Start here'} · ${esc(parts.find((p) => p.n === r.m.part)!.title)}, module ${r.m.n}</p><h3>${esc(r.m.title)}</h3>
          <p>${started() ? `Step ${r.i + 1} of ${r.m.steps.length}: ${esc(s.title)}` : esc(r.m.promise)}</p>
          <div class="gc-bar" aria-hidden="true"><span style="width:${(doneIn(r.m) / r.m.steps.length) * 100}%"></span></div></div>
        <a class="gp-btn gp-btn-dark" href="${href(r.m, r.i)}">${started() ? 'Continue' : 'Start the course'}</a>`;
    $('#home-parts').innerHTML = parts.map((p) => {
      const ms = modules.filter((m) => m.part === p.n);
      const n = ms.filter(isDone).length;
      return `<li><a href="${openHref(ms.find((m) => !isDone(m)) || ms[0])}" class="gc-partcard gc-p${p.n}"><span class="gc-kicker">Part ${p.n}</span><b>${esc(p.title)}</b><small>${n} of ${ms.length} modules done</small><span class="gc-bar" aria-hidden="true"><span style="width:${pct(ms)}%"></span></span></a></li>`;
    }).join('');
    const next = sessions.find((x) => !get().checks[`vip-call-${x.n}`]);
    $('#home-session').innerHTML = next
      ? `<h3 class="gp-h3">Your next 1:1 with Allaia</h3><p class="gc-home-p"><span class="gc-kicker block">Week ${next.n} of ${sessions.length} · ${weekOf(next.n)}</span><b>${esc(next.title)}.</b> ${esc(next.about)}</p><a class="gp-btn gp-btn-ghost" href="#vip/${next.n}">Prepare for it</a>`
      : `<h3 class="gp-h3">Your 1:1 with Allaia</h3><p class="gc-home-p">All six calls are done. Your notes are still here.</p><a class="gp-btn gp-btn-ghost" href="#vip">Open my notes</a>`;
  }

  // ------------------------------------------------------ for her session
  /** Everything she decided before one call, for Allaia to read first. */
  const summary = (n: number) => { const x = sessions.find((y) => y.n === n)!; return answersIn(modules.filter((m) => x.modules.includes(m.n)), [x]); };
  function answersIn(mods: CourseModule[], calls: Session[]) {
    const out: { q: string; a: string }[] = [];
    const add = (q: string, a?: string) => { if (a?.trim()) out.push({ q, a: a.trim() }); };
    for (const m of mods) for (const s of m.steps) {
      if (s.type === 'journal') s.prompts.forEach((p) => add(p.q, note(p.id)));
      if (s.type === 'chart' && s.view === 'self' && chart()) {
        add('Her chart', get().chartText);
        chartRead('self').forEach((r) => add(`${r.k} (${r.t})`, r.p));
      }
      if (s.type === 'chart' && s.view === 'life') ctx.chart.areas.forEach((a, i) => add(`Life design: ${a.title}`, note(`c-ld-${i + 1}`)));
      if (s.type === 'pick') add(s.title, (st().picks[s.id] || []).join(', '));
      if (s.type === 'compose') add(s.lead, declaration(s.kind));
      if (s.type === 'rate') add(s.title, s.areas.filter((a) => st().rate[a.id]).map((a) => `${a.label}: ${st().rate[a.id]}`).join('\n'));
      if (s.type === 'brand-answer') { const b = schoolStep(s.school); add(b.output.label, get().brand[b.output.field]); }
      if (s.type === 'quiz' && answered(s)) {
        const tally: Record<string, number> = {};
        st().quiz[s.id].forEach((v, i) => { const to = s.questions[i].options[v].to; tally[to] = (tally[to] || 0) + 1; });
        add(s.title, s.results[Object.entries(tally).sort((x, y) => y[1] - x[1])[0][0]].title);
      }
    }
    calls.forEach((x) => { x.prep.forEach((p) => add(p.q, note(p.id))); });
    return out;
  }
  /** Everything in one client's saved work, for Allaia's page. */
  function record(work: any): { title: string; items: { q: string; a: string }[] }[] {
    peek = { notes: {}, checks: {}, brand: {}, profile: { name: '' }, ...work, course: { done: {}, quiz: {}, picks: {}, rate: {}, ...work?.course } };
    try {
      const w = peek as any;
      const used = new Set([...modules.flatMap((m) => m.steps.flatMap((s) => (s.type === 'journal' ? s.prompts.map((p) => p.id) : s.type === 'compose' ? s.parts.map((p) => p.id) : []))), ...sessions.flatMap((x) => [...x.prep.map((p) => p.id), `c-s${x.n}-after`]), ...ctx.chart.areas.map((_, i) => `c-ld-${i + 1}`)]);
      const list = (o: any) => Object.entries(o || {}).filter(([, v]) => typeof v === 'string' && v.trim()).map(([q, a]) => ({ q, a: a as string }));
      const b = w.birth;
      // Lists and forms from the tools, written out as "name: value" lines.
      const flat = (v: any): string => (v == null || v === '' ? '' : Array.isArray(v) ? v.map(flat).filter(Boolean).join('\n') : typeof v === 'object' ? Object.entries(v).filter(([k]) => k !== 'id').map(([k, x]) => { const t = flat(x); return t && `${k}: ${t}`; }).filter(Boolean).join(', ') : String(v));
      const rest = (title: string, ...from: [string, any][]) => ({ title, items: from.map(([q, v]) => ({ q, a: flat(v) })).filter((i) => i.a) });
      const days = Object.entries(w.checkin || {}).sort(([x], [y]) => (x < y ? 1 : -1)).slice(0, 14) as [string, Record<string, unknown>][];
      return [
        rest('About her', ['Who she is becoming', w.profile?.becoming], ['Instagram', w.profile?.handle]),
        { title: 'Birth details and chart', items: [
          ...(b ? [{ q: 'Born', a: `${b.date}${b.time ? ', ' + b.time : ', time not known'}, ${b.place}` }] : []),
          ...(w.chartText ? [{ q: 'Her chart', a: w.chartText }] : []),
          ...lifeRead().map((a) => ({ q: a.title, a: `${SIGN_NAMES[a.sign]}${a.planets.length ? ' with ' + a.planets.join(', ') : ''}. ${ctx.chart.lifeSigns[a.sign]}` })),
        ] },
        ...parts.map((p) => ({ title: `Part ${p.n}: ${p.title}`, items: answersIn(modules.filter((m) => m.part === p.n), sessions.filter((x) => x.part === p.n)) })),
        { title: 'What she took from our calls', items: sessions.filter((x) => note(`c-s${x.n}-after`)).map((x) => ({ q: `Week ${x.n}: ${x.title}`, a: note(`c-s${x.n}-after`) })) },
        { title: 'Her brand work', items: [...list(w.brand), ...list(w.school?.a)].map((i) => ({ ...i, q: i.q.replace(/[._-]/g, ' ') })) },
        { title: 'Her goals for 2027', items: (w.goals || []).map((g: any) => ({ q: g.text, a: [g.done ? `Done ${g.done}` : 'Not done yet', g.by && `By month ${g.by} of 2027`, ...(g.steps || (g.step ? [{ t: g.step }] : [])).map((x: any) => `${x.done ? 'Done' : 'To do'}: ${x.t}`)].filter(Boolean).join('\n') })) },
        rest('Words on her vision board', ['Her words', w.board?.words]),
        { title: 'Her week', items: (w.week || []).map((i: any) => ({ q: i.title, a: when(i, ctx.weekDays) })) },
        { title: 'Her daily routine', items: Object.entries(w.routines || {}).filter(([, v]) => (v as string[]).length).map(([q, v]) => ({ q, a: (v as string[]).join('\n') })) },
        { title: 'Her last check-ins', items: days.map(([q, v]) => ({ q, a: Object.entries(v || {}).filter(([, x]) => x !== '' && x != null).map(([k, x]) => `${k}: ${x}`).join(', ') })).filter((i) => i.a) },
        { title: 'Her own affirmations', items: (w.myAffirmations || []).length ? [{ q: 'Saved', a: w.myAffirmations.join('\n') }] : [] },
        rest('Her results, wishes and brand deals', ['Results', w.results], ['Wishes', w.wishes], ['What she received', w.spoils], ['Brand deals', w.deals], ['Media kit', w.kit], ['Rituals done', w.ritualLog]),
        { title: 'Other journal pages', items: list(w.notes).filter((i) => !used.has(i.q)).map((i) => ({ q: ctx.noteTitle(i.q), a: i.a })) },
      ].filter((x) => x.items.length);
    } finally { peek = null; }
  }
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-session-copy]');
    if (!b) return;
    const n = Number(b.dataset.sessionCopy);
    const items = summary(n);
    if (!items.length) return ctx.toast('Nothing written yet. Do the modules first.');
    ctx.copy([`${get().profile.name || 'Me'} · Week ${n}: ${sessions.find((x) => x.n === n)!.title}`, ...items.map((i) => `${i.q}\n${i.a}`)].join('\n\n'));
  });

  // ------------------------------------------------- her charts on the home screen
  let area = 0;
  function renderCharts() {
    const c = chart();
    $('#home-nochart').hidden = !!c;
    $('#home-natal').hidden = $('#life-design').hidden = !c;
    if (!c || $('#life-design').contains(document.activeElement)) return;
    $('#home-reads').innerHTML = chartRead('self').map((r) => `<details><summary><span><b>${esc(r.k)}</b><small>${esc(r.t)}</small></span><em>Read</em></summary><p>${esc(r.p)}</p></details>`).join('')
      + (c.Rising == null ? '<p class="gc-saved">Without your time of birth, your rising sign is missing. <a class="gp-link" href="#profile">Add it</a> when you know it.</p>' : '');
    renderLife();
  }
  function renderLife() {
    const all = lifeRead();
    // First visit: open the area with the most planets in it.
    area ||= [...all].sort((a, b) => b.planets.length - a.planets.length)[0].n;
    const a = all[area - 1];
    const written = all.filter((x) => note(`c-ld-${x.n}`)).length;
    $('#life-count').textContent = written ? `${written} of 12 written` : '';
    $('#home-life').innerHTML = lifeWheel();
    $(`#home-life [data-c-area="${area}"] path`).classList.add('is-sel');
    $('#life-area').innerHTML = `<div class="gn-pick"><button type="button" class="gp-icon-btn" data-life-go="-1" aria-label="Area before">‹</button><select class="gp-input" aria-label="Choose a part of your life" data-life-pick>${all.map((x) => `<option value="${x.n}"${x.n === area ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select><button type="button" class="gp-icon-btn" data-life-go="1" aria-label="Next area">›</button></div>
      <h4>${esc(a.title)}</h4><p class="gc-kicker">${SIGN_NAMES[a.sign]}${a.planets.length ? ' · ' + a.planets.join(', ') : ''}</p>
      <p>${esc(ctx.chart.lifeSigns[a.sign])}</p>${a.planets.map((p) => `<p>${esc(ctx.chart.lifePlanets[p])}</p>`).join('')}
      <div class="gc-field"><label for="life-note">${esc(a.q)}</label><textarea id="life-note" class="gp-textarea" rows="4" data-note="c-ld-${a.n}" placeholder="Write here">${esc(get().notes[`c-ld-${a.n}`] || '')}</textarea></div>`;
  }
  const life = $('#life-design');
  life.addEventListener('click', (e) => {
    const t = e.target as Element;
    const go = t.closest<HTMLElement>('[data-life-go]')?.dataset.lifeGo, n = t.closest<SVGElement>('[data-c-area]')?.dataset.cArea;
    if (!go && !n) return;
    area = n ? Number(n) : ((area - 1 + Number(go) + 12) % 12) + 1;
    renderLife();
    if (go) $(`[data-life-go="${go}"]`).focus({ preventScroll: true });
    else if (innerWidth < 1100) $('#life-area').scrollIntoView({ block: 'center' });
  });
  life.addEventListener('change', (e) => {
    const s = e.target as HTMLSelectElement;
    if (s.dataset.lifePick === undefined) return;
    area = Number(s.value); renderLife(); $('[data-life-pick]').focus({ preventScroll: true });
  });

  root.addEventListener('click', (e) => {
    const n = (e.target as Element).closest<SVGElement>('[data-c-area]')?.dataset.cArea;
    const d = n && $<HTMLDetailsElement>(`[data-area="${n}"]`, root);
    if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); $('summary', d).focus({ preventScroll: true }); }
  });

  return { open, renderHome: () => { renderHome(); renderCharts(); }, renderCharts, summary, record, progress: () => ({ pct: pct(modules), module: allDone() ? 'Finished' : `Module ${resume().m.n}: ${resume().m.title}` }), close: () => { mod = null; document.body.classList.remove('is-studying'); }, continueHref: () => { const r = resume(); return href(r.m, r.i); } };
}
