// Reel Studio — the UI controller.

import { zipSync } from 'fflate';
import type { Clip, Variant } from './types';
import { analyseClip, decodeAudio, detectBeats, detectSceneCuts, firstSound, loadClip, makeThumb, seek, waitFor } from './media';
import {
  buildOne,
  buildVariants,
  cutsFromRecipe,
  linesForSegment,
  parseCuts,
  planContext,
  round2,
  splitTextOptions,
  strongWindows,
  totalDuration,
} from './plan';
import { OUT_W, drawFrame, drawText, loadFonts } from './compose';
import { Player } from './preview';
import { exportSupport, renderVariant } from './exporter';
import { blankRecipe, deleteRecipe, lastRecipe, listRecipes, saveRecipe } from './store';

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */

interface ExportState {
  sig: string;
  status: 'rendering' | 'done' | 'error';
  progress: number;
  blob?: Blob;
  url?: string;
  error?: string;
}

const S = {
  clips: [] as Clip[],
  recipe: blankRecipe(),
  audio: null as AudioBuffer | null,
  variants: [] as Variant[],
  sel: 0,
  seed: (Math.random() * 1e9) >>> 0,
  made: false,
  exports: new Map<string, ExportState>(),
  abort: null as AbortController | null,
  analysing: 0,
  analysis: Promise.resolve() as Promise<void>,
  canExport: true,
};

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
let player: Player;

const clipMap = () => new Map(S.clips.map((c) => [c.id, c]));
const fmt = (n: number) => `${n.toFixed(1)}s`;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'reel';

function status(id: string, msg: string, error = false) {
  const el = $(id);
  el.textContent = msg;
  el.classList.toggle('hidden', !msg);
  el.classList.toggle('is-error', error);
}

/* ------------------------------------------------------------------ */
/* 01 Footage                                                          */
/* ------------------------------------------------------------------ */

async function addClips(files: FileList | File[]) {
  const list = Array.from(files).filter((f) => f.type.startsWith('video/') || /\.(mov|mp4|m4v|webm|mkv)$/i.test(f.name));
  if (!list.length) return;
  const failed: string[] = [];
  for (const file of list) {
    try {
      const clip = await loadClip(file);
      S.clips.push(clip);
      renderClips();
      queueAnalysis(clip);
    } catch {
      failed.push(file.name);
    }
  }
  if (failed.length) {
    status('make-status', `Could not read ${failed.join(', ')}. This browser may not support that format — try exporting it as .mp4 or .mov (H.264).`, true);
  }
  updateMakeButton();
}

function queueAnalysis(clip: Clip) {
  S.analysing++;
  updateMakeButton();
  S.analysis = S.analysis.then(async () => {
    try {
      await analyseClip(clip);
      const best = strongWindows(clip, Math.min(1.2, clip.duration))[0] ?? 0;
      clip.thumb = await makeThumb(clip, best + Math.min(0.5, clip.duration / 2));
    } catch {
      clip.analysed = true; // still usable, just without smart moments
      clip.thumb ??= await makeThumb(clip).catch(() => null);
    }
    S.analysing--;
    renderClips();
    updateMakeButton();
    if (S.made && S.analysing === 0) regenerate();
  });
}

