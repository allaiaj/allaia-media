// Reel Studio — export. Renders a version frame-by-frame and encodes a
// real MP4 (H.264, 1080×1920, 30fps) in the browser with WebCodecs.

import {
  ALL_FORMATS,
  AudioBufferSource,
  BlobSource,
  BufferTarget,
  CanvasSink,
  CanvasSource,
  Input,
  Mp4OutputFormat,
  Output,
  Quality,
  canEncodeAudio,
  getFirstEncodableVideoCodec,
} from 'mediabunny';
import type { Clip, Recipe, Variant } from './types';
import { FPS, OUT_H, OUT_W, drawFrame, drawText, loadFonts } from './compose';
import { linesForSegment } from './plan';
import { seek, waitFor } from './media';

export interface ExportOptions {
  withAudio: boolean;
  audio: AudioBuffer | null;
  signal?: AbortSignal;
  onProgress?: (p: number) => void;
}

export async function exportSupport(): Promise<{ ok: boolean; reason?: string }> {
  if (!('VideoEncoder' in window)) {
    return { ok: false, reason: 'This browser cannot encode video. Open the studio in Chrome, Edge or Safari 17+.' };
  }
  const codec = await getFirstEncodableVideoCodec(['avc', 'hevc'], { width: OUT_W, height: OUT_H });
  if (!codec) return { ok: false, reason: 'This browser cannot encode H.264. Open the studio in Chrome, Edge or Safari 17+.' };
  return { ok: true };
}

/* Frame readers ---------------------------------------------------- */

interface Reader {
  /** Yields one drawable per requested timestamp (monotonic). */
  frames(times: number[]): AsyncGenerator<CanvasImageSource | null>;
  close(): void;
}

async function mediabunnyReader(clip: Clip): Promise<Reader | null> {
  if (!('VideoDecoder' in window)) return null;
  const input = new Input({ source: new BlobSource(clip.file), formats: ALL_FORMATS });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track || !(await track.canDecode())) {
      input.dispose();
      return null;
    }
    const first = await track.getFirstTimestamp();
    const sink = new CanvasSink(track, { height: Math.min(await track.getDisplayHeight(), OUT_H), poolSize: 3 });
    return {
      async *frames(times) {
        let last: CanvasImageSource | null = null;
        for await (const wc of sink.canvasesAtTimestamps(times.map((t) => t + first))) {
          if (wc) last = wc.canvas as CanvasImageSource;
          yield last;
        }
      },
      close: () => input.dispose(),
    };
  } catch {
    input.dispose();
    return null;
  }
}

async function videoReader(clip: Clip): Promise<Reader> {
  const v = document.createElement('video');
  v.muted = true;
  v.playsInline = true;
  v.preload = 'auto';
  v.src = clip.url;
  if (v.readyState < 1) await waitFor(v, 'loadedmetadata', 15000);
  return {
    async *frames(times) {
      for (const t of times) {
        await seek(v, t);
        yield v;
      }
    },
    close: () => {
      v.removeAttribute('src');
      v.load();
    },
  };
}

/* Audio ------------------------------------------------------------ */

function sliceAudio(buf: AudioBuffer, from: number, dur: number): AudioBuffer {
  const sr = buf.sampleRate;
  const start = Math.max(0, Math.floor(from * sr));
  const length = Math.max(1, Math.floor(dur * sr));
  const out = new AudioBuffer({ length, sampleRate: sr, numberOfChannels: buf.numberOfChannels });
  const fade = Math.floor(0.12 * sr);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const src = buf.getChannelData(c);
    const dst = out.getChannelData(c);
    for (let i = 0; i < length; i++) {
      const s = src[start + i] ?? 0;
      const tail = length - i;
      dst[i] = tail < fade ? s * (tail / fade) : s;
    }
  }
  return out;
}

let aacReady: Promise<boolean> | null = null;
/**
 * Instagram wants AAC audio in an MP4. Chrome on Linux (and some others)
 * cannot encode it natively, so a WebAssembly AAC encoder is pulled in on
 * demand — only when audio is actually requested.
 */
