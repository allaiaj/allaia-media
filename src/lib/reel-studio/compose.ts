// Reel Studio — the compositor. Preview and export both draw through
// here, so what you see in the studio is exactly what lands in the file.

import type { FitMode, TextStyle } from './types';
import { drawContain, drawCover } from './media';

export const OUT_W = 1080;
export const OUT_H = 1920;
export const FPS = 30;

/**
 * Instagram's UI covers the top (account bar) and the bottom ~22%
 * (caption, audio label) and a column on the right (like/comment/share).
 * Text is kept inside this box.
 */
export const SAFE = { top: 250, bottom: 1920 - 440, left: 90, right: 1080 - 150 };

let fontsReady: Promise<void> | null = null;
export function loadFonts(): Promise<void> {
  if (fontsReady) return fontsReady;
  const faces = [
    new FontFace('RS Inter', 'url(/fonts/inter-latin-500-normal.woff2)', { weight: '500' }),
    new FontFace('RS Inter', 'url(/fonts/inter-latin-600-normal.woff2)', { weight: '600' }),
    new FontFace('RS Serif', 'url(/fonts/instrument-serif-latin-400-normal.woff2)', { weight: '400' }),
    new FontFace('RS Serif', 'url(/fonts/instrument-serif-latin-400-italic.woff2)', { weight: '400', style: 'italic' }),
  ];
  fontsReady = Promise.all(
    faces.map((f) =>
      f
        .load()
        .then((ff) => {
          document.fonts.add(ff);
        })
        .catch(() => undefined),
    ),
  ).then(() => undefined);
  return fontsReady;
}

export function drawFrame(
  ctx: CanvasRenderingContext2D,
  src: CanvasImageSource | null,
  fit: FitMode,
  w = OUT_W,
  h = OUT_H,
) {
  ctx.save();
  ctx.fillStyle = '#0E0D0B';
  ctx.fillRect(0, 0, w, h);
  if (src) {
    if (fit === 'blur') {
      ctx.filter = 'blur(40px) brightness(0.7)';
      drawCover(ctx, src, w, h);
      ctx.filter = 'none';
      drawContain(ctx, src, w, h);
    } else {
      drawCover(ctx, src, w, h);
    }
  }
  ctx.restore();
}

interface StyleSpec {
  font: (scale: number) => string;
  lineHeight: number;
  size: number;
}

const STYLES: Record<TextStyle, StyleSpec> = {
  // Instagram / Edits "Classic": plain sans, medium weight, white, barely-there shadow.
  classic: { size: 54, lineHeight: 1.28, font: (s) => `500 ${54 * s}px "RS Inter", -apple-system, system-ui, sans-serif` },
  clean: { size: 58, lineHeight: 1.22, font: (s) => `600 ${58 * s}px "RS Inter", system-ui, sans-serif` },
  box: { size: 52, lineHeight: 1.5, font: (s) => `600 ${52 * s}px "RS Inter", system-ui, sans-serif` },
  serif: { size: 92, lineHeight: 1.06, font: (s) => `italic 400 ${92 * s}px "RS Serif", Georgia, serif` },
};

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Same number of lines as a greedy wrap, but with even line lengths, so a
 * caption never ends on one orphaned word.
 */
function wrapBalanced(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const greedy = wrap(ctx, text, max);
  if (greedy.length < 2) return greedy;
  let lo = max / greedy.length;
  let hi = max;
  let best = greedy;
  for (let k = 0; k < 14; k++) {
    const mid = (lo + hi) / 2;
    const tryLines = wrap(ctx, text, mid);
    if (tryLines.length <= greedy.length && tryLines.every((l) => ctx.measureText(l).width <= max)) {
      best = tryLines;
      hi = mid;
    } else lo = mid;
  }
  return best;
}

/**
 * Draw the trend text. `lines` are the author's lines; each may wrap.
 * `scale` lets the preview canvas render at a lower resolution.
 */
export function drawText(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  style: TextStyle,
  y: number,
  scale = 1,
  size = 1,
) {
  if (!lines.length) return;
  const spec = STYLES[style] ?? STYLES.classic;
  const k = scale * size; // font scale; layout box stays at `scale`
  ctx.save();
  ctx.font = spec.font(k);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const left = SAFE.left * scale;
  const right = SAFE.right * scale;
  const maxW = right - left;
  const cx = (left + right) / 2;
  const lh = spec.size * spec.lineHeight * k;

  const rows: string[] = [];
  for (const l of lines) rows.push(...wrapBalanced(ctx, l, maxW - (style === 'box' ? 56 * k : 0)));

  const blockH = rows.length * lh;
  const minTop = SAFE.top * scale;
  const maxBottom = SAFE.bottom * scale;
  let top = y * OUT_H * scale - blockH / 2;
  top = Math.max(minTop, Math.min(top, maxBottom - blockH));

  rows.forEach((row, i) => {
    const ry = top + lh * i + lh / 2;
    if (style === 'box') {
      const tw = ctx.measureText(row).width;
      const padX = 26 * k;
      const bh = spec.size * 1.32 * k;
      ctx.fillStyle = '#FAF6EE';
      roundRect(ctx, cx - tw / 2 - padX, ry - bh / 2, tw + padX * 2, bh, 14 * k);
      ctx.fill();
      ctx.fillStyle = '#1A1A1A';
      ctx.fillText(row, cx, ry + 2 * k);
    } else {
      const soft = style === 'classic';
      ctx.shadowColor = soft ? 'rgba(0,0,0,0.32)' : 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = (soft ? 6 : 18) * k;
      ctx.shadowOffsetY = (soft ? 1 : 2) * k;
      ctx.fillStyle = style === 'serif' ? '#FAF6EE' : '#FFFFFF';
      ctx.fillText(row, cx, ry);
    }
  });
  ctx.restore();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSafeZone(ctx: CanvasRenderingContext2D, scale = 1) {
  ctx.save();
  ctx.fillStyle = 'rgba(184,85,66,0.16)';
  ctx.fillRect(0, 0, OUT_W * scale, SAFE.top * scale);
  ctx.fillRect(0, SAFE.bottom * scale, OUT_W * scale, (OUT_H - SAFE.bottom) * scale);
  ctx.fillRect(SAFE.right * scale, SAFE.top * scale, (OUT_W - SAFE.right) * scale, (SAFE.bottom - SAFE.top) * scale);
  ctx.strokeStyle = 'rgba(250,246,238,0.6)';
  ctx.setLineDash([10 * scale, 8 * scale]);
  ctx.lineWidth = 2 * scale;
  ctx.strokeRect(SAFE.left * scale, SAFE.top * scale, (SAFE.right - SAFE.left) * scale, (SAFE.bottom - SAFE.top) * scale);
  ctx.restore();
}