function renderClips() {
  const ul = $('clips');
  ul.innerHTML = '';
  for (const c of S.clips) {
    const li = document.createElement('li');
    li.className = `rs-clip${c.enabled ? '' : ' is-off'}${c.hook ? ' is-hook' : ''}`;
    li.innerHTML = `
      ${c.thumb ? `<img src="${c.thumb}" alt="" />` : `<span class="pending">${c.analysed ? '' : 'Reading…'}</span>`}
      <div class="tools">
        <button type="button" class="star" aria-pressed="${c.hook}" title="Use as a hook" aria-label="Use ${esc(c.name)} as a hook">
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6-4.9-4.5 6.6-.8z"/></svg>
        </button>
        <button type="button" class="eye" aria-pressed="${!c.enabled}" title="${c.enabled ? 'Leave out of this batch' : 'Use in this batch'}" aria-label="Toggle ${esc(c.name)}">
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">${
            c.enabled
              ? '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
              : '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/>'
          }</svg>
        </button>
        <button type="button" class="x" title="Remove" aria-label="Remove ${esc(c.name)}">
          <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
      <div class="meta">
        <b>${esc(c.name)}</b>${fmt(c.duration)}${c.width && c.height < c.width ? ' · landscape' : ''}
        <div class="bar" title="How much is happening in this clip"><i style="width:${c.analysed ? Math.max(6, c.score * 100) : 0}%"></i></div>
      </div>`;
    li.querySelector('.star')!.addEventListener('click', () => {
      c.hook = !c.hook;
      renderClips();
      if (S.made) regenerate();
    });
    li.querySelector('.eye')!.addEventListener('click', () => {
      c.enabled = !c.enabled;
      renderClips();
      if (S.made) regenerate();
    });
    li.querySelector('.x')!.addEventListener('click', () => {
      S.clips = S.clips.filter((x) => x !== c);
      S.variants.forEach((v) => {
        if (v.segments.some((s) => s.clipId === c.id)) v.locked = false;
      });
      URL.revokeObjectURL(c.url);
      renderClips();
      updateMakeButton();
      if (S.made) regenerate();
    });
    ul.appendChild(li);
  }
  renderClipsCountOnly();
  $('clips-hint').classList.toggle('hidden', !S.clips.length);
}

/* ------------------------------------------------------------------ */
/* 02 The trend                                                        */
/* ------------------------------------------------------------------ */

let saveTimer = 0;
function persist() {
  clearTimeout(saveTimer);
  $('save-state').textContent = 'Saving…';
  saveTimer = window.setTimeout(() => {
    saveRecipe(S.recipe);
    $('save-state').textContent = 'Saved on this device';
    renderTrendSelect();
  }, 400);
}

function currentCuts(): number[] {
  return cutsFromRecipe(S.recipe);
}

function renderTrendSelect() {
  const sel = $<HTMLSelectElement>('trend-select');
  const list = listRecipes();
  if (!list.some((r) => r.id === S.recipe.id)) list.unshift(S.recipe);
  sel.innerHTML = list.map((r) => `<option value="${r.id}">${esc(r.name || 'Untitled trend')}</option>`).join('');
  sel.value = S.recipe.id;
}

function renderTrend() {
  const r = S.recipe;
  $<HTMLInputElement>('trend-name').value = r.name;
  $<HTMLInputElement>('length').value = String(r.length);
  $<HTMLInputElement>('audio-offset').value = String(r.audioOffset);
  $<HTMLInputElement>('even-count').value = String(r.evenCount);
  $<HTMLSelectElement>('beats-per-cut').value = String(r.beatsPerCut);
  $<HTMLTextAreaElement>('texts').value = r.textOptions.join('\n\n');
  $<HTMLInputElement>('text-y').value = String(r.textY);
  $<HTMLInputElement>('text-size').value = String(r.textSize);
  renderTrendSelect();
  renderSegs();
  renderTimeline();
  renderRefStatus();
}

function renderSegs() {
  const r = S.recipe as unknown as Record<string, string>;
  document.querySelectorAll<HTMLElement>('.rs-seg').forEach((seg) => {
    const key = seg.dataset.key!;
    seg.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      b.setAttribute('aria-pressed', String(r[key] === b.dataset.v));
      if (key === 'rhythm') {
        b.disabled =
          (b.dataset.v === 'trend' && !S.recipe.sceneCuts.length) || (b.dataset.v === 'beat' && !S.recipe.beats.length);
        b.title = b.disabled ? 'Drop the trending reel first' : '';
      }
    });
  });
  document.querySelectorAll<HTMLElement>('[data-show]').forEach((el) => {
    el.classList.toggle('is-shown', el.dataset.show === S.recipe.rhythm);
  });
}

function renderTimeline() {
  const cuts = currentCuts();
  const total = cuts.reduce((a, b) => a + b, 0);
  $('timeline').innerHTML = cuts
    .map((d, i) => `<i style="flex:${d}" title="${i === 0 ? 'Hook' : `Cut ${i + 1}`} · ${fmt(d)}">${d >= 0.6 ? (i === 0 ? 'Hook' : d.toFixed(1)) : ''}</i>`)
    .join('');
  const field = $<HTMLInputElement>('cuts');
  if (document.activeElement !== field) field.value = cuts.map((c) => c.toFixed(2)).join(', ');
  $('cut-summary').textContent = `· ${cuts.length} clips · ${fmt(total)}`;
}

