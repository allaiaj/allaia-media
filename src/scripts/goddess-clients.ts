// Goddess Creator Program — Allaia's page: invite clients, see how far they
// are, and read the answers they chose to share before a 1:1.
import { call } from './goddess-sync';

type Client = { uid: string; name: string; email: string; tier: string; created: number; seen: number; progress: { pct: number; module: string } | null; shared: { part: number; at: number; items: { q: string; a: string }[] }[] };
type Invite = { id: string; name: string; tier: string; at: number };

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const day = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const ago = (t: number) => { const d = Math.floor((Date.now() - t) / 86_400_000); return d < 1 ? 'in the last day' : d === 1 ? 'yesterday' : `${d} days ago`; };

export function initClients(ctx: { tiers: Record<string, { name: string }>; parts: { n: number; title: string }[]; toast: (m: string) => void; copy: (t: string) => void }) {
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

  const levels = (now: string) => Object.entries(ctx.tiers).map(([id, t]) => `<option value="${id}"${id === now ? ' selected' : ''}>${esc(t.name)}</option>`).join('');

  function render() {
    root.innerHTML = `
      ${invites.length ? `<h3 class="gh-h">Waiting to join</h3><ul class="grid gap-2">${invites.map((i) => `<li class="gp-card gcl-wait"><span><b>${esc(i.name)}</b> <small>${esc(ctx.tiers[i.tier]?.name)} · invited ${day(i.at)}</small></span><button type="button" class="gp-link" data-uninvite="${esc(i.id)}">Cancel invite</button></li>`).join('')}</ul>` : ''}
      <h3 class="gh-h">${clients.length ? `${clients.length} ${clients.length === 1 ? 'client' : 'clients'}` : 'No clients yet'}</h3>
      ${clients.length ? '' : '<p class="gc-intro">Invite your first one above. She appears here as soon as she creates her login.</p>'}
      <ul class="grid gap-4">${clients.map((c) => `<li class="gp-card" data-client="${esc(c.uid)}">
        <div class="gcl-head"><div class="min-w-0"><h4 class="gp-h3">${esc(c.name)}</h4><p class="gc-hint truncate">${esc(c.email)}</p></div><p class="gc-hint">Here ${ago(c.seen)}</p></div>
        <div class="gc-total mt-3"><div class="gc-bar" aria-hidden="true"><span style="width:${Number(c.progress?.pct) || 0}%"></span></div><span>${Number(c.progress?.pct) || 0}%</span></div>
        <p class="gc-hint">${esc(c.progress?.module || 'Not started yet')}</p>
        <div class="gcl-parts">${ctx.parts.map((p) => {
          const s = c.shared.find((x) => x.part === p.n);
          return s
            ? `<details class="gcl-part gc-p${p.n}"><summary><b>Part ${p.n}: ${esc(p.title)}</b><small>Shared ${day(s.at)} · Read</small></summary><dl>${s.items.map((i) => `<dt>${esc(i.q)}</dt><dd>${esc(i.a)}</dd>`).join('')}</dl></details>`
            : `<p class="gcl-part is-empty"><b>Part ${p.n}: ${esc(p.title)}</b><small>Not shared yet</small></p>`;
        }).join('')}</div>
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
    if (t.dataset.uninvite) return void attempt(async () => { await call({ action: 'uninvite', id: t.dataset.uninvite! }); load(); });
    const c = clients.find((x) => x.uid === t.closest<HTMLElement>('[data-client]')?.dataset.client);
    if (!c) return;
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
