// Reel Studio — the editor's brain. Pure functions only (no DOM), so the
// logic that decides "which clip, which moment, which text" is testable.

import type { Clip, Recipe, Segment, Variant } from './types';

const MIN_CUT = 0.35;

/* ------------------------------------------------------------------ */
/* Seeded randomness — the same seed always gives the same version.    */
/* ------------------------------------------------------------------ */

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const round2 = (n: number) => Math.round(n * 100) / 100;

/* ------------------------------------------------------------------ */
/* Rhythm — turn a trend into a list of cut durations.                 */
/* ------------------------------------------------------------------ */

/** Convert boundary times (absolute) into durations that fill [0, length]. */
export function boundariesToCuts(boundaries: number[], length: number): number[] {
  const inside = boundaries
    .filter((b) => b > MIN_CUT && b < length - MIN_CUT)
    .sort((a, b) => a - b);
  const cuts: number[] = [];
  let prev = 0;
  for (const b of inside) {
    if (b - prev < MIN_CUT) continue;
    cuts.push(round2(b - prev));
    prev = b;
  }
  const tail = length - prev;
  if (tail < MIN_CUT && cuts.length) cuts[cuts.length - 1] = round2(cuts[cuts.length - 1] + tail);
  else cuts.push(round2(tail));
  return cuts;
}

export function cutsFromRecipe(r: Recipe): number[] {
  const length = Math.max(1, r.length);
  if (r.rhythm === 'custom' && r.cuts.length) return r.cuts.slice();
  if (r.rhythm === 'trend' && r.sceneCuts.length) {
    const rel = r.sceneCuts.map((t) => t - r.audioOffset);
    return boundariesToCuts(rel, length);
  }
  if (r.rhythm === 'beat' && r.beats.length) {
    const n = Math.max(1, Math.round(r.beatsPerCut));
    const rel = r.beats.map((t) => t - r.audioOffset).filter((t) => t > 0);
    // Cut on every n-th beat, so the first change lands on a downbeat.
    const picked = rel.filter((_, i) => (i + 1) % n === 0);
    return boundariesToCuts(picked, length);
  }
  const count = Math.max(1, Math.round(r.evenCount));
  const each = length / count;
  return Array.from({ length: count }, (_, i) =>
    i === count - 1 ? round2(length - round2(each) * (count - 1)) : round2(each),
  );
}

export function parseCuts(text: string): number[] {
  return text
    .split(/[\s,;]+/)
    .map((s) => parseFloat(s))
    .filter((n) => Number.isFinite(n) && n >= 0.1)
    .map(round2);
}

/* ------------------------------------------------------------------ */
/* Choosing the moment inside a clip.                                  */
/* ------------------------------------------------------------------ */

interface Window {
  start: number;
  score: number;
}

/**
 * Rank every possible window of `dur` seconds inside a clip by how much is
 * happening in it. Raw footage usually starts with a dead second (you
 * pressing record, walking into frame), so the edges are penalised.
 */
export function rankWindows(clip: Clip, dur: number): Window[] {
  const usable = clip.duration - 0.05;
  if (usable <= dur) return [{ start: 0, score: 0 }];

  const edge = Math.min(0.6, (usable - dur) / 2);
  const lo = edge;
  const hi = usable - dur - edge;
  const stride = 0.25;
  const out: Window[] = [];

  for (let s = lo; s <= hi + 1e-6; s += stride) {
    let score = 0;
    if (clip.motion.length) {
      const a = Math.floor(s / clip.step);
      const b = Math.max(a + 1, Math.ceil((s + dur) / clip.step));
      let m = 0;
      let l = 0;
      let n = 0;
      const lead = a + Math.max(1, Math.round((b - a) * 0.3));
      for (let i = a; i < b && i < clip.motion.length; i++) {
        // The opening of a cut counts double: it is what the eye lands on.
        const w = i < lead ? 2 : 1;
        m += clip.motion[i] * w;
        l += (clip.luma[i] ?? 128) * w;
        n += w;
      }
      if (n) {
        m /= n;
        l /= n;
        score = m;
        if (l < 28) score *= 0.35; // too dark to read on a phone
        else if (l > 238) score *= 0.6; // blown out
      }
    }
    out.push({ start: round2(s), score });
  }
  if (!out.length) out.push({ start: round2(Math.max(0, (usable - dur) / 2)), score: 0 });
  return out.sort((x, y) => y.score - x.score);
}

/** Pick distinct strong windows (they do not overlap much). */
export function strongWindows(clip: Clip, dur: number, howMany = 4): number[] {
  const ranked = rankWindows(clip, dur);
  const picked: number[] = [];
  for (const w of ranked) {
    if (picked.every((p) => Math.abs(p - w.start) >= dur * 0.6)) picked.push(w.start);
    if (picked.length >= howMany) break;
  }
  return picked.length ? picked : [0];
}

/* ------------------------------------------------------------------ */
/* Building the versions.                                              */
/* ------------------------------------------------------------------ */

export interface BuildInput {
  clips: Clip[];
  cuts: number[];
  textOptions: string[];
  count: number;
  seed: number;
  /** Versions to keep as they are (locked by Allaia). */
  keep?: Variant[];
}

