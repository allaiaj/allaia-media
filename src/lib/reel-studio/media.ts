// Reel Studio — reading footage. Metadata, thumbnails, motion analysis,
// audio decoding, beat detection, and cut detection on a trend reference.

import { ALL_FORMATS, BlobSource, CanvasSink, Input } from 'mediabunny';
import type { Clip } from './types';
import { newId } from './plan';

/* ------------------------------------------------------------------ */
/* <video> helpers                                                     */
/* ------------------------------------------------------------------ */

export function waitFor(el: HTMLMediaElement, event: string, timeout = 8000): Promise<void> {
  return new Promise((resolve, reject) => {
    const done = () => {
      clearTimeout(timer);
      el.removeEventListener(event, done);
      el.removeEventListener('error', fail);
      resolve();
    };
    const fail = () => {
      clearTimeout(timer);
      el.removeEventListener(event, done);
      el.removeEventListener('error', fail);
      reject(new Error('This file could not be read by the browser.'));
    };
    const timer = setTimeout(() => {
      el.removeEventListener(event, done);
      el.removeEventListener('error', fail);
      reject(new Error(`Timed out waiting for ${event}.`));
    }, timeout);
    el.addEventListener(event, done);
    el.addEventListener('error', fail);
  });
}

export async function seek(video: HTMLVideoElement, t: number) {
  const target = Math.max(0, Math.min(t, (video.duration || t) - 0.02));
  if (Math.abs(video.currentTime - target) < 0.004 && video.readyState >= 2) return;
  const p = waitFor(video, 'seeked');
  const frame = nextFrame(video);
  video.currentTime = target;
  await p;
  // 'seeked' can fire before the new frame is actually presented (paused,
  // off-DOM videos in Chromium), which would draw the old frame. Wait for it.
  await frame;
}

function nextFrame(video: HTMLVideoElement): Promise<void> {
  const v = video as HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number };
  if (typeof v.requestVideoFrameCallback !== 'function') return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, 250);
    v.requestVideoFrameCallback!(() => {
      clearTimeout(timer);
      resolve();
    });
  });
}

function makeVideo(url: string) {
  const v = document.createElement('video');
  v.muted = true;
  v.playsInline = true;
  v.preload = 'auto';
  v.crossOrigin = 'anonymous';
  v.src = url;
  return v;
}

/* ------------------------------------------------------------------ */
/* Clip import                                                         */
/* ------------------------------------------------------------------ */

export async function loadClip(file: File): Promise<Clip> {
  const url = URL.createObjectURL(file);
  const v = makeVideo(url);
  try {
    if (v.readyState < 1) await waitFor(v, 'loadedmetadata', 15000);
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
  const clip: Clip = {
    id: newId('c'),
    file,
    name: file.name.replace(/\.[^.]+$/, ''),
    url,
    duration: Number.isFinite(v.duration) ? v.duration : 0,
    width: v.videoWidth,
    height: v.videoHeight,
    thumb: null,
    motion: [],
    luma: [],
    step: 0.25,
    score: 0,
    analysed: false,
    hook: false,
    enabled: true,
  };
  v.removeAttribute('src');
  v.load();
  return clip;
}

/* ------------------------------------------------------------------ */
/* Frame sampling — mediabunny (fast, decodes sequentially) with a     */
/* <video> seek fallback for anything WebCodecs cannot decode.         */
/* ------------------------------------------------------------------ */

type Sample = (canvas: CanvasImageSource, t: number) => void;

async function sampleWithMediabunny(
  file: File,
  times: number[],
  width: number,
  onSample: Sample,
): Promise<boolean> {
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track || !(await track.canDecode())) return false;
    const first = await track.getFirstTimestamp();
    const sink = new CanvasSink(track, { width, poolSize: 2 });
    let i = 0;
    let last: CanvasImageSource | null = null;
    for await (const wc of sink.canvasesAtTimestamps(times.map((t) => t + first))) {
      if (wc) last = wc.canvas as CanvasImageSource;
      if (last) onSample(last, times[i]);
      i++;
    }
    return i > 0;
  } catch {
    return false;
  } finally {
    input.dispose();
  }
}

