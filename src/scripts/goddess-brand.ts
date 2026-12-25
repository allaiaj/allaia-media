// Goddess Creator Program — Build your brand.
// Nine steps, each a short lesson, her answers, what her chart says, and one
// line she keeps. The lines live in state.brand, so they fill "My brand", every
// AI prompt and the creator bank. The last page is her brand bible.
import type { SchoolStep } from '../data/goddess-brand-school';
import type { AssessData, Quiz } from './goddess-assess';
import { initAssessment } from './goddess-assess-ui';

type SignRead = Record<string, any> & { palette: [string, string][] };
export type School = { step: number; a: Record<string, string>; checks: Record<string, number[]>; seen?: number[]; quiz?: Quiz };

type Ctx = {
  steps: SchoolStep[];
  bible: { title: string; accent: string; intro: string; ai: string };
  signReads: SignRead[];
  assess: AssessData & { hobbyGroups: string[]; intro: { title: string; accent: string; lead: string; privacy: string } };
  get: () => {
    brand: Record<string, string>;
    school?: School;
    chartText?: string;
    profile: { name: string; handle: string; becoming?: string };
  };
  save: () => void;
  copy: (t: string) => void;
  toast: (m: string) => void;
  fill: (tpl: string, extra?: Record<string, string>) => string;
  download: (name: string, text: string) => void;
  onBrandChange: () => void;
};

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll(sel)] as T[];
const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const SHORT: Record<string, string> = { her: 'Story', niche: 'Niche', audience: 'Audience', position: 'Positioning', voice: 'Voice', pillars: 'Pillars', aesthetic: 'Aesthetic', bio: 'Bio', offer: 'Offer' };
const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

/** "Sun in Leo (10th house), Mercury in Virgo, ..." → { Sun: 4, Mercury: 5, ... } */
export function chartSigns(text?: string) {
  const out: Record<string, number> = {};
  for (const m of (text || '').matchAll(/([A-Z][a-z]+) in ([A-Z][a-z]+)/g)) {
    const i = SIGNS.indexOf(m[2]);
    if (i >= 0) out[m[1]] = i;
  }
  return out;
}

