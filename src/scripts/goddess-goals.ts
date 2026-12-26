// Goddess Creator Program — her goals for 2027, on the home screen.
import type { Goal, goalAreas } from '@data/goddess-goals';

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const MAX = 60;

export function initGoals(ctx: {
  data: { areas: typeof goalAreas; months: string[] };
  get: () => { goals?: Goal[] };
  save: () => void;
  toast: (m: string) => void;
}) {
  const { areas, months } = ctx.data;
  const root = $('#goals');
  const box = $<HTMLDialogElement>('#goal-dialog');
  const form = $<HTMLFormElement>('#goal-form');
  const goals = () => ctx.get().goals || [];
  let editing = '';
  const by = (g: Goal) => (g.by ? `by ${months[Number(g.by) - 1]}` : 'some time in 2027');

  const steps = (g: Goal) => g.steps || (g.step ? [{ t: g.step }] : []) as { t: string; done?: boolean }[];
  const pct = (g: Goal) => { const s = steps(g); return g.done ? 100 : s.length ? Math.round((s.filter((x) => x.done).length / s.length) * 100) : 0; };
  const look = (g: Goal) => (areas.find((x) => x.id === g.area) || areas[0]).look;
  const sorted = () => [...goals()].sort((a, b) => Number(!!a.done) - Number(!!b.done) || (Number(a.by) || 13) - (Number(b.by) || 13));
  const ring = (n: number, c = '') => `<svg class="go-ring ${c}" viewBox="0 0 64 64" role="img" aria-label="${n}% done"><circle cx="32" cy="32" r="27"/><circle class="go-arc" cx="32" cy="32" r="27" pathLength="100" stroke-dasharray="${n} 100" transform="rotate(-90 32 32)"${n ? '' : ' opacity="0"'}/><text x="32" y="38">${n === 100 ? '✓' : n + '%'}</text></svg>`;

  function render() {
    const l = goals();
    const done = l.filter((g) => g.done).length;
    $('#goals-count').textContent = l.length ? `${done} of ${l.length} done` : '';
    $('#goal-add').hidden = !l.length;
    if (!l.length) {
      root.innerHTML = `<p class="go-lead">Start with the question that pulls you in. For every goal, ask: if nobody could ever see it, would I still want it?</p><ul class="go-start">${areas.map((a) => `<li><button type="button" data-goal-area="${a.id}" style="background:linear-gradient(145deg,${a.look.slice(0, 2).join(',')})"><b>${esc(a.title)}</b><span>${esc(a.ask)}</span><small>Add a goal</small></button></li>`).join('')}</ul>`;
      return;
    }
    const all = Math.round(l.reduce((n, g) => n + pct(g), 0) / l.length);
    const open = sorted().filter((g) => !g.done);
    const next = open.map((g) => ({ g, s: steps(g).find((x) => !x.done) })).find((x) => x.s);
    const t = new Date(), thisMonth = t.getFullYear() === 2027 ? t.getMonth() + 1 : 0;
    root.innerHTML = `<div class="go-year">${ring(all, 'go-big')}<div><p class="go-say">${done === l.length ? 'Every goal on your list is done.' : all ? `You are ${all}% of the way there.` : 'Your year starts with one small step.'}</p>
        ${next ? `<p class="go-next"><b>Next:</b> ${esc(next.s!.t)}</p>` : open.length ? '<p class="go-next">Break one goal into small steps, and tick them off as you go.</p>' : ''}</div>
        <ol class="go-months">${months.map((m, k) => { const due = l.filter((g) => Number(g.by) === k + 1); return `<li class="${k + 1 === thisMonth ? 'is-now' : ''}" aria-label="${m}: ${due.length} ${due.length === 1 ? 'goal' : 'goals'}"><small aria-hidden="true">${m.slice(0, 3)}</small><span>${due.map((g) => `<i class="${g.done ? 'is-done' : ''}" style="background:${look(g)[2]}"></i>`).join('')}</span></li>`; }).join('')}</ol></div>
      <ul class="go-list">${sorted().map((g) => {
        const a = areas.find((x) => x.id === g.area) || areas[0], st = steps(g);
        return `<li class="${g.done ? 'is-done' : ''}" style="background:linear-gradient(150deg,${a.look.slice(0, 2).join(',')});--g:${a.look[2]}">
        <div class="go-head"><div><p class="go-area">${esc(a.title)} · ${g.done ? 'done' : esc(by(g))}</p><p class="go-text">${esc(g.text)}</p></div>${ring(pct(g))}</div>
        ${g.done ? '' : `<div class="go-steps">${st.map((x, k) => `<div><label><input type="checkbox" data-step="${esc(g.id)}:${k}"${x.done ? ' checked' : ''} /><span>${esc(x.t)}</span></label><button type="button" class="gp-remove" data-step-del="${esc(g.id)}:${k}" aria-label="Remove step: ${esc(x.t)}">×</button></div>`).join('')}
          <form data-step-add="${esc(g.id)}"><input class="gp-input" maxlength="140" autocomplete="off" aria-label="A small step for ${esc(g.text)}" placeholder="${st.length ? 'Add the next small step' : 'What is the first small step?'}" /><button type="submit" class="gp-btn gp-btn-ghost">Add</button></form></div>`}
        <div class="go-foot"><label><input type="checkbox" data-goal-done="${esc(g.id)}"${g.done ? ' checked' : ''} /><span>${g.done ? 'I did it' : 'This goal is done'}</span></label>
        <button type="button" class="gp-link" data-goal-edit="${esc(g.id)}" aria-label="Change: ${esc(g.text)}">Change</button></div></li>`;
      }).join('')}</ul>`;
  }

  function open(g: Partial<Goal>) {
    editing = g.id || '';
    $('#goal-h').textContent = editing ? 'Change this goal' : 'A goal for 2027';
    $<HTMLInputElement>('#goal-text').value = g.text || '';
    $<HTMLInputElement>('#goal-step').value = '';
    $('#goal-step').parentElement!.hidden = !!editing;
    $<HTMLSelectElement>('#goal-by').value = g.by || '';
    const area = g.area || 'self';
    form.querySelectorAll<HTMLInputElement>('[name="goal-area"]').forEach((r) => (r.checked = r.value === area));
    ask();
    $('#goal-err').textContent = '';
    $('#goal-delete').hidden = !editing;
    box.showModal();
    $<HTMLInputElement>('#goal-text').focus();
  }
  const area = () => form.querySelector<HTMLInputElement>('[name="goal-area"]:checked')?.value || 'self';
  const ask = () => ($('#goal-ask').textContent = areas.find((a) => a.id === area())!.ask);
  form.addEventListener('change', ask);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $<HTMLInputElement>('#goal-text').value.trim();
    if (!text) { $('#goal-err').textContent = 'Write your goal first.'; $('#goal-text').focus(); return; }
    const l = (ctx.get().goals ||= []);
    const fields = { text, area: area(), by: $<HTMLSelectElement>('#goal-by').value };
    const first = $<HTMLInputElement>('#goal-step').value.trim();
    const old = l.find((g) => g.id === editing);
    if (old) Object.assign(old, fields);
    else if (l.length >= MAX) { $('#goal-err').textContent = `You have ${MAX} goals. Finish or delete one first.`; return; }
    else l.push({ id: crypto.randomUUID(), ...fields, steps: first ? [{ t: first }] : [] });
    ctx.save(); render(); box.close();
    ctx.toast(old ? 'Changed' : 'On your list');
  });
  $('#goal-delete').addEventListener('click', () => {
    const s = ctx.get();
    s.goals = goals().filter((g) => g.id !== editing);
    ctx.save(); render(); box.close();
    ctx.toast('Deleted');
  });
  $('#goal-close').addEventListener('click', () => box.close());
  $('#goal-add').addEventListener('click', () => open({}));
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const start = t.closest<HTMLElement>('[data-goal-area]'), edit = t.closest<HTMLElement>('[data-goal-edit]');
    if (start) open({ area: start.dataset.goalArea });
    if (edit) open(goals().find((g) => g.id === edit.dataset.goalEdit) || {});
  });
  root.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target as HTMLFormElement, g = goals().find((x) => x.id === f.dataset.stepAdd), v = $<HTMLInputElement>('input', f).value.trim();
    if (!g || !v) return;
    if (steps(g).length >= 20) { ctx.toast('Twenty steps is a lot. Finish some first.'); return; }
    g.steps = [...steps(g), { t: v }]; delete g.step;
    ctx.save(); render();
    $(`[data-step-add="${g.id}"] input`).focus({ preventScroll: true });
  });
  root.addEventListener('click', (e) => {
    const [id, k] = ((e.target as HTMLElement).closest<HTMLElement>('[data-step-del]')?.dataset.stepDel || '').split(':');
    const g = goals().find((x) => x.id === id);
    if (!g) return;
    g.steps = steps(g).filter((_, n) => n !== Number(k)); delete g.step;
    ctx.save(); render();
    $(`[data-step-add="${g.id}"] input`).focus({ preventScroll: true });
  });
  root.addEventListener('change', (e) => {
    const c = e.target as HTMLInputElement;
    if (c.dataset.step) {
      const [id, k] = c.dataset.step.split(':');
      const it = goals().find((x) => x.id === id);
      if (!it) return;
      it.steps = steps(it).map((x, n) => (n === Number(k) ? { ...x, done: c.checked } : x)); delete it.step;
      ctx.save(); render();
      $(`[data-step="${id}:${k}"]`)?.focus({ preventScroll: true });
      if (c.checked) ctx.toast(pct(it) === 100 ? 'All your steps are done. Look at you.' : 'One step closer');
      return;
    }
    const g = goals().find((x) => x.id === c.dataset.goalDone);
    if (!g) return;
    if (c.checked) g.done = new Date().toLocaleDateString('en-CA'); else delete g.done;
    ctx.save(); render();
    $(`[data-goal-done="${g.id}"]`)?.focus({ preventScroll: true });
    if (g.done) ctx.toast('You did it. Be proud of yourself.');
  });
  return { render };
}