function renderRefStatus(extra = '') {
  const r = S.recipe;
  const bits: string[] = [];
  if (r.sceneCuts.length) bits.push(`${r.sceneCuts.length} cuts in the trend`);
  if (r.beats.length) bits.push(`~${Math.round(60 / median(diffs(r.beats)))} BPM`);
  if (!bits.length && !extra) return status('ref-status', '');
  let msg = bits.join(' · ');
  if (S.audio) msg += ' · audio loaded for preview';
  else if (r.beats.length) msg += ' · timing saved. Drop the audio again to hear it in preview.';
  status('ref-status', extra || msg);
}

const diffs = (a: number[]) => a.slice(1).map((x, i) => x - a[i]);
const median = (a: number[]) => (a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] : 0.5);

async function handleReference(file: File) {
  const isVideo = file.type.startsWith('video/') || /\.(mov|mp4|m4v|webm)$/i.test(file.name);
  status('ref-status', isVideo ? 'Reading the trend: finding its cuts and its beat…' : 'Reading the audio…');
  const r = S.recipe;
  try {
    let refDuration = 0;
    if (isVideo) {
      try {
        const sc = await detectSceneCuts(file, (p) => status('ref-status', `Finding the trend's cuts… ${Math.round(p * 100)}%`));
        r.sceneCuts = sc.cuts;
        refDuration = sc.duration;
      } catch {
        r.sceneCuts = [];
      }
    } else {
      r.sceneCuts = [];
    }
    try {
      S.audio = await decodeAudio(file);
      r.beats = detectBeats(S.audio).beats;
      r.audioOffset = firstSound(S.audio);
      refDuration = Math.max(refDuration, S.audio.duration);
    } catch (e) {
      S.audio = null;
      r.beats = [];
      if (!isVideo) throw e;
    }
    if (r.name === 'New trend' || !r.name) r.name = file.name.replace(/\.[^.]+$/, '');
    // Reels from the feed are short; screen recordings often run long. Cap at 15s by default.
    r.length = round2(Math.max(1, Math.min(15, refDuration - r.audioOffset)));
    r.rhythm = r.sceneCuts.length >= 1 ? 'trend' : r.beats.length ? 'beat' : 'even';
    renderTrend();
    persist();
    onTrendChange('cuts');
    if (!r.sceneCuts.length && isVideo) renderRefStatus("No hard cuts found in that recording, so the studio will cut on the beat. If it's one continuous shot, try Even cuts.");
  } catch (e) {
    status('ref-status', (e as Error).message || 'Could not read that file.', true);
  }
}

/** kind: 'cuts' rebuilds versions, 'text' swaps text, 'look' only redraws. */
function onTrendChange(kind: 'cuts' | 'text' | 'look') {
  renderSegs();
  renderTimeline();
  persist();
  if (!S.made) return;
  if (kind === 'look') {
    refreshPreview();
    renderVariants();
  } else {
    regenerate();
  }
}

/* ------------------------------------------------------------------ */
/* 03 Versions                                                         */
/* ------------------------------------------------------------------ */

function updateMakeButton() {
  const ready = S.clips.some((c) => c.enabled);
  $<HTMLButtonElement>('make').disabled = !ready;
  $<HTMLButtonElement>('shuffle').disabled = !S.made;
  $('make').textContent = S.analysing ? `Reading footage… (${S.analysing})` : S.made ? 'Remake versions' : 'Make versions';
  renderClipsCountOnly();
}

function renderClipsCountOnly() {
  const on = S.clips.filter((c) => c.enabled).length;
  const hooks = S.clips.filter((c) => c.hook && c.enabled).length;
  $('clip-count').textContent = S.clips.length
    ? `${on} clip${on === 1 ? '' : 's'}${hooks ? ` · ${hooks} hook${hooks === 1 ? '' : 's'}` : ''}${S.analysing ? ` · reading ${S.analysing}…` : ''}`
    : '';
}