function aacAvailable(): Promise<boolean> {
  aacReady ??= (async () => {
    if (await canEncodeAudio('aac')) return true;
    try {
      const { registerAacEncoder } = await import('@mediabunny/aac-encoder');
      registerAacEncoder();
      return await canEncodeAudio('aac');
    } catch {
      return false;
    }
  })();
  return aacReady;
}

/* Render ----------------------------------------------------------- */

export async function renderVariant(
  variant: Variant,
  clips: Map<string, Clip>,
  recipe: Recipe,
  opts: ExportOptions,
): Promise<{ blob: Blob; hasAudio: boolean }> {
  await loadFonts();
  const codec = await getFirstEncodableVideoCodec(['avc', 'hevc'], { width: OUT_W, height: OUT_H });
  if (!codec) throw new Error('This browser cannot encode H.264 video.');

  const canvas = document.createElement('canvas');
  canvas.width = OUT_W;
  canvas.height = OUT_H;
  const ctx = canvas.getContext('2d', { alpha: false })!;

  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
    target: new BufferTarget(),
  });
  const video = new CanvasSource(canvas, { codec, bitrate: 12_000_000, keyFrameInterval: 1 });
  output.addVideoTrack(video, { frameRate: FPS });

  const total = variant.segments.reduce((s, x) => s + x.duration, 0);
  let audioSource: AudioBufferSource | null = null;
  if (opts.withAudio && opts.audio && (await aacAvailable())) {
    audioSource = new AudioBufferSource({ codec: 'aac', quality: new Quality('high') });
    output.addAudioTrack(audioSource);
  }

  await output.start();
  if (audioSource && opts.audio) await audioSource.add(sliceAudio(opts.audio, recipe.audioOffset, total));

  const readers = new Map<string, Reader>();
  const getReader = async (clip: Clip) => {
    let r = readers.get(clip.id);
    if (!r) {
      r = (await mediabunnyReader(clip)) ?? (await videoReader(clip));
      readers.set(clip.id, r);
    }
    return r;
  };

  const totalFrames = Math.round(total * FPS);
  let acc = 0;
  let frame = 0;
  try {
    for (let si = 0; si < variant.segments.length; si++) {
      const seg = variant.segments[si];
      const clip = clips.get(seg.clipId);
      const startF = Math.round(acc * FPS);
      acc += seg.duration;
      const endF = si === variant.segments.length - 1 ? totalFrames : Math.round(acc * FPS);
      const n = endF - startF;
      if (n <= 0) continue;

      const lines = linesForSegment(variant.text, recipe.textMode, si);
      const times = Array.from({ length: n }, (_, j) =>
        clip ? Math.min(seg.start + j / FPS, Math.max(0, clip.duration - 1 / FPS)) : 0,
      );
      const reader = clip ? await getReader(clip) : null;
      const iter = reader ? reader.frames(times) : null;

      for (let j = 0; j < n; j++) {
        if (opts.signal?.aborted) throw new DOMException('Export cancelled', 'AbortError');
        const next = iter ? await iter.next() : { value: null, done: true };
        const src = next.done ? null : next.value;
        drawFrame(ctx, src, recipe.fit);
        drawText(ctx, lines, recipe.textStyle, recipe.textY, 1, recipe.textSize);
        await video.add(frame / FPS, 1 / FPS);
        frame++;
        if (frame % 6 === 0) opts.onProgress?.(frame / totalFrames);
      }
      await iter?.return(undefined);
    }
    await output.finalize();
  } catch (e) {
    await output.cancel().catch(() => undefined);
    throw e;
  } finally {
    readers.forEach((r) => r.close());
  }
  opts.onProgress?.(1);
  const buf = (output.target as BufferTarget).buffer;
  if (!buf) throw new Error('The encoder produced no data.');
  return { blob: new Blob([buf], { type: 'video/mp4' }), hasAudio: !!audioSource };
}
