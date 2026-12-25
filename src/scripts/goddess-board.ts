// Goddess Creator Program — her vision board, on the home screen.
// The order, sizes and words live in her saved work. The photos themselves are
// kept apart: on the device in IndexedDB, and with her login on the server.
import { call } from './goddess-sync';

export type Board = { photos: { id: string; big?: boolean }[]; words: string[] };
type Box = { x: number; y: number; w: number; h: number };
type Tile = { id: string; ratio: number; weight: number; word?: string };
type Local = { id: string; data: string; ratio: number; up?: string };
export const MAX = 20;
const GAP = 10;
const LOOKS = [['#FDF0CF', '#FAD9C6'], ['#F6DCE6', '#E9E1F5'], ['#DDEBF3', '#F3E4EE']];
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// ------------------------------------------------------------ on this device
let opening: Promise<IDBDatabase> | null = null;
const open = () => (opening ||= new Promise((yes, no) => {
  const r = indexedDB.open('gcp-photos', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' });
  r.onsuccess = () => yes(r.result);
  r.onerror = () => { opening = null; no(r.error); };
}));
async function idb<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const tx = (await open()).transaction('photos', mode);
  const req = fn(tx.objectStore('photos'));
  return new Promise((yes, no) => { tx.oncomplete = () => yes(req.result); tx.onerror = tx.onabort = () => no(tx.error); });
}
/** Leave no photos behind when she signs out. */
export const forgetPhotos = async () => { try { await idb('readwrite', (s) => s.clear()); } catch { /* nothing kept */ } };

const picture = (src: string) => new Promise<HTMLImageElement>((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; i.src = src; });
/** Smaller, and without the location a phone hides inside a photo. */
async function shrink(file: File): Promise<{ data: string; ratio: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await picture(url);
    for (let side = 1000, q = 0.8; ; side *= 0.85, q -= 0.05) {
      const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
      const g = c.getContext('2d')!;
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      const data = c.toDataURL('image/jpeg', q);
      if (data.length < 180_000 || side < 400) return { data, ratio: c.width / c.height };
    }
  } finally { URL.revokeObjectURL(url); }
}

// ------------------------------------------------------------------ collage
/** Cuts the board in two, again and again, so there are never any holes, and
 *  keeps the cuts that crop her photos the least. */
export function collage(tiles: Tile[], box: Box): Box[] {
  const go = (list: Tile[], b: Box): { cost: number; out: Box[] } => {
    if (list.length === 1) return { cost: Math.abs(Math.log(b.w / b.h / list[0].ratio)) ** 1.5 * (list[0].word ? 0.6 : 1) + Math.max(0, 74 - Math.min(b.w, b.h)) / 12, out: [b] };
    let best = { cost: Infinity, out: [] as Box[] };
    const mid = list.length / 2;
    const cuts = [...new Set([Math.floor(mid), Math.ceil(mid), Math.floor(mid) - 1])].filter((n) => n > 0 && n < list.length);
    const sum = (l: Tile[]) => l.reduce((n, t) => n + t.weight, 0);
    for (const n of cuts) {
      const [l, r] = [list.slice(0, n), list.slice(n)];
      const f = sum(l) / sum(list);
      for (const wide of [true, false]) {
        const cut = (wide ? b.w : b.h) * f;
        const A = go(l, wide ? { ...b, w: cut } : { ...b, h: cut });
        if (A.cost >= best.cost) continue;
        const B = go(r, wide ? { ...b, x: b.x + cut, w: b.w - cut } : { ...b, y: b.y + cut, h: b.h - cut });
        if (A.cost + B.cost < best.cost) best = { cost: A.cost + B.cost, out: [...A.out, ...B.out] };
      }
    }
    return best;
  };
  return tiles.length ? go(tiles, box).out : [];
}