export function initBrandSchool(ctx: Ctx) {
  const BIBLE = ctx.steps.length; // the page after the last step
  const root = $('#school');
  const school = (): School => {
    const s = ctx.get();
    if (!s.school) s.school = { step: ASSESS, a: {}, checks: {} };
    s.school.checks ||= {};
    return s.school;
  };
  const ASSESS = -1; // the assessment comes before step 1
  const assessUI = initAssessment({
    data: ctx.assess,
    quiz: () => school().quiz,
    setQuiz: (q) => { school().quiz = q; },
    signs: () => chartSigns(ctx.get().chartText),
    brand: () => ctx.get().brand,
    writtenText: () => [...Object.values(school().a), ctx.get().profile.becoming || '', ...Object.values(ctx.get().brand)].join(' \n '),
    save: ctx.save,
    copy: ctx.copy,
    toast: ctx.toast,
    onBrandChange: () => { renderProgress(); ctx.onBrandChange(); },
  });
  const brand = () => ctx.get().brand;
  const done = (st: SchoolStep) => !!(brand()[st.output.field] || '').trim();
  const doneCount = () => ctx.steps.filter(done).length;
  const key = (st: SchoolStep, q: string) => `${st.id}.${q}`;

  function answersText(st: SchoolStep) {
    const a = school().a;
    const lines = st.questions
      .map((q) => [q.q, (a[key(st, q.id)] ?? (st.id === 'her' && q.id === 'becoming' ? ctx.get().profile.becoming : '') ?? '').trim()] as const)
      .filter(([, v]) => v)
      .map(([q, v]) => `${q}: ${v}`);
    return lines.length ? lines.join('\n') : '[answer the questions in this step first]';
  }

  function compose(st: SchoolStep) {
    const a = school().a;
    const v = (id: string) => (a[key(st, id)] || '').trim();
    if (st.output.compose === 'pillars') return ['life', 'teach', 'face', 'sell'].map(v).filter(Boolean).join(', ');
    if (st.output.compose === 'bio') return ['line1', 'line2', 'line3'].map(v).filter(Boolean).join('\n');
    return '';
  }

  // ------------------------------------------------------------- progress
  function renderProgress() {
    const n = doneCount();
    const cur = school().step;
    $('#school-count').textContent = `${n} of ${ctx.steps.length} decided`;
    $<HTMLElement>('#school-bar').style.width = `${(n / ctx.steps.length) * 100}%`;
    $('#school-nav').innerHTML =
      `<button type="button" class="gp-school-pill gp-school-pill-bible${cur === ASSESS ? ' is-on' : ''}${assessUI.isDone() ? ' is-done' : ''}" data-school-go="${ASSESS}"${cur === ASSESS ? ' aria-current="step"' : ''}><span class="gp-school-num" aria-hidden="true">${assessUI.isDone() ? '✓' : '✧'}</span><span class="gp-school-name">Assessment</span></button>` +
      ctx.steps
        .map(
          (st, i) => `<button type="button" class="gp-school-pill${i === cur ? ' is-on' : ''}${done(st) ? ' is-done' : ''}" data-school-go="${i}" aria-label="Step ${st.n}: ${esc(st.title)} ${esc(st.accent)}${done(st) ? ' (decided)' : ''}"${i === cur ? ' aria-current="step"' : ''}>
            <span class="gp-school-num" aria-hidden="true">${done(st) ? '✓' : st.n}</span><span class="gp-school-name">${SHORT[st.id] || esc(st.output.label)}</span></button>`,
        )
        .join('') +
      `<button type="button" class="gp-school-pill gp-school-pill-bible${cur === BIBLE ? ' is-on' : ''}" data-school-go="${BIBLE}"${cur === BIBLE ? ' aria-current="step"' : ''}><span class="gp-school-num" aria-hidden="true">✦</span><span class="gp-school-name">Brand bible</span></button>`;
    renderHome();
  }

  function renderHome() {
    const el = document.getElementById('home-brand');
    if (!el) return;
    const n = doneCount();
    const next = ctx.steps.find((st) => !done(st));
    el.innerHTML = `
      <div class="flex flex-wrap items-baseline gap-3">
        <h3 class="gp-h3">Build your brand</h3>
        <a href="#brand" class="gp-link ml-auto">${n ? 'Continue' : 'Start'}</a>
      </div>
      <p class="mt-1 text-sm text-ink-mute">${
        !n && !assessUI.isDone()
          ? 'Start with your 3-minute brand assessment: your niche and your content, suggested from what you love.'
          : next ? `${n} of ${ctx.steps.length} decided · next: ${esc(next.title)} ${esc(next.accent)}` : 'All nine decided. Your brand bible is ready.'
      }</p>
      <div class="gp-school-track mt-3" aria-hidden="true"><span style="width:${(n / ctx.steps.length) * 100}%"></span></div>`;
  }

  // ------------------------------------------------------------- one step
  function chartCards(st: SchoolStep) {
    if (!st.chart) return '';
    const signs = chartSigns(ctx.get().chartText);
    const has = Object.keys(signs).length > 0;
    if (!has) {
      return `<div class="gp-school-chart gp-school-chart-empty">
        <p class="gp-label">Your chart</p>
        <p class="mt-2">Add your birth details in <a href="#profile" class="underline underline-offset-4">My profile &amp; chart</a> and this step will show you what your ${esc(st.chart.map((c) => c.planet).join(' and '))} ${st.chart.length > 1 ? 'say' : 'says'} about it.</p>
      </div>`;
    }
    return st.chart
      .map((c) => {
        const i = signs[c.planet];
        if (i == null)
          return `<div class="gp-school-chart gp-school-chart-empty"><p class="gp-label">${esc(c.label)}</p><p class="mt-2">Your ${esc(c.planet)} needs a birth time. Add it in <a href="#profile" class="underline underline-offset-4">My profile &amp; chart</a> if you can find it.</p></div>`;
        const r = ctx.signReads[i];
        const pal =
          st.id === 'aesthetic' && r.palette
            ? `<div class="mt-3 flex flex-wrap gap-2">${r.palette
                .map(([n, h]) => `<button type="button" class="gp-school-swatch" data-school-hex="${esc(h)}" title="Copy ${esc(h)}"><span style="background:${esc(h)}"></span>${esc(n)}</button>`)
                .join('')}</div>`
            : '';
        return `<div class="gp-school-chart">
          <p class="gp-label">${esc(c.label)}</p>
          <p class="mt-1 font-display text-[1.35rem] leading-tight">Your ${esc(c.planet)} is in ${SIGNS[i]}</p>
          <p class="mt-2">${esc(r[c.field] || '')}</p>${pal}
        </div>`;
      })
      .join('');
  }

  function renderStep(i: number) {
    const st = ctx.steps[i];
    const a = school().a;
    const checks = school().checks[st.id] || [];
    const prof = ctx.get().profile;
    const val = (q: string) => {
      const v = a[key(st, q)];
      if (v != null) return v;
      if (st.id === 'her' && q === 'becoming') return prof.becoming || '';
      return '';
    };
    const field = (q: SchoolStep['questions'][number]) => {
      const id = `sq-${st.id}-${q.id}`;
      let ph = '';
      if (st.id === 'aesthetic' && q.id === 'colours') {
        const s = chartSigns(ctx.get().chartText);
        if (s.Rising != null) ph = ctx.signReads[s.Rising].palette.map((p: [string, string]) => p[0]).join(', ');
      }
      const input = q.long
        ? `<textarea id="${id}" class="gp-textarea mt-1" rows="3" data-sq="${esc(key(st, q.id))}"${ph ? ` placeholder="${esc(ph)}"` : ''}>${esc(val(q.id))}</textarea>`
        : `<input id="${id}" class="gp-input mt-1" data-sq="${esc(key(st, q.id))}" value="${esc(val(q.id))}"${ph ? ` placeholder="${esc(ph)}"` : ''} />`;
      return `<div><label for="${id}" class="gp-school-q">${esc(q.q)}</label>${q.hint ? `<p class="gp-school-hint">${esc(q.hint)}</p>` : ''}${input}</div>`;
    };
    const out = brand()[st.output.field] || '';
    const outInput = st.output.long
      ? `<textarea id="school-out" class="gp-textarea mt-2" rows="3" data-school-out="${st.output.field}" placeholder="${esc(st.output.placeholder)}">${esc(out)}</textarea>`
      : `<textarea id="school-out" class="gp-textarea mt-2" rows="2" data-school-out="${st.output.field}" placeholder="${esc(st.output.placeholder)}">${esc(out)}</textarea>`;

    root.innerHTML = `
      <div class="gp-school-grid">
        <div class="min-w-0">
          <p class="gp-eyebrow">Step ${st.n} of ${ctx.steps.length} · about ${st.minutes} minutes</p>
          <h2 class="gp-h2 mt-2" id="school-title" tabindex="-1">${esc(st.title)} <span class="italic gp-accent">${esc(st.accent)}</span></h2>
          <p class="gp-lead">${esc(st.intro)}</p>
          ${assessUI.cardFor(st.id)}
          <div class="mt-6 grid gap-5">
            ${st.lesson.map((l, k) => `<section class="gp-school-lesson"><span class="gp-school-lnum" aria-hidden="true">${String(k + 1).padStart(2, '0')}</span><div><h3 class="gp-h3">${esc(l.h)}</h3><p class="mt-1">${esc(l.p)}</p></div></section>`).join('')}
          </div>
          ${
            st.examples
              ? `<div class="gp-card mt-6"><p class="gp-label">${esc(st.exampleLabel || 'Examples')}</p><ul class="mt-3 grid gap-3">${st.examples
                  .map((e) => `<li class="gp-school-ex"><span class="gp-school-bad">${esc(e.bad)}</span><span class="gp-school-arrow" aria-hidden="true">→</span><span class="gp-school-good">${esc(e.good)}</span></li>`)
                  .join('')}</ul></div>`
              : ''
          }
          ${st.chart ? `<div class="mt-6 grid gap-4">${chartCards(st)}</div>` : ''}
        </div>
        <form class="gp-card gp-school-work" id="school-form" autocomplete="off">
          <h3 class="gp-h3">Your answers</h3>
          <p class="mt-1 text-sm text-ink-mute">Saved as you type. Messy is fine. Only you and Allaia can see these.</p>
          <div class="mt-4 grid gap-4">${st.questions.map(field).join('')}</div>
          ${
            st.checks
              ? `<fieldset class="mt-6"><legend class="gp-label">Test it</legend><ul class="gp-checks mt-2">${st.checks
                  .map((c, k) => `<li><label><input type="checkbox" data-school-check="${k}"${checks.includes(k) ? ' checked' : ''} /><span>${esc(c)}</span></label></li>`)
                  .join('')}</ul></fieldset>`
              : ''
          }
          <div class="gp-school-out mt-6">
            <label for="school-out" class="gp-label">${esc(st.output.label)} · what you keep</label>
            <p class="gp-school-formula">${esc(st.output.formula).replace(/\n/g, '<br>')}</p>
            ${outInput}
            <div class="mt-3 flex flex-wrap gap-2">
              ${st.output.compose ? `<button type="button" class="gp-btn gp-btn-ghost" data-school-compose>Use my answers</button>` : ''}
              <button type="button" class="gp-btn gp-btn-ghost" data-school-ai>Draft it with AI</button>
            </div>
            <p class="mt-2 text-xs text-ink-mute">Draft it with AI copies a prompt with your answers in it. Paste it into Claude or ChatGPT, then bring back the line you love.</p>
          </div>
          <div class="mt-6 border-t border-ink/10 pt-5">
            <p class="gp-label">This week</p>
            <p class="mt-1">${esc(st.homework)}</p>
          </div>
          <div class="mt-6 flex flex-wrap gap-3">
            ${i > 0 ? `<button type="button" class="gp-btn gp-btn-ghost" data-school-go="${i - 1}">Back</button>` : ''}
            <button type="button" class="gp-btn gp-btn-dark" data-school-go="${i + 1}">${i + 1 === ctx.steps.length ? 'See my brand bible' : 'Next step'}</button>
          </div>
        </form>
      </div>`;
  }

  // ---------------------------------------------------------- brand bible
  function bibleRows() {
    const b = brand();
    const p = ctx.get().profile;
    const signs = chartSigns(ctx.get().chartText);
    const big3 = ['Sun', 'Moon', 'Rising'].filter((k) => signs[k] != null).map((k) => `${k} in ${SIGNS[signs[k]]}`).join(' · ');
    const rows: { label: string; value: string; step?: number }[] = [
      { label: 'Name', value: [b.name || p.name, b.handle || p.handle].filter(Boolean).join(' · ') },
      { label: 'Who I am becoming', value: p.becoming || school().a['her.becoming'] || '' },
      ...ctx.steps.map((st, k) => ({ label: st.output.label, value: b[st.output.field] || '', step: k })),
      { label: 'My chart', value: big3 },
    ];
    return rows;
  }
  function bibleText() {
    return bibleRows()
      .filter((r) => r.value.trim())
      .map((r) => `${r.label.toUpperCase()}\n${r.value.trim()}`)
      .join('\n\n');
  }
  function renderBible() {
    const rows = bibleRows();
    const n = doneCount();
    const signs = chartSigns(ctx.get().chartText);
    const pal = signs.Rising != null ? ctx.signReads[signs.Rising].palette : null;
    root.innerHTML = `
      <div class="gp-bible-head">
        <p class="gp-eyebrow">${n === ctx.steps.length ? 'Complete' : `${n} of ${ctx.steps.length} decided`}</p>
        <h2 class="gp-h2 mt-2" id="school-title" tabindex="-1">${esc(ctx.bible.title)} <span class="italic gp-accent">${esc(ctx.bible.accent)}</span></h2>
        <p class="gp-lead">${esc(ctx.bible.intro)}</p>
        <div class="mt-5 flex flex-wrap gap-3">
          <button type="button" class="gp-btn gp-btn-dark" data-bible-copy>Copy my brand bible</button>
          <button type="button" class="gp-btn gp-btn-ghost" data-bible-download>Download</button>
          <button type="button" class="gp-btn gp-btn-ghost" data-bible-ai>Ask AI to review it</button>
        </div>
      </div>
      <div class="gp-bible mt-8">
        ${rows
          .map(
            (r) => `<div class="gp-bible-row">
            <p class="gp-label">${esc(r.label)}</p>
            ${
              r.value.trim()
                ? `<p class="gp-bible-val">${esc(r.value.trim()).replace(/\n/g, '<br>')}</p>`
                : r.step != null
                  ? `<button type="button" class="gp-bible-empty" data-school-go="${r.step}">Step ${r.step + 1} · not decided yet</button>`
                  : r.label === 'My chart'
                    ? `<a href="#profile" class="gp-bible-empty">Add your birth details</a>`
                    : `<a href="#profile" class="gp-bible-empty">Write it in My profile</a>`
            }
            ${r.label === 'Your aesthetic' && pal ? `<div class="mt-3 flex flex-wrap gap-2">${pal.map(([nm, h]) => `<button type="button" class="gp-school-swatch" data-school-hex="${esc(h)}" title="Copy ${esc(h)}"><span style="background:${esc(h)}"></span>${esc(nm)}</button>`).join('')}</div>` : ''}
          </div>`,
          )
          .join('')}
      </div>
      <div class="mt-8 flex flex-wrap gap-3">
        <button type="button" class="gp-btn gp-btn-ghost" data-school-go="${BIBLE - 1}">Back to step ${BIBLE}</button>
        <a href="#prompts" class="gp-btn gp-btn-ghost">Use it in the AI prompts</a>
        <a href="#bank" class="gp-btn gp-btn-ghost">Open the creator bank</a>
      </div>`;
  }

  function render(focus = false) {
    const s = school();
    if (s.step < ASSESS || s.step > BIBLE) s.step = ASSESS;
    if (s.step === ASSESS) assessUI.render(root);
    else if (s.step === BIBLE) renderBible();
    else renderStep(s.step);
    renderProgress();
    if (focus) {
      $('#school-title')?.focus({ preventScroll: true });
      $('#school-nav').scrollIntoView({ block: 'start' });
      $('#school-nav .is-on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  }

  // --------------------------------------------------------------- events
  let outTimer: number | undefined;
  root.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (assessUI.input(t)) return;
    if (t.dataset.sq) {
      school().a[t.dataset.sq] = t.value;
      ctx.save();
    } else if (t.dataset.schoolOut) {
      brand()[t.dataset.schoolOut] = t.value;
      ctx.save();
      clearTimeout(outTimer);
      outTimer = window.setTimeout(() => {
        renderProgress();
        ctx.onBrandChange();
      }, 250);
    }
  });
  root.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.schoolCheck == null) return;
    const st = ctx.steps[school().step];
    const k = Number(t.dataset.schoolCheck);
    const list = (school().checks[st.id] ||= []);
    const at = list.indexOf(k);
    if (t.checked && at < 0) list.push(k);
    if (!t.checked && at >= 0) list.splice(at, 1);
    ctx.save();
    if (t.checked && list.length === st.checks!.length) ctx.toast('It passes. That is your niche.');
  });
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const go = t.closest<HTMLElement>('[data-school-go]');
    if (go && go.closest('#panel-brand')) {
      school().step = Number(go.dataset.schoolGo);
      ctx.save();
      render(true);
      return;
    }
    if (!t.closest('#panel-brand')) return;
    if (assessUI.click(t, () => render(false))) return;
    const hex = t.closest<HTMLElement>('[data-school-hex]');
    if (hex) return ctx.copy(hex.dataset.schoolHex!);
    const st = ctx.steps[school().step];
    if (!st) return;
    if (t.closest('[data-school-compose]')) {
      const v = compose(st);
      if (!v) return ctx.toast('Answer the questions above first.');
      brand()[st.output.field] = v;
      $<HTMLTextAreaElement>('#school-out').value = v;
      ctx.save();
      renderProgress();
      ctx.onBrandChange();
      return;
    }
    if (t.closest('[data-school-ai]')) return ctx.copy(ctx.fill(st.ai, { answers: answersText(st) }));
    if (t.closest('[data-bible-copy]')) return ctx.copy(bibleText());
    if (t.closest('[data-bible-download]')) return ctx.download('my-brand-bible.txt', `MY BRAND BIBLE\n\n${bibleText()}\n`);
    if (t.closest('[data-bible-ai]')) return ctx.copy(ctx.fill(ctx.bible.ai, { bible: bibleText() }));
  });
  $('#school-form-wrap')?.addEventListener('submit', (e) => e.preventDefault());
  root.addEventListener('submit', (e) => e.preventDefault());

  return { render: () => render(false), renderHome };
}
