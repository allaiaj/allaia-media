// Every form on the site posts here: POST /api/forms { form, fields, page }.
// This function emails it to Allaia through FormSubmit.
//
// Why a function and not FormSubmit straight from the browser: FormSubmit
// asks you to activate an inbox again for every new page or subdomain a form
// lives on, and its activation emails to allaiapower@gmail.com never
// arrived. allaiaj.luise@gmail.com is activated for allaiamedia.com, so every
// form is sent from here as that one known form, with a copy to
// allaiapower@gmail.com. Change the inboxes with FORMS_TO and FORMS_CC in
// Vercel.
//
// FormSubmit can be slow to answer. We wait a few seconds; if it has not
// answered by then the email keeps sending in the background and she is told
// it is on its way. Every submission is also written to the Vercel logs
// ("form:"), so none is lost even if the email fails.
import { waitUntil } from '@vercel/functions';

const TO = () => process.env.FORMS_TO || 'allaiaj.luise@gmail.com';
const CC = () => process.env.FORMS_CC || 'allaiapower@gmail.com';
const ACTIVATED_PAGE = 'https://allaiamedia.com/the-architecture';

// Only these forms, with these subjects. Keeps the endpoint from being used
// to send anything else.
const FORMS = {
  club: (f) => `Goddess Creator Club waitlist: ${f.Name || 'new signup'}`,
  newsletter: () => 'Newsletter signup',
  'program-waitlist': () => 'Goddess Creator Program waitlist',
  application: (f) => `Application — The Architecture${f.Name ? ': ' + f.Name : ''}`,
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

const label = (k) => k.replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase()).slice(0, 40);

let lastDetail = '';

function send(subject, fields) {
  return fetch(`https://formsubmit.co/ajax/${TO()}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Referer: ACTIVATED_PAGE,
      Origin: 'https://allaiamedia.com',
    },
    body: JSON.stringify({ _subject: subject, _cc: CC(), _template: 'table', _captcha: 'false', ...fields }),
  })
    .then(async (r) => {
      const body = await r.json().catch(() => ({}));
      const ok = r.ok && String(body.success) === 'true';
      if (!ok) console.error('form: not delivered', r.status, body.message || '');
      lastDetail = ok ? '' : `${r.status} ${String(body.message || '').slice(0, 160)}`;
      return ok;
    })
    .catch((e) => { console.error('form: send failed', e.message); lastDetail = 'network ' + e.message; return false; });
}

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, message: 'Something went wrong. Try again.' }, 400); }
  const subjectOf = FORMS[body.form];
  if (!subjectOf) return json({ ok: false, message: 'Unknown form.' }, 400);
  const raw = body.fields && typeof body.fields === 'object' ? body.fields : {};
  if (raw._honey || raw.website) return json({ ok: true }); // robots only

  const fields = {};
  for (const [k, v] of Object.entries(raw).slice(0, 30)) {
    if (k.startsWith('_') || k === 'website' || typeof v !== 'string') continue;
    const val = v.replace(/\r/g, '').trim().slice(0, 4000);
    if (val) fields[label(k)] = val;
  }
  const email = fields.Email || '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false, error: 'email', message: 'Check your email address.' }, 400);
  const page = String(body.page || '').slice(0, 200);
  if (page) fields.Page = page;

  const subject = subjectOf(fields).slice(0, 140);
  console.log('form:', JSON.stringify({ subject, fields }));

  const sending = send(subject, fields);
  const answer = await Promise.race([sending, new Promise((r) => setTimeout(() => r('later'), 8000))]);
  if (answer === 'later') { waitUntil(sending); return json({ ok: true, queued: true }); }
  if (answer) return json({ ok: true });
  return json({ ok: false, message: 'That did not go through. Try again in a moment.', detail: lastDetail }, 502);
}