async function make() {
  status('make-status', S.analysing ? 'Finishing reading your footage first…' : '');
  await S.analysis;
  S.made = true;
  regenerate();
  status('make-status', '');
  $('stage').classList.remove('hidden');
  $('export-bar').classList.toggle('hidden', !S.canExport);
  if (window.matchMedia('(max-width: 1023px)').matches) $('h-versions').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function regenerate() {
  const count = Math.max(1, Math.min(24, parseInt($<HTMLInputElement>('count').value) || 6));
  const next = buildVariants({
    clips: S.clips,
    cuts: currentCuts(),
    textOptions: S.recipe.textOptions,
    count,
    seed: S.seed,
    keep: S.variants,
  });
  // Keep ids (and finished exports) for versions that did not change.
  next.forEach((v, i) => {
    const old = S.variants[i];
    if (old && !v.locked && JSON.stringify(old.segments) === JSON.stringify(v.segments) && old.text === v.text) next[i] = old;
  });
  S.variants = next;
  S.sel = Math.min(S.sel, Math.max(0, next.length - 1));
  updateMakeButton();
  if (!next.length) {
    status('make-status', S.clips.some((c) => c.enabled) ? 'Set a timeline first.' : 'Add some footage first.', true);
  }
  renderVariants();
  select(S.sel);
}

function sig(v: Variant) {
  const r = S.recipe;
  const withAudio = $<HTMLInputElement>('with-audio').checked && !!S.audio;
  return JSON.stringify([v.segments, v.text, r.textMode, r.textStyle, r.textY, r.textSize, r.fit, withAudio, withAudio ? r.audioOffset : 0]);
}

/**
 * Finished files are keyed by version + every setting that changes the
 * pixels or the audio. Change a setting and the card asks for a new export;
 * change it back and the earlier file is still there.
 */
const exportKey = (v: Variant) => `${v.id}|${sig(v)}`;

function exportFor(v: Variant): ExportState | undefined {
  return S.exports.get(exportKey(v));
}

function fileName(v: Variant) {
  return `${slug(S.recipe.name)}-v${String(v.index + 1).padStart(2, '0')}.mp4`;
}

function hookName(v: Variant) {
  return S.clips.find((c) => c.id === v.segments[0]?.clipId)?.name ?? '—';
}

function renderVariants() {
  const ol = $('variants');
  ol.innerHTML = '';
  const canShare = typeof navigator.canShare === 'function' && matchMedia('(pointer: coarse)').matches;
  S.variants.forEach((v, i) => {
    const e = exportFor(v);
    const li = document.createElement('li');
    li.className = 'rs-variant';
    li.setAttribute('aria-current', String(i === S.sel));
    li.tabIndex = 0;
    li.innerHTML = `
      <div class="poster">
        <canvas width="216" height="384"></canvas>
        ${v.locked ? '<span class="lock" title="Locked"><svg width="11" height="11" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 10V8a6 6 0 1 1 12 0v2h1v12H5V10zm2 0h8V8a4 4 0 1 0-8 0z"/></svg></span>' : ''}
        ${e?.status === 'rendering' ? `<div class="prog"><i style="width:${Math.round(e.progress * 100)}%"></i></div>` : ''}
      </div>
      <div class="label"><b>V${String(i + 1).padStart(2, '0')}</b><span title="Hook">${esc(hookName(v))}</span></div>
      <div class="actions">${
        e?.status === 'done'
          ? `<a href="${e.url}" download="${fileName(v)}">Save</a>${canShare ? '<button type="button" class="ghost share">Share</button>' : ''}`
          : e?.status === 'rendering'
            ? `<button type="button" class="ghost" disabled>${Math.round(e.progress * 100)}%</button>`
            : S.canExport
              ? `<button type="button" class="ghost export">${e?.status === 'error' ? 'Retry' : 'Export'}</button>`
              : ''
      }</div>`;
    li.addEventListener('click', (ev) => {
      if ((ev.target as HTMLElement).closest('a,button')) return;
      select(i);
    });
    li.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' && ev.target === li) select(i);
    });
    li.querySelector('.export')?.addEventListener('click', () => exportMany([v]));
    li.querySelector('.share')?.addEventListener('click', async () => {
      if (!e?.blob) return;
      const file = new File([e.blob], fileName(v), { type: 'video/mp4' });
      try {
        await navigator.share({ files: [file] });
      } catch {
        /* dismissed */
      }
    });
    ol.appendChild(li);
    queuePoster(v, li.querySelector('canvas')!);
  });
  const done = S.variants.filter((v) => exportFor(v)?.status === 'done').length;
  $<HTMLButtonElement>('zip').disabled = done === 0;
  $('zip').textContent = done ? `Download ${done === S.variants.length ? 'all' : done} (.zip)` : 'Download all (.zip)';
}