let uid = 0;
export const newId = (p = 'id') => `${p}-${Date.now().toString(36)}-${(uid++).toString(36)}`;

/**
 * The rules, in order of importance:
 * 1. Every version opens on a different hook (starred clips first, then the
 *    liveliest clips) — the first second is what stops the scroll.
 * 2. Hook + text pairs never repeat while there are combinations left.
 * 3. The body cuts are a different mix in each version, and a clip is never
 *    used twice in one reel unless there is not enough footage.
 * 4. Inside each clip, the studio uses its strongest moment, not second zero.
 */
export interface PlanContext {
  clips: Clip[];
  hooks: Clip[];
  texts: string[];
  cuts: number[];
}

export function planContext(input: Pick<BuildInput, 'clips' | 'cuts' | 'textOptions'>): PlanContext | null {
  const clips = input.clips.filter((c) => c.enabled && c.duration > 0.2);
  if (!clips.length || !input.cuts.length) return null;
  const byScore = clips.slice().sort((a, b) => b.score - a.score);
  const starred = byScore.filter((c) => c.hook);
  return {
    clips,
    hooks: starred.length ? starred : byScore,
    texts: input.textOptions.length ? input.textOptions : [''],
    cuts: input.cuts,
  };
}

/** Build one version around a given hook clip. */
export function buildOne(ctx: PlanContext, index: number, seed: number, hook: Clip, text: string): Variant {
  const { clips, cuts } = ctx;
  const rand = rng(seed);
  const segments: Segment[] = [];
  const uses = new Map<string, number>();
  const take = (clip: Clip, dur: number, isHook: boolean) => {
    const n = uses.get(clip.id) ?? 0;
    uses.set(clip.id, n + 1);
    const options = strongWindows(clip, dur, 4);
    // Hooks get the single strongest moment; body cuts vary between the top few.
    const start = isHook && n === 0 ? options[0] : options[(n + Math.floor(rand() * options.length)) % options.length];
    segments.push({ clipId: clip.id, start, duration: dur });
  };

  take(hook, cuts[0], true);

  const others = shuffle(
    clips.filter((c) => c.id !== hook.id),
    rand,
  );
  // Rotate the pool per version so the mix (not just the order) changes.
  const rot = others.length ? (index * 2) % others.length : 0;
  const pool = others.slice(rot).concat(others.slice(0, rot));

  for (let i = 1; i < cuts.length; i++) {
    const dur = cuts[i];
    const fresh = pool.filter((c) => !uses.has(c.id));
    const prefer = (list: Clip[]) => list.find((c) => c.duration >= dur) ?? list[0];
    let next = fresh.length ? prefer(fresh) : undefined;
    if (!next) {
      // Out of footage: reuse the least-used clip, never the one just shown.
      const prevId = segments[segments.length - 1].clipId;
      const candidates = clips
        .filter((c) => c.id !== prevId || clips.length === 1)
        .sort((a, b) => (uses.get(a.id) ?? 0) - (uses.get(b.id) ?? 0) || rand() - 0.5);
      next = prefer(candidates);
    }
    take(next, dur, false);
  }

  return { id: newId('v'), index, seed, segments, text, locked: false };
}

export function buildVariants(input: BuildInput): Variant[] {
  const ctx = planContext(input);
  if (!ctx) return [];
  const { hooks, texts } = ctx;
  const keep = (input.keep ?? []).filter((v) => v.locked);
  const out: Variant[] = [];
  for (let v = 0; v < input.count; v++) {
    const kept = keep.find((k) => k.index === v);
    if (kept) {
      out.push(kept);
      continue;
    }
    const hook = hooks[v % hooks.length];
    // Walk hook × text combinations diagonally so pairs do not repeat early.
    const textIdx = (v + Math.floor(v / hooks.length)) % texts.length;
    out.push(buildOne(ctx, v, (input.seed + v * 9973) >>> 0, hook, texts[textIdx]));
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Text over time.                                                     */
/* ------------------------------------------------------------------ */

export function splitTextOptions(raw: string): string[] {
  return raw
    .replace(/\r/g, '')
    .split(/\n\s*\n/)
    .map((b) =>
      b
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .join('\n'),
    )
    .filter(Boolean);
}

/** Which lines are on screen during segment `i`. */
export function linesForSegment(text: string, mode: Recipe['textMode'], i: number): string[] {
  const lines = text.split('\n').filter(Boolean);
  if (!lines.length) return [];
  if (mode === 'whole') return lines;
  if (mode === 'perCut') return [lines[Math.min(i, lines.length - 1)]];
  return lines.slice(0, Math.min(i + 1, lines.length));
}

/** Find the segment playing at reel time t. */
export function segmentAt(segments: Segment[], t: number): { i: number; local: number } {
  let acc = 0;
  for (let i = 0; i < segments.length; i++) {
    const d = segments[i].duration;
    if (t < acc + d || i === segments.length - 1) return { i, local: Math.max(0, t - acc) };
    acc += d;
  }
  return { i: 0, local: 0 };
}

export const totalDuration = (segments: Segment[]) => segments.reduce((s, x) => s + x.duration, 0);
