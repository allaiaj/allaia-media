// Reel Studio — real-time preview. Plays a version with its audio in the
// browser, drawing through the same compositor the exporter uses.

import type { Clip, Recipe, Variant } from './types';
import { OUT_H, OUT_W, drawFrame, drawSafeZone, drawText } from './compose';
import { linesForSegment, segmentAt, totalDuration } from './plan';
import { seek, waitFor } from './media';

const POOL = 4;

export class Player {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private scale: number;
  private videos = new Map<string, HTMLVideoElement>();
  private order: string[] = [];
  private variant: Variant | null = null;
  private recipe: Recipe | null = null;
  private clips = new Map<string, Clip>();
  private audio: AudioBuffer | null = null;
  private audioCtx: AudioContext | null = null;
  private audioNode: AudioBufferSourceNode | null = null;
  private raf = 0;
  private t0 = 0;
  private seg = -1;
  private lastSrc: CanvasImageSource | null = null;
  t = 0;
  playing = false;
  showSafe = false;
  onTime?: (t: number, total: number) => void;
  onState?: (playing: boolean) => void;

  constructor(canvas: HTMLCanvasElement, scale = 0.5) {
    this.canvas = canvas;
    this.scale = scale;
    canvas.width = Math.round(OUT_W * scale);
    canvas.height = Math.round(OUT_H * scale);
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.clear();
  }

  get total() {
    return this.variant ? totalDuration(this.variant.segments) : 0;
  }

  clear() {
    this.ctx.fillStyle = '#1F1B16';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  async load(variant: Variant, recipe: Recipe, clips: Map<string, Clip>, audio: AudioBuffer | null) {
    const same = this.variant?.id === variant.id;
    this.pause();
    this.variant = variant;
    this.recipe = recipe;
    this.clips = clips;
    this.audio = audio;
    if (!same) this.t = 0;
    this.seg = -1;
    await this.still(this.t);
  }

  /** Re-draw with new text/style settings without reloading media. */
  update(variant: Variant, recipe: Recipe, audio: AudioBuffer | null) {
    this.variant = variant;
    this.recipe = recipe;
    this.audio = audio;
    if (!this.playing) this.draw(this.lastSrc);
  }

  private video(clipId: string): HTMLVideoElement | null {
    const clip = this.clips.get(clipId);
    if (!clip) return null;
    let v = this.videos.get(clipId);
    if (!v) {
      v = document.createElement('video');
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';
      v.src = clip.url;
      this.videos.set(clipId, v);
    }
    this.order = this.order.filter((id) => id !== clipId).concat(clipId);
    while (this.order.length > POOL) {
      const old = this.order.shift()!;
      const ov = this.videos.get(old);
      if (ov) {
        ov.pause();
        ov.removeAttribute('src');
        ov.load();
      }
      this.videos.delete(old);
    }
    return v;
  }

  private draw(src: CanvasImageSource | null) {
    if (!this.variant || !this.recipe) return this.clear();
    const { i } = segmentAt(this.variant.segments, this.t);
    drawFrame(this.ctx, src, this.recipe.fit, this.canvas.width, this.canvas.height);
    drawText(this.ctx, linesForSegment(this.variant.text, this.recipe.textMode, i), this.recipe.textStyle, this.recipe.textY, this.scale, this.recipe.textSize);
    if (this.showSafe) drawSafeZone(this.ctx, this.scale);
  }

  /** Show a single frame at reel time t (paused). */
  async still(t: number) {
    if (!this.variant) return;
    this.t = Math.max(0, Math.min(t, this.total - 0.01));
    const { i, local } = segmentAt(this.variant.segments, this.t);
    const seg = this.variant.segments[i];
    const v = this.video(seg.clipId);
    if (!v) return this.draw(null);
    try {
      if (v.readyState < 1) await waitFor(v, 'loadedmetadata', 15000);
      await seek(v, seg.start + local);
      this.lastSrc = v;
    } catch {
      /* keep last good frame */
    }
    this.draw(this.lastSrc);
    this.onTime?.(this.t, this.total);
  }

  setSafe(on: boolean) {
    this.showSafe = on;
    if (!this.playing) this.draw(this.lastSrc);
  }

  async play() {
    if (!this.variant || this.playing) return;
    if (this.t >= this.total - 0.05) this.t = 0;
    this.playing = true;
    this.onState?.(true);
    this.seg = -1;
    this.startAudio(this.t);
    this.t0 = performance.now() - this.t * 1000;
    const loop = () => {
      if (!this.playing) return;
      this.tick();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  pause() {
    if (!this.playing) return;
    this.playing = false;
    cancelAnimationFrame(this.raf);
    this.videos.forEach((v) => v.pause());
    this.stopAudio();
    this.onState?.(false);
  }

  toggle() {
    this.playing ? this.pause() : this.play();
  }

  private tick() {
    if (!this.variant) return;
    const total = this.total;
    this.t = (performance.now() - this.t0) / 1000;
    if (this.t >= total) {
      // Loop, like Instagram does.
      this.t = 0;
      this.t0 = performance.now();
      this.seg = -1;
      this.startAudio(0);
    }
    const segs = this.variant.segments;
    const { i, local } = segmentAt(segs, this.t);
    const seg = segs[i];
    const v = this.video(seg.clipId);
    if (i !== this.seg && v) {
      const prev = this.seg >= 0 ? this.videos.get(segs[this.seg]?.clipId) : undefined;
      if (prev && prev !== v) prev.pause();
      this.seg = i;
      const want = seg.start + local;
      if (Math.abs(v.currentTime - want) > 0.12) v.currentTime = want;
      v.play().catch(() => undefined);
      // Warm up the next cut so the switch is clean.
      const next = segs[i + 1];
      if (next && next.clipId !== seg.clipId) {
        const nv = this.video(next.clipId);
        if (nv) {
          nv.pause();
          if (Math.abs(nv.currentTime - next.start) > 0.05) nv.currentTime = next.start;
        }
      }
    }
    if (v && v.readyState >= 2) this.lastSrc = v;
    this.draw(this.lastSrc);
    this.onTime?.(this.t, total);
  }

  private startAudio(at: number) {
    this.stopAudio();
    if (!this.audio || !this.recipe) return;
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    this.audioCtx ??= new Ctx();
    this.audioCtx.resume().catch(() => undefined);
    const node = this.audioCtx.createBufferSource();
    node.buffer = this.audio;
    node.connect(this.audioCtx.destination);
    const offset = this.recipe.audioOffset + at;
    if (offset < this.audio.duration) node.start(0, offset, Math.max(0.01, this.total - at));
    this.audioNode = node;
  }

  private stopAudio() {
    try {
      this.audioNode?.stop();
    } catch {
      /* not started */
    }
    this.audioNode?.disconnect();
    this.audioNode = null;
  }

  destroy() {
    this.pause();
    this.videos.forEach((v) => {
      v.removeAttribute('src');
      v.load();
    });
    this.videos.clear();
    this.order = [];
  }
}