/* Posters ---------------------------------------------------------- */

let posterChain = Promise.resolve();
const posterVideo = document.createElement('video');
posterVideo.muted = true;
posterVideo.playsInline = true;
posterVideo.preload = 'auto';

function queuePoster(v: Variant, canvas: HTMLCanvasElement) {
  posterChain = posterChain.then(async () => {
    if (!canvas.isConnected) return;
    const seg = v.segments[0];
    const clip = S.clips.find((c) => c.id === seg?.clipId);
    const ctx = canvas.getContext('2d')!;
    const scale = canvas.width / OUT_W;
    let src: CanvasImageSource | null = null;
    if (clip) {
      try {
        if (posterVideo.src !== clip.url) {
          posterVideo.src = clip.url;
          await waitFor(posterVideo, 'loadedmetadata', 15000);
        }
        await seek(posterVideo, seg.start + Math.min(0.4, seg.duration / 2));
        src = posterVideo;
      } catch {
        /* draw without frame */
      }
    }
    drawFrame(ctx, src, S.recipe.fit, canvas.width, canvas.height);
    drawText(ctx, linesForSegment(v.text, S.recipe.textMode, 0), S.recipe.textStyle, S.recipe.textY, scale, S.recipe.textSize);
  });
}

/* Selection + preview ---------------------------------------------- */

function select(i: number) {
  const v = S.variants[i];
  S.sel = i;
  document.querySelectorAll('.rs-variant').forEach((el, j) => el.setAttribute('aria-current', String(j === i)));
  if (!v) return;
  $('sel-label').textContent = `Version ${String(i + 1).padStart(2, '0')}`;
  const ta = $<HTMLTextAreaElement>('sel-text');
  if (document.activeElement !== ta) ta.value = v.text;
  const lock = $('sel-lock');
  lock.setAttribute('aria-pressed', String(v.locked));
  lock.textContent = v.locked ? 'Locked' : 'Lock';
  const names = v.segments.map((s) => S.clips.find((c) => c.id === s.clipId)?.name ?? '?');
  $('sel-cuts').textContent = `Hook: ${names[0]} · then ${names.slice(1).join(' → ') || '—'} · ${fmt(totalDuration(v.segments))}`;
  player.load(v, S.recipe, clipMap(), S.audio);
}

function refreshPreview() {
  const v = S.variants[S.sel];
  if (v) player.update(v, S.recipe, S.audio);
}

function replaceSelected(nv: Variant) {
  const old = S.variants[S.sel];
  nv.index = old.index;
  nv.locked = old.locked;
  S.variants[S.sel] = nv;
  renderVariants();
  select(S.sel);
}

function nextHook() {
  const v = S.variants[S.sel];
  const ctx = planContext({ clips: S.clips, cuts: v ? v.segments.map((s) => s.duration) : [], textOptions: S.recipe.textOptions });
  if (!v || !ctx) return;
  const at = ctx.hooks.findIndex((c) => c.id === v.segments[0].clipId);
  // Walk every enabled clip, starred first, so "next hook" never dead-ends.
  const order = ctx.hooks.concat(ctx.clips.filter((c) => !ctx.hooks.includes(c)));
  const cur = at >= 0 ? at : order.findIndex((c) => c.id === v.segments[0].clipId);
  const hook = order[(cur + 1) % order.length];
  replaceSelected(buildOne(ctx, v.index, v.seed, hook, v.text));
}

