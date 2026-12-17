// Every signup form marked data-mail="<subject>" is emailed to Allaia
// (through FormSubmit, the same service as the application form), and still
// added to the newsletter at the form's action. Loaded by BaseLayout.
export const INBOX = 'allaiapower@gmail.com';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

function wire(form: HTMLFormElement) {
  if (form.dataset.mailReady) return;
  form.dataset.mailReady = '1';
  const honey = document.createElement('input');
  Object.assign(honey, { type: 'text', name: '_honey', tabIndex: -1, autocomplete: 'off' });
  honey.setAttribute('aria-hidden', 'true');
  honey.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
  form.append(honey);

  const note = document.createElement('p');
  note.setAttribute('role', 'status');
  note.className = 'mail-note';
  note.style.cssText = 'flex-basis:100%;margin-top:.25rem;font:500 .9rem/1.45 Inter,sans-serif;';
  note.hidden = true;
  form.after(note);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    if (String(fd.get('_honey') || '')) return; // robots only
    const btn = form.querySelector<HTMLButtonElement>('button[type=submit],button:not([type])');
    const label = btn?.innerHTML;
    if (btn) { btn.disabled = true; btn.style.opacity = '0.6'; }

    const fields: Record<string, string> = {};
    fd.forEach((v, k) => { if (!k.startsWith('_') && typeof v === 'string' && v.trim()) fields[k[0].toUpperCase() + k.slice(1)] = v.trim(); });
    const ok = await fetch(`https://formsubmit.co/ajax/${INBOX}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ _subject: form.dataset.mail, _template: 'table', _captcha: 'false', ...fields, Page: location.origin + location.pathname }),
    }).then(async (r) => r.ok && String((await r.json().catch(() => ({}))).success) === 'true').catch(() => false);

    // Keep the newsletter list growing too.
    if (form.action && /beehiiv\.com/.test(form.action)) {
      const nf = new FormData();
      if (fields.Email) nf.append('email', fields.Email);
      fetch(form.action, { method: 'POST', mode: 'no-cors', body: nf }).catch(() => {});
    }

    if (ok) {
      const msg = form.dataset.thanks || 'You are in. Watch your inbox.';
      note.innerHTML = esc(msg);
      note.hidden = false;
      form.style.display = 'none';
      return;
    }
    if (btn) { btn.disabled = false; btn.style.opacity = ''; if (label) btn.innerHTML = label; }
    note.innerHTML = `That did not go through. Try again, or email <a href="mailto:${INBOX}" style="text-decoration:underline">${INBOX}</a>.`;
    note.hidden = false;
  });
}

export function initMailForms() {
  document.querySelectorAll<HTMLFormElement>('form[data-mail]').forEach(wire);
}
