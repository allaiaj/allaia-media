// Once applications close, dates and places left change by themselves:
// data-after-close="new text", or empty to take the element away.
import { intake } from '@data/site';

export function updateIntake() {
  if (Date.now() < Date.parse(intake.closedAt)) return;
  document.querySelectorAll<HTMLElement>('[data-after-close]').forEach((e) => {
    if (e.dataset.afterClose) e.textContent = e.dataset.afterClose; else e.remove();
  });
}