function remix() {
  const v = S.variants[S.sel];
  const ctx = planContext({ clips: S.clips, cuts: v ? v.segments.map((s) => s.duration) : [], textOptions: S.recipe.textOptions });
  if (!v || !ctx) return;
  const hook = S.clips.find((c) => c.id === v.segments[0].clipId) ?? ctx.hooks[0];
  replaceSelected(buildOne(ctx, v.index, (Math.random() * 1e9) >>> 0, hook, v.text));
}

/* Export ------------------------------------------------------------ */

async function exportMany(list: Variant[]) {
  if (S.abort) return;
  const abort = new AbortController();
  S.abort = abort;
  $('cancel').classList.remove('hidden');
  $<HTMLButtonElement>('export-all').disabled = true;
  const withAudio = $<HTMLInputElement>('with-audio').checked;
  const todo = list.filter((v) => exportFor(v)?.status !== 'done');
  let n = 0;
  let failed = 0;
  let noAudio = 0;
  for (const v of todo) {
    if (abort.signal.aborted) break;
    n++;
    const key = exportKey(v);
    const state: ExportState = { sig: sig(v), status: 'rendering', progress: 0 };
    S.exports.set(key, state);
    renderVariants();
    status('export-status', `Rendering version ${v.index + 1} (${n} of ${todo.length})…`);
    const t0 = performance.now();
    let lastPaint = 0;
    try {
      const { blob, hasAudio } = await renderVariant(v, clipMap(), S.recipe, {
        withAudio,
        audio: S.audio,
        signal: abort.signal,
        onProgress: (p) => {
          state.progress = p;
          const now = performance.now();
          if (now - lastPaint > 120) {
            lastPaint = now;
            const bar = document.querySelectorAll('.rs-variant')[S.variants.indexOf(v)]?.querySelector<HTMLElement>('.prog i');
            if (bar) bar.style.width = `${Math.round(p * 100)}%`;
            const btn = document.querySelectorAll('.rs-variant')[S.variants.indexOf(v)]?.querySelector<HTMLElement>('.actions button');
            if (btn) btn.textContent = `${Math.round(p * 100)}%`;
          }
        },
      });
      state.status = 'done';
      state.blob = blob;
      state.url = URL.createObjectURL(blob);
      if (withAudio && S.audio && !hasAudio) noAudio++;
      console.info(`[reel-studio] v${v.index + 1}: ${(blob.size / 1e6).toFixed(1)} MB in ${((performance.now() - t0) / 1000).toFixed(1)}s`);
    } catch (e) {
      if ((e as Error).name === 'AbortError') {
        S.exports.delete(key);
      } else {
        failed++;
        state.status = 'error';
        state.error = (e as Error).message;
        console.error('[reel-studio] export failed', e);
      }
    }
    renderVariants();
  }
  S.abort = null;
  $('cancel').classList.add('hidden');
  $<HTMLButtonElement>('export-all').disabled = false;
  if (abort.signal.aborted) status('export-status', 'Stopped. Finished versions are kept.');
  else if (failed) {
    const firstErr = todo.map((v) => exportFor(v)).find((e) => e?.status === 'error')?.error ?? '';
    status('export-status', `${failed} version${failed === 1 ? '' : 's'} failed to render. ${firstErr}`, true);
  } else if (noAudio)
    status('export-status', 'Done, but this browser could not encode the audio, so the files are silent. Add the trending sound in Instagram (that is the better route anyway).', true);
  else
    status(
      'export-status',
      withAudio && S.audio
        ? 'Done. Save them, then post.'
        : 'Done. Save them, then in Instagram tap the audio button and pick the trending sound.',
    );
}

