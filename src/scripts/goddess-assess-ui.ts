// Goddess Creator Program — the brand assessment, on screen.
// The questions, her tailored result, and the cards that bring the result
// into the steps of Build your brand.
import { assess, assessmentText, emptyQuiz, mentioned, missing, type AssessData, type Assessment, type Quiz } from './goddess-assess';

type Intro = { title: string; accent: string; lead: string; privacy: string };
type Ctx = {
  data: AssessData & { hobbyGroups: string[]; intro: Intro };
  quiz: () => Quiz | undefined;
  setQuiz: (q: Quiz) => void;
  signs: () => Record<string, number>;
  brand: () => Record<string, string>;
  writtenText: () => string;
  save: () => void;
  copy: (t: string) => void;
  toast: (m: string) => void;
  onBrandChange: () => void;
};

const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const FIELD_LABEL: Record<string, string> = { niche: 'niche', pillars: 'pillars', offer: 'offer', audience: 'audience' };

export function initAssessment(ctx: Ctx) {
  let editing = false;
  const D = ctx.data;
  const H = new Map(D.hobbies.map((h) => [h.id, h]));

  /** Her quiz, created on first open with what she has already written picked out. */
  function quiz(): Quiz {
    let q = ctx.quiz();
    if (!q) {
      q = emptyQuiz();
      ctx.setQuiz(q);
    }
    // Pick out anything new she has written about, once. If she takes it out, it stays out.
    const found = mentioned(ctx.writtenText(), D.hobbies).filter((id) => !(q.suggested ||= []).includes(id));
    if (found.length && !q.done) {
      for (const id of found) if (!q.hobbies.includes(id)) q.hobbies.push(id);
      q.suggested!.push(...found);
      ctx.save();
    }
    return q;
  }
  const result = (): Assessment | null => {
    const q = ctx.quiz();
    return q && q.done && !missing(q).length ? assess(q, D, ctx.signs()) : null;
  };
  const isDone = () => !!result();

  // ------------------------------------------------------------ the form
  const chip = (group: string, id: string, label: string, on: boolean, extra = '') =>
    `<button type="button" class="gp-qz-chip${on ? ' is-on' : ''}" data-qz="${group}" data-v="${esc(id)}" aria-pressed="${on}">${extra}${esc(label)}</button>`;

  function formHTML() {
    const q = quiz();
    const seen = new Set(mentioned(ctx.writtenText(), D.hobbies));
    const sel = q.hobbies.map((id) => H.get(id)!).filter(Boolean);
    const section = (n: number, title: string, hint: string, body: string) =>
      `<section class="gp-qz-sec"><p class="gp-qz-n">${String(n).padStart(2, '0')}</p><div class="min-w-0"><h3 class="gp-h3">${title}</h3>${hint ? `<p class="gp-school-hint mt-1">${hint}</p>` : ''}<div class="mt-3">${body}</div></div></section>`;
    return `
      <p class="gp-eyebrow">Before step 1 · about 3 minutes</p>
      <h2 class="gp-h2 mt-2" id="school-title" tabindex="-1">${esc(D.intro.title)} <span class="italic gp-accent">${esc(D.intro.accent)}</span></h2>
      <p class="gp-lead">${esc(D.intro.lead)}</p>
      <p class="mt-2 text-sm text-ink-mute">${esc(D.intro.privacy)}${seen.size ? ' I have already picked out what you mentioned in your answers. Change anything.' : ''}</p>
      <form class="gp-card mt-6 grid gap-8" id="qz-form" autocomplete="off">
        ${section(1, 'What do you love?', 'Choose everything you would happily spend a Saturday on. Pick at least two.',
          D.hobbyGroups
            .map((g) => {
              const hs = D.hobbies.filter((h) => h.group === g);
              return `<div class="gp-qz-group"><p class="gp-label">${esc(g)}</p><div class="gp-qz-chips mt-2">${hs
                .map((h) => chip('hobbies', h.id, h.label, q.hobbies.includes(h.id), seen.has(h.id) ? '<span class="gp-qz-seen" title="You mentioned this"></span>' : ''))
                .join('')}</div></div>`;
            })
            .join(''))}
        ${section(2, 'Your top three', 'The three you could talk about forever. They count double.',
          sel.length ? `<div class="gp-qz-chips">${sel.map((h) => chip('top', h.id, h.label, q.top.includes(h.id), q.top.includes(h.id) ? `<span class="gp-qz-rank">${q.top.indexOf(h.id) + 1}</span>` : '')).join('')}</div>` : '<p class="text-sm text-ink-mute">Choose what you love first.</p>')}
        ${section(3, 'Which could you teach?', 'Anything a friend has asked you how to do. This is where your first product comes from.',
          sel.length ? `<div class="gp-qz-chips">${sel.map((h) => chip('teach', h.id, h.label, q.teach.includes(h.id))).join('')}</div>` : '<p class="text-sm text-ink-mute">Choose what you love first.</p>')}
        ${section(4, 'Your life right now', '', `<div class="gp-qz-chips">${D.lifeStages.map((l) => chip('life', l.id, l.label, q.life === l.id)).join('')}</div>`)}
        ${section(5, 'Where you live', 'Your city makes your niche yours. Leave it empty if you would rather not say.',
          `<label for="qz-place" class="sr-only">Your city or island</label><input id="qz-place" class="gp-input max-w-sm" data-qz-text="place" placeholder="Bali, Dubai, Lisbon" value="${esc(q.place || '')}" />
           <div class="gp-qz-chips mt-3">${D.settings.map((s) => chip('setting', s.id, s.label, q.setting === s.id)).join('')}</div>`)}
        ${section(6, 'On camera, you are happiest', 'Your content ideas change to suit you.', `<div class="gp-qz-chips">${D.cameraStyles.map((c) => chip('camera', c.id, c.label, q.camera === c.id)).join('')}</div>`)}
        ${section(7, 'Time for your brand each week', '', `<div class="gp-qz-chips">${D.timeOptions.map((t) => chip('time', t.id, t.label, q.time === t.id)).join('')}</div>`)}
        ${section(8, 'Most of all, you want', 'Choose up to two.', `<div class="gp-qz-chips">${D.goals.map((g) => chip('goals', g.id, g.label, q.goals.includes(g.id))).join('')}</div>`)}
        ${section(9, 'Your energy', '', D.energies
          .map((e) => `<div class="gp-qz-range"><span>${esc(e.left)}</span><input type="range" min="0" max="4" step="1" value="${q.energy[e.id] ?? 2}" data-qz-energy="${e.id}" aria-label="${esc(e.left)} to ${esc(e.right)}" /><span>${esc(e.right)}</span></div>`)
          .join(''))}
        <div class="flex flex-wrap items-center gap-3">
          <button type="button" class="gp-btn gp-btn-dark" data-qz-submit>See my assessment</button>
          ${q.done ? '<button type="button" class="gp-btn gp-btn-ghost" data-qz-cancel>Back to my result</button>' : ''}
          <p class="text-sm text-ink-mute" id="qz-missing" aria-live="polite"></p>
        </div>
      </form>`;
  }

  // ---------------------------------------------------------- the result
  function resultHTML(r: Assessment) {
    const [best, ...alts] = r.suggestions;
    const b = ctx.brand();
    const used = (field: string, v: string) => (b[field] || '').trim() === v.trim();
    const useBtn = (field: string, i: number, v: string, label: string) =>
      used(field, v)
        ? `<span class="gp-qz-used">✓ Your ${FIELD_LABEL[field] || field}</span>`
        : `<button type="button" class="gp-btn gp-btn-ghost" data-qz-use="${field}" data-i="${i}">${label}</button>`;
    const ideaRow = (i: { text: string; format: string }) =>
      `<li class="gp-qz-idea"><span class="min-w-0">${esc(i.text)}</span><span class="gp-tag">${esc(i.format)}</span><button type="button" class="gp-qz-copy" data-qz-copy="${esc(i.text)}" aria-label="Copy this idea">Copy</button></li>`;
    return `
      <div class="flex flex-wrap items-end gap-3">
        <div class="min-w-0 flex-1">
          <p class="gp-eyebrow">Made for you from your answers${Object.keys(ctx.signs()).length ? ' and your chart' : ''}</p>
          <h2 class="gp-h2 mt-2" id="school-title" tabindex="-1">Your brand <span class="italic gp-accent">assessment</span></h2>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="gp-btn gp-btn-ghost" data-qz-edit>Change my answers</button>
          <button type="button" class="gp-btn gp-btn-ghost" data-qz-ai>Go deeper with AI</button>
        </div>
      </div>

      <article class="gp-qz-hero mt-6">
        <p class="gp-label">${esc(best.level)} · ${esc(best.d.name)}</p>
        <p class="gp-qz-niche mt-3">${esc(best.niche)}</p>
        <div class="mt-4 flex flex-wrap gap-2">${useBtn('niche', 0, best.niche, 'Use this as my niche')}</div>
        ${best.angle ? `<div class="gp-qz-angle mt-6"><p class="gp-label">Your own angle</p><p class="mt-1 font-display text-[1.45rem] leading-snug">${esc(best.angle)}</p><p class="mt-1 text-sm text-ink-mute">Nobody else has your mix. Lead with it and the niche becomes yours.</p><div class="mt-3">${useBtn('niche', -1, best.angle, 'Use my angle as my niche')}</div></div>` : ''}
        <div class="mt-6 grid gap-6 md:grid-cols-[1.4fr_1fr]">
          <div><p class="gp-label">Why it fits you</p><ul class="gp-qz-why mt-2">${best.reasons.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div class="grid gap-4 content-start">
            <div><p class="gp-label">Why it works</p><p class="mt-1">${esc(best.d.strength)}</p></div>
            <div><p class="gp-label">Watch for</p><p class="mt-1">${esc(best.d.watch)}</p></div>
          </div>
        </div>
      </article>

      <div class="mt-5 grid gap-5 md:grid-cols-2">
        ${alts
          .map(
            (s, k) => `<article class="gp-card">
            <p class="gp-label">${esc(s.level)} · ${esc(s.d.name)}</p>
            <p class="mt-2 font-display text-[1.45rem] leading-snug">${esc(s.niche)}</p>
            <ul class="gp-qz-why mt-3">${s.reasons.slice(0, 3).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
            <div class="mt-4">${useBtn('niche', k + 1, s.niche, 'Use this instead')}</div>
          </article>`,
          )
          .join('')}
      </div>

      <section class="mt-10">
        <h3 class="gp-h2 !text-[2rem]">Content from <span class="italic gp-accent">what you love</span></h3>
        <p class="gp-lead">${esc(r.cameraNote)}</p>
        <div class="mt-5 grid gap-5 lg:grid-cols-3">
          ${r.ideas
            .map(
              (g) => `<div class="gp-card"><p class="gp-label">${esc(g.hobby.label)}${g.teach ? ' · you could teach this' : ''}</p><ul class="mt-3 grid gap-3">${g.items.map(ideaRow).join('')}</ul></div>`,
            )
            .join('')}
        </div>
        ${r.blend.length ? `<div class="gp-card mt-5"><p class="gp-label">Where your loves meet</p><ul class="mt-3 grid gap-3">${r.blend.map(ideaRow).join('')}</ul></div>` : ''}
      </section>

      <section class="mt-10">
        <h3 class="gp-h2 !text-[2rem]">Your first <span class="italic gp-accent">seven posts</span></h3>
        <p class="gp-lead">In this order. They tell her who you are, show her the life, give her something to save, and tell her what is coming.</p>
        <ol class="gp-qz-week mt-5">
          ${r.week
            .map(
              (w) => `<li><span class="gp-qz-day">${w.day}</span><div class="min-w-0"><p>${esc(w.text)}</p><p class="mt-1 text-xs text-ink-mute">${esc(w.format)} · ${esc(w.pillar)}</p></div><button type="button" class="gp-qz-copy" data-qz-copy="${esc(w.text)}" aria-label="Copy post ${w.day}">Copy</button></li>`,
            )
            .join('')}
        </ol>
      </section>

      <section class="mt-10 grid gap-5 md:grid-cols-2">
        <div class="gp-card"><p class="gp-label">Your pillars</p><ul class="mt-3 flex flex-wrap gap-2">${best.pillars.map((p) => `<li class="gp-tag">${esc(p)}</li>`).join('')}</ul><div class="mt-4">${useBtn('pillars', 0, best.pillars.join(', '), 'Use these pillars')}</div></div>
        <div class="gp-card"><p class="gp-label">Your first product</p><p class="mt-2 font-display text-[1.45rem] leading-snug">${esc(best.product.charAt(0).toUpperCase() + best.product.slice(1))}</p><p class="mt-1 text-sm text-ink-mute">Start between $17 and $47. Make it in a weekend.</p><div class="mt-4">${useBtn('offer', 0, best.product, 'Use as my offer')}</div></div>
        <div class="gp-card"><p class="gp-label">Who you speak to</p><p class="mt-2">${esc(best.audience.charAt(0).toUpperCase() + best.audience.slice(1))}</p><div class="mt-4">${useBtn('audience', 0, best.audience, 'Use as my audience')}</div></div>
        <div class="gp-card"><p class="gp-label">Brands to pitch</p><ul class="mt-3 flex flex-wrap gap-2">${best.d.brands.map((x) => `<li class="gp-tag gp-tag-soft">${esc(x)}</li>`).join('')}</ul><p class="mt-4 gp-label">Your rhythm</p><p class="mt-1">${esc(r.rhythm)}</p></div>
      </section>

      <div class="mt-10 flex flex-wrap gap-3">
        <button type="button" class="gp-btn gp-btn-dark" data-school-go="0">Start step 1</button>
        <button type="button" class="gp-btn gp-btn-ghost" data-qz-copyall>Copy my assessment</button>
      </div>`;
  }

  function render(root: HTMLElement) {
    const r = result();
    root.innerHTML = r && !editing ? resultHTML(r) : formHTML();
  }

  /** A card that brings the assessment into a step. */
  function cardFor(stepId: string) {
    const r = result();
    if (!r) {
      if (stepId !== 'niche') return '';
      return `<div class="gp-qz-nudge mt-6"><p class="gp-label">Not sure where to start</p><p class="mt-1">Take the 3-minute assessment. It suggests your niche and the content to make from what you already love.</p><button type="button" class="gp-btn gp-btn-dark mt-3" data-school-go="-1">Take the assessment</button></div>`;
    }
    const best = r.suggestions[0];
    const b = ctx.brand();
    const btn = (field: string, i: number, v: string, label: string) =>
      (b[field] || '').trim() === v.trim() ? `<span class="gp-qz-used">✓ In use</span>` : `<button type="button" class="gp-btn gp-btn-ghost" data-qz-use="${field}" data-i="${i}">${label}</button>`;
    const wrap = (inner: string) => `<div class="gp-qz-nudge mt-6"><p class="gp-label">Your assessment suggests</p>${inner}<button type="button" class="gp-qz-link mt-3" data-school-go="-1">See your full assessment</button></div>`;
    if (stepId === 'niche')
      return wrap(`<ul class="mt-2 grid gap-3">${[...r.suggestions.map((s, i) => [s.niche, i, s.level] as const), ...(best.angle ? [[best.angle, -1, 'Your own angle'] as const] : [])]
        .map(([v, i, l]) => `<li class="gp-qz-pick"><div class="min-w-0"><p class="text-xs text-ink-mute">${esc(l)}</p><p>${esc(v)}</p></div>${btn('niche', i, v, 'Use')}</li>`)
        .join('')}</ul>`);
    if (stepId === 'audience') return wrap(`<p class="mt-2">${esc(best.audience)}</p><div class="mt-3">${btn('audience', 0, best.audience, 'Use as my audience')}</div>`);
    if (stepId === 'pillars') return wrap(`<p class="mt-2">${esc(best.pillars.join(', '))}</p><div class="mt-3">${btn('pillars', 0, best.pillars.join(', '), 'Use these pillars')}</div>`);
    if (stepId === 'offer') return wrap(`<p class="mt-2">${esc(best.product)}, between $17 and $47. Brands to pitch: ${esc(best.d.brands.join(', '))}.</p><div class="mt-3">${btn('offer', 0, best.product, 'Use as my offer')}</div>`);
    if (stepId === 'her') return wrap(`<p class="mt-2">Your strongest fit is ${esc(best.d.name.toLowerCase())}. Your first post: “${esc(r.week[0].text)}”.</p>`);
    return '';
  }

  // ------------------------------------------------------------- events
  /** Returns true when the click was the assessment's. */
  function click(t: HTMLElement, rerender: () => void) {
    const c = t.closest<HTMLElement>('[data-qz]');
    if (c) {
      const q = quiz();
      const v = c.dataset.v!;
      const g = c.dataset.qz as keyof Quiz;
      if (g === 'hobbies') {
        if (q.hobbies.includes(v)) {
          q.hobbies = q.hobbies.filter((x) => x !== v);
          q.top = q.top.filter((x) => x !== v);
          q.teach = q.teach.filter((x) => x !== v);
        } else q.hobbies.push(v);
      } else if (g === 'top' || g === 'teach' || g === 'goals') {
        const arr = q[g] as string[];
        const max = g === 'top' ? 3 : g === 'goals' ? 2 : 99;
        if (arr.includes(v)) arr.splice(arr.indexOf(v), 1);
        else if (arr.length >= max) ctx.toast(g === 'top' ? 'Three only. Tap one to take it out first.' : 'Two only. Tap one to take it out first.');
        else arr.push(v);
      } else {
        (q as Record<string, unknown>)[g] = (q as Record<string, unknown>)[g] === v ? undefined : v;
      }
      ctx.save();
      const y = window.scrollY;
      rerender();
      window.scrollTo({ top: y });
      return true;
    }
    if (t.closest('[data-qz-submit]')) {
      const q = quiz();
      const m = missing(q);
      if (m.length) {
        const el = document.getElementById('qz-missing');
        if (el) el.textContent = `Add ${m.join(', ')}.`;
        ctx.toast(`Add ${m[0]} first.`);
        return true;
      }
      q.done = true;
      editing = false;
      ctx.save();
      rerender();
      document.getElementById('school-nav')?.scrollIntoView({ block: 'start' });
      return true;
    }
    if (t.closest('[data-qz-edit]')) { editing = true; rerender(); document.getElementById('school-nav')?.scrollIntoView({ block: 'start' }); return true; }
    if (t.closest('[data-qz-cancel]')) { editing = false; rerender(); return true; }
    const use = t.closest<HTMLElement>('[data-qz-use]');
    if (use) {
      const r = result();
      if (!r) return true;
      const field = use.dataset.qzUse!;
      const i = Number(use.dataset.i);
      const best = r.suggestions[0];
      const v =
        field === 'niche' ? (i < 0 ? best.angle : r.suggestions[i].niche)
        : field === 'pillars' ? best.pillars.join(', ')
        : field === 'offer' ? best.product
        : best.audience;
      ctx.brand()[field] = v;
      ctx.save();
      ctx.onBrandChange();
      ctx.toast(`Saved as your ${FIELD_LABEL[field]}. Change it any time in its step.`);
      rerender();
      return true;
    }
    const cp = t.closest<HTMLElement>('[data-qz-copy]');
    if (cp) { ctx.copy(cp.dataset.qzCopy!); return true; }
    if (t.closest('[data-qz-copyall]')) { const r = result(); if (r) ctx.copy(assessmentText(r)); return true; }
    if (t.closest('[data-qz-ai]')) {
      const r = result();
      if (r) ctx.copy(`I am building a personal brand on Instagram. Here is my brand assessment, made from my hobbies, my life and my chart:\n\n${assessmentText(r)}\n\nRead it as a brand strategist. Tell me which niche you would choose for me and why, sharpen it into one line, then give me 30 content ideas for it, written as hooks, in my voice. No clichés, no exclamation marks.`);
      return true;
    }
    return false;
  }

  function input(t: HTMLInputElement) {
    if (t.dataset.qzText) {
      (quiz() as Record<string, unknown>)[t.dataset.qzText] = t.value;
      ctx.save();
      return true;
    }
    if (t.dataset.qzEnergy) {
      quiz().energy[t.dataset.qzEnergy] = Number(t.value);
      ctx.save();
      return true;
    }
    return false;
  }

  return { render, cardFor, click, input, isDone };
}
