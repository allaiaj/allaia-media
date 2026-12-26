// Goddess Creator Program — Allaia's page: invite clients, see how far they
// are, and read their work to help them.
import { call } from './goddess-sync';

type Client = { uid: string; name: string; email: string; tier: string; created: number; seen: number; progress: { pct: number; module: string } | null; shared: { part: number; at: number; items: { q: string; a: string }[] }[] };
type Invite = { id: string; name: string; tier: string; at: number };

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const day = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const ago = (t: number) => { const d = Math.floor((Date.now() - t) / 86_400_000); return d < 1 ? 'in the last day' : d === 1 ? 'yesterday' : `${d} days ago`; };

export function initClients(ctx: { tiers: Record<string, { name: string }>; sessions: { n: number; part: number; title: string }[]; record: (work: unknown) => { title: string; items: { q: string; a: string }[] }[]; toast: (m: string) => void; copy: (t: string) => void }) {
  const root = $('#clients-list');
  const out = $('#invite-out');
  const link = (kind: string, token: string) => `${location.origin}/program#${kind}/${token}`;
  let clients: Client[] = [];
  let invites: Invite[] = [];

  function showLink(title: string, text: string, days: number) {
    out.hidden = false;
    out.innerHTML = `<h3 class="gp-h3">${esc(title)}</h3><p class="gc-hint">Copy this and send it to her yourself. The link works once, for ${days} days. It is only shown here, now.</p>
      <textarea class="gp-textarea mt-3" rows="9" readonly aria-label="Message to send">${esc(text)}</textarea>
      <button type="button" class="gp-btn gp-btn-dark mt-3" data-copy-link>Copy message</button>`;
    out.scrollIntoView({ block: 'center' });
  }

  /** The photos on her vision board, in her order. */
  async function board(uid: string, data: string | null) {
    const ids: string[] = (data ? JSON.parse(data).board?.photos || [] : []).map((p: any) => p.id);
    const out: string[] = [];
    for (let i = 0; i < ids.length; i += 6) {
      const { photos } = await call({ action: 'clientphotos', uid, ids: ids.slice(i, i + 6) });
      ids.slice(i, i + 6).forEach((id) => { if (photos[id]) out.push(photos[id]); });
    }
    return out;
  }
  const pics = (list: string[]) => list.map((d, i) => `<img src="${esc(d)}" alt="Photo ${i + 1}" />`).join('');

  /** Every client's work in one file she can open on her own computer. */
  async function backup(b: HTMLButtonElement) {
    b.disabled = true;
    try {
      const pages: string[] = [];
      for (const [i, c] of clients.entries()) {
        b.textContent = `Saving ${i + 1} of ${clients.length}`;
        const { data } = await call({ action: 'client', uid: c.uid });
        const work = data ? ctx.record(JSON.parse(data)) : [];
        const seen = await board(c.uid, data);
        pages.push(`<section><h1>${esc(c.name)}</h1><p>${esc(c.email)} · ${esc(ctx.tiers[c.tier]?.name)} · joined ${day(c.created)} · ${Number(c.progress?.pct) || 0}% done</p>${work.map((x) => `<h2>${esc(x.title)}</h2>${x.items.map((n) => `<h3>${esc(n.q)}</h3><p>${esc(n.a)}</p>`).join('')}`).join('') || '<p>Nothing written yet.</p>'}${seen.length ? `<h2>Her vision board</h2><div class="b">${pics(seen)}</div>` : ''}</section>`);
      }
      const now = new Date().toISOString().slice(0, 10);
      const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>My clients ${now}</title><style>body{font:17px/1.6 Georgia,serif;max-width:44rem;margin:3rem auto;padding:0 1.5rem;color:#1a1a1a}section{page-break-after:always;margin-bottom:5rem}h1{font-size:2.4rem;font-weight:400}h2{margin-top:2.5rem;color:#8e3d2f;font-weight:400}h3{font-size:1rem;margin:1.2rem 0 0}p{margin:.2rem 0;white-space:pre-wrap;overflow-wrap:anywhere}.b{columns:3;column-gap:8px}.b img{width:100%;margin-bottom:8px;border-radius:10px;display:block}</style>${pages.join('')}</html>`;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
      a.download = `goddess-clients-${now}.html`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
      ctx.toast('Saved in your Downloads');
    } finally { b.disabled = false; b.textContent = 'Download everything'; }
  }

  const levels = (now: string) => Object.entries(ctx.tiers).map(([id, t]) => `<option value="${id}"${id === now ? ' selected' : ''}>${esc(t.name)}</option>`).join('');

  function render() {
    root.innerHTML = `
      ${invites.length ? `<h3 class="gh-h">Waiting to join</h3><ul class="grid gap-2">${invites.map((i) => `<li class="gp-card gcl-wait"><span><b>${esc(i.name)}</b> <small>${esc(ctx.tiers[i.tier]?.name)} · invited ${day(i.at)}</small></span><button type="button" class="gp-link" data-uninvite="${esc(i.id)}">Cancel invite</button></li>`).join('')}</ul>` : ''}
      <h3 class="gh-h">${clients.length ? `${clients.length} ${clients.length === 1 ? 'client' : 'clients'}` : 'No clients yet'}</h3>
      ${clients.length ? '' : '<p class="gc-intro">Invite your first one above. She appears here as soon as she creates her login.</p>'}
      ${clients.length ? '<div class="gp-card gcl-wait mb-4"><span class="max-w-xl"><b>Keep a copy on your computer</b> <small class="block">One file with everything your clients wrote. It is private, so keep it somewhere only you can open.</small></span><button type="button" class="gp-btn gp-btn-ghost gp-btn-sm" data-backup>Download everything</button></div>' : ''}
      <ul class="grid gap-4">${clients.map((c) => `<li class="gp-card" data-client="${esc(c.uid)}">
        <div class="gcl-head"><div class="min-w-0"><h4 class="gp-h3">${esc(c.name)}</h4><p class="gc-hint truncate">${esc(c.email)}</p></div><p class="gc-hint">Here ${ago(c.seen)}</p></div>
        <div class="gc-total mt-3"><div class="gc-bar" aria-hidden="true"><span style="width:${Number(c.progress?.pct) || 0}%"></span></div><span>${Number(c.progress?.pct) || 0}%</span></div>
        <p class="gc-hint">${esc(c.progress?.module || 'Not started yet')}</p>
        <p class="gcl-ready">${ctx.sessions.map((p) => { const r = c.shared.find((x) => x.part === p.n); return `<span class="${r ? 'is-on gc-p' + p.part : ''}">${r ? `Ready for week ${p.n} · ${day(r.at)}` : `Week ${p.n}`}</span>`; }).join('')}</p>
        <button type="button" class="gp-btn gp-btn-dark mt-4" data-read>Read her work</button>
        <div class="gcl-parts" data-work aria-live="polite"></div>
        <details class="gcl-more"><summary>Manage</summary>
          <label class="gp-label mt-3 block" for="lv-${c.uid}">Level</label><select id="lv-${c.uid}" class="gp-input mt-1" data-level>${levels(c.tier)}</select>
          <div class="mt-4 flex flex-wrap gap-2"><button type="button" class="gp-btn gp-btn-ghost gp-btn-sm" data-newpass>She forgot her password</button><button type="button" class="gp-btn gp-btn-ghost gp-btn-sm" data-remove>Remove her</button></div>
        </details></li>`).join('')}</ul>`;
  }

  async function load() {
    if (!clients.length) root.innerHTML = '<div class="gp-skel"></div>';
    try { ({ clients, invites } = await call({ action: 'clients' })); render(); }
    catch (e: any) { root.innerHTML = `<p class="gc-intro">${esc(e.message)}</p>`; }
  }
  const attempt = async (fn: () => Promise<void>) => { try { await fn(); } catch (e: any) { ctx.toast(e.message); } };

  $<HTMLFormElement>('#invite-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $<HTMLInputElement>('#invite-name');
    const tier = $<HTMLSelectElement>('#invite-tier').value;
    attempt(async () => {
      const who = name.value.trim();
      const r = await call({ action: 'invite', name: who, tier });
      showLink(`${who}'s invite`, `Hi ${who},\n\nYour place in the Goddess Creator Program is ready. Open this link to create your login and start your first module:\n\n${link('invite', r.token)}\n\nLove, Allaia`, r.days);
      name.value = '';
      load();
    });
  });
  out.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('[data-copy-link]')) ctx.copy($<HTMLTextAreaElement>('textarea', out).value); });

  root.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest('button');
    if (!t) return;
    if (t.dataset.backup !== undefined) return void attempt(() => backup(t));
    if (t.dataset.uninvite) return void attempt(async () => { await call({ action: 'uninvite', id: t.dataset.uninvite! }); load(); });
    const c = clients.find((x) => x.uid === t.closest<HTMLElement>('[data-client]')?.dataset.client);
    if (!c) return;
    if (t.dataset.read !== undefined) attempt(async () => {
      const box = $('[data-work]', t.closest('[data-client]')!);
      if (box.innerHTML) { box.innerHTML = ''; t.textContent = 'Read her work'; return; }
      t.textContent = 'Opening';
      try {
        const { data } = await call({ action: 'client', uid: c.uid });
        const work = data ? ctx.record(JSON.parse(data)) : [];
        const seen = await board(c.uid, data);
        box.innerHTML = (seen.length ? `<details class="gcl-part gc-p2"><summary><b>Her vision board</b><small>${seen.length} ${seen.length === 1 ? 'photo' : 'photos'} · Look</small></summary><div class="gcl-board">${pics(seen)}</div></details>` : '') + (work.length ? work.map((x, i) => `<details class="gcl-part gc-p${(i % 3) + 1}"><summary><b>${esc(x.title)}</b><small>${x.items.length} ${x.items.length === 1 ? 'answer' : 'answers'} · Read</small></summary><dl>${x.items.map((n) => `<dt>${esc(n.q)}</dt><dd>${esc(n.a)}</dd>`).join('')}</dl></details>`).join('') : seen.length ? '' : '<p class="gc-hint">She has not written anything yet.</p>');
      } finally { t.textContent = box.innerHTML ? 'Close her work' : 'Read her work'; }
    });
    if (t.dataset.newpass !== undefined) attempt(async () => {
      const r = await call({ action: 'newpassword', uid: c.uid });
      showLink(`A new password for ${c.name}`, `Hi ${c.name},\n\nOpen this link to choose a new password. All your work is still there:\n\n${link('reset', r.token)}\n\nLove, Allaia`, r.days);
    });
    if (t.dataset.remove !== undefined && confirm(`Remove ${c.name}? This deletes her login, all her saved work and her community posts. It cannot be undone.`)) {
      attempt(async () => { await call({ action: 'remove', uid: c.uid }); ctx.toast(`${c.name} was removed`); load(); });
    }
  });
  root.addEventListener('change', (e) => {
    const s = e.target as HTMLSelectElement;
    if (s.dataset.level === undefined) return;
    attempt(async () => { await call({ action: 'tier', uid: s.closest<HTMLElement>('[data-client]')!.dataset.client!, tier: s.value }); ctx.toast('Saved. She sees it next time she opens the app.'); });
  });
  return { load };
}
