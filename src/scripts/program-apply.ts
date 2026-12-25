// Goddess Creator Program applications. Binds every <form data-pa-form> on the
// page (the homepage banner and the program page). Fields: name, email,
// WhatsApp, Instagram, country, and the tier when the form has one.
// Each application is emailed to Allaia (FormSubmit, to both her inboxes)
// and saved to the Club list (/api/waitlist) when storage is connected.
import { sendToInbox } from './send-to-inbox';

const TIER_NAMES: Record<string, string> = {
  rising: 'Goddess Rising (self-study)',
  creator: 'Goddess Creator (live group)',
  inner: 'Divine Inner Circle (VIP)',
  unsure: 'Not sure yet',
};

export const APPLIED_KEY = 'allaia_applied';

export function bindProgramApplications() {
  // "Apply for <tier>" buttons preselect the tier in the page's form.
  document.querySelectorAll<HTMLElement>('[data-pa-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const select = document.querySelector<HTMLSelectElement>('form[data-pa-form] select[name="tier"]');
      if (select && btn.dataset.paTier) select.value = btn.dataset.paTier;
    });
  });

  document.querySelectorAll<HTMLFormElement>('form[data-pa-form]').forEach((form) => {
    // The banner and the popup both call this: bind each form once.
    if (form.dataset.paBound) return;
    form.dataset.paBound = '1';
    const root = form.closest<HTMLElement>('[data-pa-root]') || form.parentElement!;
    const msg = root.querySelector<HTMLElement>('[data-pa-msg]');
    const done = root.querySelector<HTMLElement>('[data-pa-done]');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const data = new FormData(form);
      if (String(data.get('website') || '')) return; // robots only
      const v = (k: string) => String(data.get(k) || '').trim();
      const name = v('name');
      const email = v('email');
      const whatsapp = v('whatsapp');
      const instagram = '@' + v('instagram').replace(/^@+/, '').replace(/^.*instagram\.com\//i, '').replace(/\/.*$/, '');
      const country = v('country');
      const tier = v('tier');

      const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      if (btn) btn.disabled = true;
      if (msg) msg.textContent = 'Sending your application…';

      fetch('/api/waitlist', {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, instagram, source: `program-application${tier ? ':' + tier : ''}` }),
      }).catch(() => {});

      const fields: Record<string, string> = {
        Program: 'Goddess Creator 1:1 Program (New Year 2027)',
        Name: name,
        Email: email,
        WhatsApp: whatsapp,
        Instagram: instagram,
        Country: country,
      };
      if (tier) fields.Tier = TIER_NAMES[tier] || tier;
      fields['Applied from'] = location.pathname;

      const sent = await sendToInbox(`Goddess Creator 1:1 application: ${name} (${instagram})`, fields);
      if (sent === 'fail') {
        if (btn) btn.disabled = false;
        if (msg) msg.textContent = 'That didn’t go through. Try again, or DM me GODDESS on Instagram @allaia.power.';
        return;
      }
      try { localStorage.setItem(APPLIED_KEY, '1'); } catch { /* ignore */ }
      form.hidden = true;
      if (msg) msg.textContent = '';
      if (done) { done.hidden = false; done.focus?.(); }
    });
  });
}