export function initBoard(ctx: {
  get: () => { board?: Board };
  save: () => void;
  toast: (m: string) => void;
  account: () => string | null;
}) {
  const root = $('#board');
  const pickFile = $<HTMLInputElement>('#board-file');
  const have = new Map<string, Local>();
  let arranging = false, picked = '', busy = false, again = false, loaded = false, adding = 0;
  const board = () => { const b = (ctx.get().board ||= { photos: [], words: [] }); b.photos ||= []; b.words ||= []; return b; };
  const changed = () => { ctx.save(); render(); };

  function tiles(): Tile[] {
    const b = board();
    const list: Tile[] = b.photos.map((p) => ({ id: p.id, ratio: have.get(p.id)?.ratio || 0.8, weight: p.big ? 2.4 : 1 }));
    const words = b.words.filter(Boolean).slice(0, 3);
    const n = list.length;
    words.forEach((w, i) => list.splice(Math.min(list.length, Math.round(((i + 1) * n) / (words.length + 1)) + i), 0, { id: `w${i}`, word: w, ratio: 1.5, weight: 0.8 }));
    return list;
  }

  function render() {
    const n = board().photos.length;
    $('#board-count').textContent = n ? `${n} of ${MAX} photos` : '';
    $('#board-tools').hidden = !n;
    $('#board-add').hidden = !n || n >= MAX;
    const words = $<HTMLInputElement>('#board-words');
    if (document.activeElement !== words) words.value = board().words.join(', ');
    $('#board-arrange').textContent = arranging ? 'Done' : 'Arrange';
    root.classList.toggle('is-arranging', arranging);
    if (!n) {
      arranging = false;
      root.style.height = '';
      root.innerHTML = `<button type="button" class="gb-empty" data-b-add><span class="gb-ghost" aria-hidden="true">${['Where she wakes up', 'How she dresses', 'Who she loves', 'What she does all day', 'Where she travels', 'How she feels'].map((t, i) => `<i style="background:linear-gradient(145deg,${LOOKS[i % 3].join(',')})">${t}</i>`).join('')}</span><b>${adding ? 'Adding your photos' : 'Add your photos'}</b><small>Choose up to ${MAX}, or drag them here. The collage makes itself.</small></button>`;
      return;
    }
    const w = root.clientWidth;
    if (!w) return; // not on screen: drawn again when it is
    const list = tiles();
    const h = Math.round(w * (w < 640 ? Math.min(1.95, 1.25 + list.length * 0.035) : 0.68));
    const at = collage(list, { x: 0, y: 0, w: w + GAP, h: h + GAP });
    root.style.height = `${h}px`;
    root.innerHTML = list.map((t, i) => {
      const b = at[i];
      const style = `left:${b.x.toFixed(1)}px;top:${b.y.toFixed(1)}px;width:${(b.w - GAP).toFixed(1)}px;height:${(b.h - GAP).toFixed(1)}px`;
      if (t.word) return `<p class="gb-word" style="${style};background:linear-gradient(145deg,${LOOKS[Number(t.id.slice(1)) % 3].join(',')});font-size:${wordSize(t.word, b)}px">${esc(t.word)}</p>`;
      const p = have.get(t.id);
      const no = board().photos.findIndex((x) => x.id === t.id) + 1;
      const img = p ? `<img src="${p.data}" alt="Photo ${no} on my vision board" draggable="false" />` : '';
      return arranging ? `<button type="button" class="gb-tile${picked === t.id ? ' is-picked' : ''}" data-b-photo="${esc(t.id)}" aria-pressed="${picked === t.id}" style="${style}">${img}</button>` : `<div class="gb-tile" data-b-photo="${esc(t.id)}" style="${style}">${img}</div>`;
    }).join('');
    const bar = $('#board-edit');
    bar.hidden = !arranging;
    const p = board().photos.find((x) => x.id === picked);
    bar.innerHTML = p
      ? `<button type="button" class="gp-btn gp-btn-ghost gp-btn-sm" data-b-do="big">${p.big ? 'Make it smaller' : 'Make it bigger'}</button><button type="button" class="gp-btn gp-btn-ghost gp-btn-sm" data-b-do="back">Move back</button><button type="button" class="gp-btn gp-btn-ghost gp-btn-sm" data-b-do="on">Move forward</button><button type="button" class="gp-btn gp-btn-ghost gp-btn-sm" data-b-do="remove">Remove</button>`
      : '<p>Drag a photo onto another to swap them. Tap one to make it bigger, or remove it.</p>';
  }
  const wordSize = (word: string, b: Box) => {
    const longest = Math.max(...word.split(/\s+/).map((x) => x.length), 3);
    return Math.round(Math.max(13, Math.min((b.w - 30) / (longest * 0.47), Math.sqrt(((b.w - 30) * (b.h - 26)) / (word.length * 0.62)), 60)));
  };

  // -------------------------------------------------------------- her photos
  async function addFiles(files: File[]) {
    const pics = files.filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name));
    const room = MAX - board().photos.length - adding;
    if (!pics.length) { if (files.length) ctx.toast('Only photos can go on your board'); return; }
    if (room <= 0) { ctx.toast(`Your board holds ${MAX} photos. Remove one first.`); return; }
    const take = pics.slice(0, room);
    adding += take.length;
    render();
    let failed = 0, kept = true;
    for (const f of take) {
      try {
        const p: Local = { id: crypto.randomUUID(), ...(await shrink(f)) };
        have.set(p.id, p);
        try { await idb('readwrite', (s) => s.put(p)); } catch { kept = false; }
        if (!board().photos.length && !board().words.length) board().words = [String(new Date().getMonth() > 9 ? new Date().getFullYear() + 1 : new Date().getFullYear())];
        board().photos.push({ id: p.id });
      } catch { failed++; }
      adding--;
      changed();
    }
    ctx.toast(failed ? `${failed} ${failed === 1 ? 'photo' : 'photos'} could not be opened. Try a JPG or a screenshot of it.` : pics.length > take.length ? `Your board is full with ${MAX} photos` : !kept && !ctx.account() ? 'This browser will not keep your photos. Create your login to save them.' : 'On your board');
    if (!ctx.account()) sync(); // with a login, photos follow as soon as the board itself is saved
  }
  function remove(id: string) {
    board().photos = board().photos.filter((p) => p.id !== id);
    have.delete(id);
    idb('readwrite', (s) => s.delete(id)).catch(() => {});
    if (ctx.account()) call({ action: 'photo-remove', id }).catch(() => { /* cleared the next time the server tidies up */ });
    picked = '';
    changed();
  }

  /** Bring this device and her login together. Safe to call often. */
  async function sync() {
    if (busy) { again = true; return; }
    busy = true;
    try {
      if (!loaded) {
        try { for (const p of await idb<Local[]>('readonly', (s) => s.getAll())) if (!have.has(p.id)) have.set(p.id, p); } catch { /* private window */ }
        loaded = true;
        render();
      }
      const uid = ctx.account();
      if (!uid) return;
      const ids = board().photos.map((p) => p.id);
      const missing = ids.filter((id) => !have.has(id));
      for (let i = 0; i < missing.length; i += 6) {
        const { photos } = await call({ action: 'photos', ids: missing.slice(i, i + 6) });
        for (const [id, data] of Object.entries(photos as Record<string, string>)) {
          const img = await picture(data);
          const p: Local = { id, data, ratio: img.naturalWidth / img.naturalHeight, up: uid };
          have.set(id, p);
          idb('readwrite', (s) => s.put(p)).catch(() => {});
        }
        render();
      }
      for (const id of ids) {
        const p = have.get(id);
        if (!p || p.up === uid) continue;
        await call({ action: 'photo', id, data: p.data });
        p.up = uid;
        idb('readwrite', (s) => s.put(p)).catch(() => {});
      }
    } catch { /* offline, or logins are closed: tried again on the next save */ } finally {
      busy = false;
      if (again) { again = false; sync(); }
    }
  }

  // ----------------------------------------------------------- save a picture
  async function toImage(W: number, H: number, name: string) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d')!;
    const wash = g.createLinearGradient(0, 0, W, H);
    ['#FFFBF2', '#FCEDE2', '#F6EAF3'].forEach((x, i) => wash.addColorStop(i / 2, x));
    g.fillStyle = wash; g.fillRect(0, 0, W, H);
    const gap = W * 0.014, edge = W * 0.035;
    const list = tiles();
    const at = collage(list, { x: edge, y: edge, w: W - edge * 2 + gap, h: H - edge * 2 + gap });
    await document.fonts.load('40px "Instrument Serif"').catch(() => {});
    for (const [i, t] of list.entries()) {
      const b = { ...at[i], w: at[i].w - gap, h: at[i].h - gap };
      g.save();
      g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, W * 0.02); g.clip();
      if (t.word) {
        const look = g.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
        LOOKS[Number(t.id.slice(1)) % 3].forEach((x, k) => look.addColorStop(k, x));
        g.fillStyle = look; g.fillRect(b.x, b.y, b.w, b.h);
        let size = Math.min(b.h * 0.5, W * 0.09), lines: string[] = [];
        for (; size > 12; size *= 0.92) {
          g.font = `italic ${size}px "Instrument Serif", Georgia, serif`;
          lines = [''];
          for (const w of t.word.split(/\s+/)) { const next = `${lines.at(-1)} ${w}`.trim(); if (g.measureText(next).width > b.w * 0.84 && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = next; }
          if (lines.length * size * 1.1 < b.h * 0.84 && Math.max(...lines.map((l) => g.measureText(l).width)) < b.w * 0.86) break;
        }
        g.fillStyle = '#1A1A1A'; g.textAlign = 'center'; g.textBaseline = 'middle';
        lines.forEach((l, k) => g.fillText(l, b.x + b.w / 2, b.y + b.h / 2 + (k - (lines.length - 1) / 2) * size * 1.1));
      } else if (have.has(t.id)) {
        const img = await picture(have.get(t.id)!.data);
        const k = Math.max(b.w / img.naturalWidth, b.h / img.naturalHeight);
        const w = img.naturalWidth * k, h = img.naturalHeight * k;
        g.drawImage(img, b.x - (w - b.w) / 2, b.y - (h - b.h) * 0.35, w, h);
      }
      g.restore();
    }
    const blob = await new Promise<Blob | null>((yes) => c.toBlob(yes, 'image/jpeg', 0.92));
    if (!blob) { ctx.toast('That did not work. Try again.'); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    ctx.toast('Saved. Look in your downloads.');
  }

  // ------------------------------------------------------------------ events
  const card = $('#board-card');
  const choose = () => pickFile.click();
  $('#board-add').addEventListener('click', choose);
  pickFile.addEventListener('change', () => { const f = [...(pickFile.files || [])]; pickFile.value = ''; addFiles(f); });
  $('#board-arrange').addEventListener('click', () => { arranging = !arranging; picked = ''; render(); });
  $('#board-save').addEventListener('click', () => toImage(1080, 1350, 'my-vision-board.jpg'));
  $('#board-wall').addEventListener('click', () => toImage(1170, 2532, 'my-vision-board-wallpaper.jpg'));
  $('#board-words').addEventListener('change', (e) => {
    board().words = (e.target as HTMLInputElement).value.split(',').map((x) => x.trim().slice(0, 40)).filter(Boolean).slice(0, 3);
    changed();
  });
  $('#board-edit').addEventListener('click', (e) => {
    const what = (e.target as HTMLElement).closest<HTMLElement>('[data-b-do]')?.dataset.bDo;
    const l = board().photos, i = l.findIndex((p) => p.id === picked);
    if (!what || i < 0) return;
    if (what === 'remove') { remove(picked); return; }
    if (what === 'big') l[i].big = !l[i].big;
    const to = what === 'back' ? i - 1 : what === 'on' ? i + 1 : i;
    if (to !== i && l[to]) [l[i], l[to]] = [l[to], l[i]];
    changed();
    $(`[data-b-do="${what}"]`)?.focus({ preventScroll: true });
  });

  // Photos dropped anywhere on the card. Missing it must not open the photo.
  const files = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files');
  card.addEventListener('dragover', (e) => { if (files(e)) card.classList.add('is-over'); });
  card.addEventListener('dragleave', (e) => { if (!card.contains(e.relatedTarget as Node)) card.classList.remove('is-over'); });
  card.addEventListener('drop', (e) => { if (files(e)) { card.classList.remove('is-over'); addFiles([...e.dataTransfer!.files]); } });
  for (const t of ['dragover', 'drop'] as const) addEventListener(t, (e) => { if (files(e) && !(e.target as HTMLElement).closest?.('input[type=file]')) e.preventDefault(); });

  // Moving photos around: with a mouse any time, with a finger while arranging.
  let drag: { el: HTMLElement; id: string; x: number; y: number; on: boolean } | null = null;
  const under = (e: PointerEvent) => document.elementsFromPoint(e.clientX, e.clientY).map((n) => (n as HTMLElement).closest<HTMLElement>('[data-b-photo]')).find((n) => n && n !== drag?.el && root.contains(n)) || null;
  const mark = (el: HTMLElement | null) => root.querySelectorAll('.is-target').forEach((n) => n !== el && n.classList.remove('is-target'));
  root.addEventListener('pointerdown', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-b-photo]');
    if (!el || e.button || !(arranging || e.pointerType === 'mouse')) return;
    drag = { el, id: el.dataset.bPhoto!, x: e.clientX, y: e.clientY, on: false };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on && Math.hypot(dx, dy) < 7) return;
    drag.on = true;
    drag.el.classList.add('is-moving');
    drag.el.style.transform = `translate(${dx}px,${dy}px) scale(1.03)`;
    const t = under(e);
    mark(t); t?.classList.add('is-target');
  });
  let moved = false;
  addEventListener('pointerup', (e) => {
    if (!drag) return;
    const d = drag, to = d.on ? under(e) : null;
    drag = null;
    moved = d.on;
    setTimeout(() => (moved = false), 0);
    if (!d.on) return;
    if (to) {
      const l = board().photos, a = l.findIndex((p) => p.id === d.id), b = l.findIndex((p) => p.id === to.dataset.bPhoto);
      if (a >= 0 && b >= 0) { [l[a], l[b]] = [l[b], l[a]]; ctx.save(); }
    }
    render();
  });
  addEventListener('pointercancel', () => { if (drag) { drag = null; render(); } });
  root.addEventListener('click', (e) => {
    if (moved) return;
    const t = e.target as HTMLElement;
    if (t.closest('[data-b-add]')) { choose(); return; }
    const el = arranging && t.closest<HTMLElement>('[data-b-photo]');
    if (!el) return;
    picked = picked === el.dataset.bPhoto ? '' : el.dataset.bPhoto!;
    const id = el.dataset.bPhoto!;
    render();
    $(`[data-b-photo="${id}"]`, root)?.focus({ preventScroll: true });
  });
  let width = 0;
  new ResizeObserver(() => { if (root.clientWidth && root.clientWidth !== width) { width = root.clientWidth; if (!drag) render(); } }).observe(root);

  /** Before signing out: true when every photo is safe with her login. */
  async function finish() {
    const uid = ctx.account();
    if (!uid) return true;
    for (let i = 0; i < 60 && (busy || adding); i++) await new Promise((r) => setTimeout(r, 250));
    await sync();
    return board().photos.every((p) => !have.has(p.id) || have.get(p.id)!.up === uid);
  }
  return { render, sync, finish };
}
