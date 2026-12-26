// Drag and drop for mouse, pen and fingers. A mouse drags at once. A finger
// holds for a moment first, so she can still scroll, unless it is on a grip.
type Opts = {
  start?: (el: HTMLElement) => void;
  /** y is the finger; top is the top edge of what she is holding. */
  over: (el: HTMLElement, x: number, y: number, top: number) => void;
  drop: (el: HTMLElement) => void;
  end: () => void;
  /** Set when a dock at the bottom should not scroll the page. */
  still?: () => boolean;
};
let busy = false;

export function draggable(root: HTMLElement, sel: string, o: Opts) {
  let active = false;
  // A held finger must not scroll the page while it is dragging.
  root.addEventListener('touchmove', (e) => { if (active && e.cancelable) e.preventDefault(); }, { passive: false });
  root.addEventListener('pointerdown', (e) => {
    const at = e.target as HTMLElement;
    const el = at.closest<HTMLElement>(sel);
    if (!el || busy || e.button || !e.isPrimary || at.closest('[data-no-drag]')) return;
    const touch = e.pointerType === 'touch';
    const box = el.getBoundingClientRect();
    const dx = e.clientX - box.left, dy = e.clientY - box.top;
    let x = e.clientX, y = e.clientY, ghost: HTMLElement | null = null, frame = 0, moved = false;
    const sx = x, sy = y;
    const off = new AbortController();
    const on = (t: EventTarget, n: string, f: (e: any) => void, c = false) => t.addEventListener(n, f, { signal: off.signal, capture: c });

    const place = () => { ghost!.style.transform = `translate(${x - dx}px, ${y - dy}px) rotate(1.2deg) scale(1.03)`; o.over(el, x, y, y - dy); };
    const loop = () => {
      if (moved) {
        const head = 100, foot = innerHeight - 90;
        const by = y < head ? (y - head) / 7 : y > foot && !o.still?.() ? (y - foot) / 7 : 0;
        const inner = document.elementFromPoint(x, y)?.closest<HTMLElement>('.gw-scroll');
        if (inner && inner.scrollHeight > inner.clientHeight + 2) {
          const r = inner.getBoundingClientRect();
          inner.scrollTop += y < r.top + 45 ? -7 : y > r.bottom - 45 ? 7 : 0;
        }
        if (by) scrollBy({ top: by, behavior: 'instant' as ScrollBehavior });
        place();
      }
      frame = requestAnimationFrame(loop);
    };
    const begin = () => {
      busy = active = true;
      ghost = el.cloneNode(true) as HTMLElement;
      ghost.removeAttribute('id');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.classList.add('dg-ghost');
      ghost.style.cssText = `width:${box.width}px;height:${box.height}px`;
      document.body.append(ghost);
      el.classList.add('is-lifted');
      document.documentElement.classList.add('is-dragging');
      navigator.vibrate?.(12);
      o.start?.(el);
      place();
      frame = requestAnimationFrame(loop);
    };
    const finish = (dropped: boolean) => {
      clearTimeout(hold);
      off.abort();
      if (!active) return;
      cancelAnimationFrame(frame);
      ghost?.remove();
      el.classList.remove('is-lifted');
      document.documentElement.classList.remove('is-dragging');
      busy = active = false;
      // The click that follows a drag is not a tap.
      const stop = (c: Event) => { c.preventDefault(); c.stopPropagation(); };
      addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', stop, true), 60);
      if (dropped) o.drop(el);
      o.end();
    };
    const hold = touch && !at.closest('[data-grip]') ? setTimeout(begin, 280) : 0;
    on(document, 'pointermove', (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      x = m.clientX; y = m.clientY;
      const far = Math.hypot(x - sx, y - sy);
      if (active) { moved ||= far > 6; place(); return; }
      if (hold) { if (far > 9) finish(false); } else if (far > 5) { moved = true; begin(); }
    });
    on(document, 'pointerup', (u: PointerEvent) => { if (u.pointerId === e.pointerId) finish(moved); });
    on(document, 'pointercancel', () => finish(false));
    on(document, 'contextmenu', (c: Event) => { if (touch) c.preventDefault(); });
    on(document, 'keydown', (k: KeyboardEvent) => { if (k.key === 'Escape') finish(false); }, true);
  });
}