async function sampleWithVideo(url: string, times: number[], onSample: Sample) {
  const v = makeVideo(url);
  try {
    if (v.readyState < 1) await waitFor(v, 'loadedmetadata', 15000);
    for (const t of times) {
      await seek(v, t);
      onSample(v, t);
    }
  } finally {
    v.removeAttribute('src');
    v.load();
  }
}

async function sampleFrames(file: File, url: string, times: number[], width: number, onSample: Sample) {
  const ok = 'VideoDecoder' in window && (await sampleWithMediabunny(file, times, width, onSample));
  if (!ok) await sampleWithVideo(url, times, onSample);
}

/* ------------------------------------------------------------------ */
/* Motion analysis                                                     */
/* ------------------------------------------------------------------ */

const AW = 48;
const AH = 86;

/**
 * Samples the clip a few times a second on a tiny canvas and measures how
 * much changes between samples (movement, camera moves, gestures) plus how
 * bright it is. That is enough to find the moment worth using.
 */
export async function analyseClip(clip: Clip): Promise<void> {
  const d = clip.duration;
  const step = Math.max(0.2, d / 90);
  const times: number[] = [];
  for (let t = 0; t < d - 0.05; t += step) times.push(+t.toFixed(3));
  if (!times.length) times.push(0);

  const c = document.createElement('canvas');
  c.width = AW;
  c.height = AH;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  let prev: Uint8ClampedArray | null = null;
  const motion: number[] = [];
  const luma: number[] = [];

  await sampleFrames(clip.file, clip.url, times, 160, (src) => {
    drawCover(ctx, src, AW, AH);
    const px = ctx.getImageData(0, 0, AW, AH).data;
    let diff = 0;
    let lum = 0;
    for (let p = 0; p < px.length; p += 4) {
      const y = px[p] * 0.299 + px[p + 1] * 0.587 + px[p + 2] * 0.114;
      lum += y;
      if (prev) diff += Math.abs(y - (prev[p] * 0.299 + prev[p + 1] * 0.587 + prev[p + 2] * 0.114));
    }
    const n = px.length / 4;
    motion.push(prev ? diff / n : 0);
    luma.push(lum / n);
    prev = new Uint8ClampedArray(px);
  });

  if (motion.length > 1) motion[0] = motion[1];
  // A one-sample spike is a hard change inside the raw clip (a camera stop,
  // the jump from a dead intro into the action), not liveliness. Flatten it
  // to its neighbourhood so a window is never chosen just for straddling it.
  const raw = motion.slice();
  for (let i = 0; i < raw.length; i++) {
    const around = raw.slice(Math.max(0, i - 3), i).concat(raw.slice(i + 1, i + 4)).sort((a, b) => a - b);
    const med = around[Math.floor(around.length / 2)] ?? raw[i];
    if (raw[i] > Math.max(4 * med, med + 20)) motion[i] = med;
  }
  // Normalise so clips are comparable to each other.
  const sorted = motion.slice().sort((a, b) => a - b);
  const p90 = sorted[Math.floor(sorted.length * 0.9)] || 1;
  clip.motion = motion.map((m) => m / Math.max(p90, 1));
  clip.luma = luma;
  clip.step = step;
  const meanMotion = motion.reduce((a, b) => a + b, 0) / Math.max(1, motion.length);
  const meanLuma = luma.reduce((a, b) => a + b, 0) / Math.max(1, luma.length);
  // Absolute liveliness 0–1 (≈ 12 luma levels of change per sample is lively).
  let score = Math.min(1, meanMotion / 12);
  if (meanLuma < 28) score *= 0.4;
  clip.score = +score.toFixed(3);
  clip.analysed = true;
}

export async function makeThumb(clip: Clip, at?: number): Promise<string | null> {
  const t = at ?? Math.min(clip.duration * 0.35, Math.max(0, clip.duration - 0.1));
  const c = document.createElement('canvas');
  c.width = 180;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  let drawn = false;
  try {
    await sampleFrames(clip.file, clip.url, [t], 360, (src) => {
      drawCover(ctx, src, c.width, c.height);
      drawn = true;
    });
  } catch {
    /* thumbnail is cosmetic */
  }
  return drawn ? c.toDataURL('image/jpeg', 0.78) : null;
}

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */

export function sourceSize(src: CanvasImageSource): [number, number] {
  if (src instanceof HTMLVideoElement) return [src.videoWidth, src.videoHeight];
  if (src instanceof HTMLImageElement) return [src.naturalWidth, src.naturalHeight];
  const s = src as { width: number; height: number };
  return [s.width, s.height];
}

export function drawCover(ctx: CanvasRenderingContext2D, src: CanvasImageSource, w: number, h: number) {
  const [sw, sh] = sourceSize(src);
  if (!sw || !sh) return;
  const scale = Math.max(w / sw, h / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  ctx.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

export function drawContain(ctx: CanvasRenderingContext2D, src: CanvasImageSource, w: number, h: number) {
  const [sw, sh] = sourceSize(src);
  if (!sw || !sh) return;
  const scale = Math.min(w / sw, h / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  ctx.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

/* ------------------------------------------------------------------ */
/* Audio                                                               */
/* ------------------------------------------------------------------ */

export async function decodeAudio(file: File): Promise<AudioBuffer> {
  const data = await file.arrayBuffer();
  const Ctx = window.OfflineAudioContext || (window as any).webkitOfflineAudioContext;
  const ctx = new Ctx(2, 44100, 44100);
  try {
    return await ctx.decodeAudioData(data);
  } catch {
    throw new Error('Could not read audio from this file. Try an .mp3/.m4a, or a screen recording saved as .mp4/.mov.');
  }
}

/**
 * Beat tracking: an onset-strength envelope, tempo from its
 * autocorrelation (70–180 BPM), then the phase that lands the most beats
 * on onsets. Not studio-grade, but it lands cuts where the drums are.
 */
export function detectBeats(buf: AudioBuffer): { bpm: number; beats: number[] } {
  const sr = buf.sampleRate;
  const hop = 512;
  const win = 1024;
  const ch = buf.numberOfChannels;
  const len = buf.length;
  const mono = new Float32Array(len);
  for (let c = 0; c < ch; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) mono[i] += d[i] / ch;
  }
  // Emphasise transients: first-order difference (cheap high-pass).
  const frames = Math.floor((len - win) / hop);
  if (frames < 16) return { bpm: 0, beats: [] };
  const energy = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let e = 0;
    const o = f * hop;
    for (let i = 1; i < win; i++) {
      const x = mono[o + i] - mono[o + i - 1];
      e += x * x;
    }
    energy[f] = Math.log1p(e * 1000);
  }
  const onset = new Float32Array(frames);
  for (let f = 1; f < frames; f++) onset[f] = Math.max(0, energy[f] - energy[f - 1]);
  // Remove slow trend.
  const smooth = new Float32Array(frames);
  const k = 8;
  for (let f = 0; f < frames; f++) {
    let s = 0;
    let n = 0;
    for (let j = Math.max(0, f - k); j <= Math.min(frames - 1, f + k); j++) {
      s += onset[j];
      n++;
    }
    smooth[f] = Math.max(0, onset[f] - s / n);
  }

  const fps = sr / hop;
  const minLag = Math.floor((60 / 180) * fps);
  const maxLag = Math.ceil((60 / 70) * fps);
  let bestLag = minLag;
  let best = -Infinity;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let s = 0;
    for (let f = lag; f < frames; f++) s += smooth[f] * smooth[f - lag];
    // Gentle preference for ~120 BPM, where most trend audio sits.
    const bpm = (60 * fps) / lag;
    s *= Math.exp(-0.5 * Math.pow(Math.log2(bpm / 120) / 1.0, 2));
    if (s > best) {
      best = s;
      bestLag = lag;
    }
  }

  let bestPhase = 0;
  let bestSum = -Infinity;
  for (let p = 0; p < bestLag; p++) {
    let s = 0;
    for (let f = p; f < frames; f += bestLag) s += smooth[f] + 0.5 * (smooth[f - 1] ?? 0) + 0.5 * (smooth[f + 1] ?? 0);
    if (s > bestSum) {
      bestSum = s;
      bestPhase = p;
    }
  }
  const beats: number[] = [];
  for (let f = bestPhase; f < frames; f += bestLag) beats.push(+((f * hop + win / 2) / sr).toFixed(3));
  return { bpm: Math.round((60 * fps) / bestLag), beats };
}

/** First moment the audio is actually audible (skips silence at the top of screen recordings). */
export function firstSound(buf: AudioBuffer): number {
  const d = buf.getChannelData(0);
  const sr = buf.sampleRate;
  const block = Math.floor(sr * 0.02);
  let peak = 0;
  for (let i = 0; i < d.length; i += 64) peak = Math.max(peak, Math.abs(d[i]));
  const gate = peak * 0.08;
  for (let i = 0; i + block < d.length; i += block) {
    let s = 0;
    for (let j = i; j < i + block; j++) s += d[j] * d[j];
    if (Math.sqrt(s / block) > gate) return +(i / sr).toFixed(2);
  }
  return 0;
}

/* ------------------------------------------------------------------ */
/* Cut detection on a trend reference (screen recording)              */
/* ------------------------------------------------------------------ */

/**
 * Compares colour histograms 12× a second. A hard cut in the trend reel is
 * a sudden jump; the Instagram UI around it stays still, so it does not
 * trigger anything.
 */
export async function detectSceneCuts(file: File, onProgress?: (p: number) => void): Promise<{ cuts: number[]; duration: number }> {
  const url = URL.createObjectURL(file);
  try {
    const v = makeVideo(url);
    await waitFor(v, 'loadedmetadata', 15000);
    const duration = v.duration;
    v.removeAttribute('src');
    v.load();
    const step = 1 / 12;
    const times: number[] = [];
    for (let t = 0; t < duration - 0.05; t += step) times.push(+t.toFixed(3));

    const W = 36;
    const H = 64;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    const BINS = 8;
    let prevHist: Float32Array | null = null;
    const diffs: number[] = [];
    const at: number[] = [];

    await sampleFrames(file, url, times, 120, (src, t) => {
      drawCover(ctx, src, W, H);
      // Ignore the top 12% and bottom 22% (Instagram header, caption, buttons).
      const y0 = Math.floor(H * 0.12);
      const y1 = Math.floor(H * 0.78);
      const px = ctx.getImageData(0, y0, W, y1 - y0).data;
      const hist = new Float32Array(BINS * 3);
      for (let p = 0; p < px.length; p += 4) {
        hist[(px[p] * BINS) >> 8]++;
        hist[BINS + ((px[p + 1] * BINS) >> 8)]++;
        hist[BINS * 2 + ((px[p + 2] * BINS) >> 8)]++;
      }
      const n = px.length / 4;
      for (let i = 0; i < hist.length; i++) hist[i] /= n;
      if (prevHist) {
        let d = 0;
        for (let i = 0; i < hist.length; i++) d += Math.abs(hist[i] - prevHist[i]);
        diffs.push(d / 6);
        // The new shot began somewhere since the last sample; split the difference.
        at.push(Math.max(0, t - step / 2));
      }
      prevHist = hist;
      onProgress?.(t / duration);
    });

    const sorted = diffs.slice().sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
    const mad = sorted.map((d) => Math.abs(d - median)).sort((a, b) => a - b)[Math.floor(sorted.length / 2)] ?? 0;
    const threshold = Math.max(0.12, median + 6 * mad);
    const cuts: number[] = [];
    for (let i = 0; i < diffs.length; i++) {
      const isPeak = diffs[i] > threshold && diffs[i] >= (diffs[i - 1] ?? 0) && diffs[i] >= (diffs[i + 1] ?? 0);
      if (isPeak && (!cuts.length || at[i] - cuts[cuts.length - 1] > 0.3)) cuts.push(+at[i].toFixed(2));
    }
    return { cuts, duration };
  } finally {
    URL.revokeObjectURL(url);
  }
}