function downloadZip() {
  const files: Record<string, [Uint8Array, { level: 0 }]> = {};
  const done = S.variants.map((v) => [v, exportFor(v)] as const).filter(([, e]) => e?.status === 'done');
  if (!done.length) return;
  status('export-status', 'Packing the zip…');
  Promise.all(
    done.map(async ([v, e]) => {
      files[fileName(v)] = [new Uint8Array(await e!.blob!.arrayBuffer()), { level: 0 }];
    }),
  ).then(() => {
    const zip = zipSync(files);
    const url = URL.createObjectURL(new Blob([zip], { type: 'application/zip' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug(S.recipe.name)}-${done.length}-versions.zip`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    status('export-status', `Zipped ${done.length} version${done.length === 1 ? '' : 's'}.`);
  });
}

/* ------------------------------------------------------------------ */
/* Wiring                                                              */
/* ------------------------------------------------------------------ */

function bindDrop(zoneId: string, inputId: string, onFiles: (f: FileList) => void) {
  const zone = $(zoneId);
  const input = $<HTMLInputElement>(inputId);
  input.addEventListener('change', () => {
    if (input.files?.length) onFiles(input.files);
    input.value = '';
  });
  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.classList.add('is-over');
  });
  zone.addEventListener('dragleave', () => zone.classList.remove('is-over'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('is-over');
    if (e.dataTransfer?.files.length) onFiles(e.dataTransfer.files);
  });
}

function bindTrend() {
  const r = () => S.recipe;
  $<HTMLInputElement>('trend-name').addEventListener('input', (e) => {
    r().name = (e.target as HTMLInputElement).value;
    persist();
  });
  const num = (id: string, key: 'length' | 'audioOffset' | 'evenCount', kind: 'cuts' = 'cuts') =>
    $<HTMLInputElement>(id).addEventListener('change', (e) => {
      const val = parseFloat((e.target as HTMLInputElement).value);
      if (!Number.isFinite(val)) return;
      r()[key] = key === 'evenCount' ? Math.max(1, Math.round(val)) : Math.max(0, val);
      if (key === 'length') r().length = Math.max(1, val);
      if (r().rhythm === 'custom' && key === 'length') r().rhythm = r().sceneCuts.length ? 'trend' : r().beats.length ? 'beat' : 'even';
      onTrendChange(kind);
      if (key === 'audioOffset') renderRefStatus();
    });
  num('length', 'length');
  num('audio-offset', 'audioOffset');
  num('even-count', 'evenCount');
  $<HTMLSelectElement>('beats-per-cut').addEventListener('change', (e) => {
    r().beatsPerCut = parseInt((e.target as HTMLSelectElement).value) || 2;
    onTrendChange('cuts');
  });
  $<HTMLInputElement>('cuts').addEventListener('change', (e) => {
    const cuts = parseCuts((e.target as HTMLInputElement).value);
    if (!cuts.length) return renderTimeline();
    r().cuts = cuts;
    r().rhythm = 'custom';
    r().length = round2(cuts.reduce((a, b) => a + b, 0));
    $<HTMLInputElement>('length').value = String(r().length);
    onTrendChange('cuts');
  });
  let textTimer = 0;
  $<HTMLTextAreaElement>('texts').addEventListener('input', (e) => {
    r().textOptions = splitTextOptions((e.target as HTMLTextAreaElement).value);
    clearTimeout(textTimer);
    textTimer = window.setTimeout(() => onTrendChange('text'), 350);
  });
  $<HTMLInputElement>('text-y').addEventListener('input', (e) => {
    r().textY = parseFloat((e.target as HTMLInputElement).value);
    refreshPreview();
  });
  $<HTMLInputElement>('text-y').addEventListener('change', () => onTrendChange('look'));
  $<HTMLInputElement>('text-size').addEventListener('input', (e) => {
    r().textSize = parseFloat((e.target as HTMLInputElement).value);
    refreshPreview();
  });
  $<HTMLInputElement>('text-size').addEventListener('change', () => onTrendChange('look'));

  document.querySelectorAll<HTMLElement>('.rs-seg').forEach((seg) => {
    seg.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b || b.disabled) return;
      const key = seg.dataset.key as 'rhythm' | 'textMode' | 'textStyle' | 'fit';
      if (key === 'rhythm' && b.dataset.v === 'custom' && !r().cuts.length) r().cuts = currentCuts();
      (r() as unknown as Record<string, string>)[key] = b.dataset.v!;
      onTrendChange(key === 'rhythm' ? 'cuts' : 'look');
    });
  });

  $<HTMLSelectElement>('trend-select').addEventListener('change', (e) => {
    const id = (e.target as HTMLSelectElement).value;
    const found = listRecipes().find((x) => x.id === id);
    if (!found) return;
    S.recipe = found;
    S.audio = null;
    saveRecipe(found);
    renderTrend();
    onTrendChange('cuts');
  });
  $('trend-new').addEventListener('click', () => {
    S.recipe = blankRecipe();
    S.audio = null;
    renderTrend();
    persist();
    onTrendChange('cuts');
  });
  $('trend-delete').addEventListener('click', () => {
    if (!confirm(`Delete the saved trend “${S.recipe.name}”?`)) return;
    deleteRecipe(S.recipe.id);
    S.recipe = listRecipes()[0] ?? blankRecipe();
    S.audio = null;
    renderTrend();
    onTrendChange('cuts');
  });
}

function bindVersions() {
  $('make').addEventListener('click', make);
  $('shuffle').addEventListener('click', () => {
    S.seed = (Math.random() * 1e9) >>> 0;
    regenerate();
  });
  $<HTMLInputElement>('count').addEventListener('change', () => S.made && regenerate());

  $('play').addEventListener('click', () => player.toggle());
  player.onState = (playing) => {
    $('play').classList.toggle('is-playing', playing);
    $('play-icon').setAttribute('d', playing ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5v14l11-7z');
    $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play');
  };
  player.onTime = (t, total) => {
    $<HTMLInputElement>('scrub').value = String(Math.round((t / Math.max(total, 0.01)) * 1000));
    $('time').textContent = `${t.toFixed(1)} / ${total.toFixed(1)}s`;
  };
  $<HTMLInputElement>('scrub').addEventListener('input', (e) => {
    player.pause();
    player.still((parseInt((e.target as HTMLInputElement).value) / 1000) * player.total);
  });
  $<HTMLInputElement>('safe').addEventListener('change', (e) => player.setSafe((e.target as HTMLInputElement).checked));

  $('sel-hook').addEventListener('click', nextHook);
  $('sel-shuffle').addEventListener('click', remix);
  $('sel-lock').addEventListener('click', () => {
    const v = S.variants[S.sel];
    if (!v) return;
    v.locked = !v.locked;
    renderVariants();
    select(S.sel);
  });
  $<HTMLTextAreaElement>('sel-text').addEventListener('input', (e) => {
    const v = S.variants[S.sel];
    if (!v) return;
    v.text = (e.target as HTMLTextAreaElement).value;
    v.locked = true; // hand-written text is never overwritten by a remake
    $('sel-lock').setAttribute('aria-pressed', 'true');
    $('sel-lock').textContent = 'Locked';
    refreshPreview();
  });
  $<HTMLTextAreaElement>('sel-text').addEventListener('change', () => renderVariants());

  $('export-all').addEventListener('click', () => exportMany(S.variants));
  $('cancel').addEventListener('click', () => S.abort?.abort());
  $('zip').addEventListener('click', downloadZip);
  $<HTMLInputElement>('with-audio').addEventListener('change', (e) => {
    const on = (e.target as HTMLInputElement).checked;
    if (on && !S.audio) status('export-status', 'Drop the trending reel (or its audio) in step 02 first — there is no audio loaded to put in the file.', true);
    else status('export-status', '');
    renderVariants();
  });

  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || !S.made) return;
    const t = e.target as HTMLElement;
    if (t.closest('input,textarea,select,button,a,[contenteditable]')) return;
    e.preventDefault();
    player.toggle();
  });
}

export async function start() {
  player = new Player($<HTMLCanvasElement>('preview'), 0.5);
  S.recipe = lastRecipe() ?? listRecipes()[0] ?? blankRecipe();

  bindDrop('drop-clips', 'in-clips', addClips);
  bindDrop('drop-ref', 'in-ref', (f) => f[0] && handleReference(f[0]));
  bindTrend();
  bindVersions();
  renderTrend();
  renderClips();
  updateMakeButton();

  window.addEventListener('beforeunload', (e) => {
    if (S.clips.length) {
      e.preventDefault(); // footage lives only in this tab
    }
  });

  loadFonts().then(() => {
    refreshPreview();
    if (S.made) renderVariants();
  });

  const support = await exportSupport().catch(() => ({ ok: false, reason: 'Video export is not available in this browser.' }));
  S.canExport = support.ok;
  if (!support.ok) {
    $('rs-unsupported').classList.remove('hidden');
    $('rs-unsupported').querySelector('p')!.textContent = `${support.reason} You can still plan and preview here.`;
  }
}
