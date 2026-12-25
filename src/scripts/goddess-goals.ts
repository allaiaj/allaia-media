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

  function render() {
    const l = goals();
    const done = l.filter((g) => g.done).length;
    $('#goals-count').textContent = l.length ? `${done} of ${l.length} done` : '';
    $('#goal-add').hidden = !l.length;
    if (!l.length) {
      root.innerHTML = `<p class="go-lead">Start with the question that pulls you in. For every goal, ask: if nobody could ever see it, would I still want it?</p><ul class="go-start">${areas.map((a) => `<li><button type="button" data-goal-area="${a.id}" style="background:linear-gradient(145deg,${a.look.join(',')})"><b>${esc(a.title)}</b><span>${esc(a.ask)}</span><small>Add a goal</small></button></li>`).join('')}</ul>`;
      return;
    }
    root.innerHTML = `<ul class="go-list">${[...l].sort((a, b) => Number(!!a.done) - Number(!!b.done) || (Number(a.by) || 13) - (Number(b.by) || 13)).map((g) => {
      const a = areas.find((x) => x.id === g.area) || areas[0];
      return `<li class="${g.done ? 'is-done' : ''}" style="background:linear-gradient(120deg,${a.look.join(',')})">
        <label><input type="checkbox" data-goal-done="${esc(g.id)}"${g.done ? ' checked' : ''} /><span class="sr-only">Done: </span><span class="go-text">${esc(g.text)}</span></label>
        <p>${esc(a.title)} · ${g.done ? 'done' : esc(by(g))}${g.step && !g.done ? `<br />First step: ${esc(g.step)}` : ''}</p>
        <button type="button" class="gp-link" data-goal-edit="${esc(g.id)}" aria-label="Change: ${esc(g.text)}">Change</button></li>`;
    }).join('')}</ul>`;
  }

  function open(g: Partial<Goal>) {
    editing = g.id || '';
    $('#goal-h').textContent = editing ? 'Change this goal' : 'A goal for 2027';
    $<HTMLInputElement>('#goal-text').value = g.text || '';
    $<HTMLInputElement>('#goal-step').value = g.step || '';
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
    const fields = { text, area: area(), by: $<HTMLSelectElement>('#goal-by').value, step: $<HTMLInputElement>('#goal-step').value.trim() };
    const old = l.find((g) => g.id === editing);
    if (old) Object.assign(old, fields);
    else if (l.length >= MAX) { $('#goal-err').textContent = `You have ${MAX} goals. Finish or delete one first.`; return; }
    else l.push({ id: crypto.randomUUID(), ...fields });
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
  root.addEventListener('change', (e) => {
    const c = e.target as HTMLInputElement;
    const g = goals().find((x) => x.id === c.dataset.goalDone);
    if (!g) return;
    if (c.checked) g.done = new Date().toLocaleDateString('en-CA'); else delete g.done;
    ctx.save(); render();
    $(`[data-goal-done="${g.id}"]`)?.focus({ preventScroll: true });
    if (g.done) ctx.toast('You did it. Be proud of yourself.');
  });
  return { render };
}
