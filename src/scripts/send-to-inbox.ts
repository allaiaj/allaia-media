// Sends a form to Allaia's inbox through FormSubmit, from the visitor's
// browser. Used by every form on the site.
//
// FormSubmit only delivers for an inbox it has activated, for the site the
// form is on. allaiaj.luise@gmail.com is activated for www.allaiamedia.com,
// so every form goes there with a copy to allaiapower@gmail.com. (Its
// activation emails to allaiapower@gmail.com never arrived, and it refuses
// requests from servers, so this has to run in the browser, on
// www.allaiamedia.com.)
export const INBOX_TO = 'allaiaj.luise@gmail.com';
export const INBOX_CC = 'allaiapower@gmail.com';

export type SendResult = 'ok' | 'pending' | 'fail';

/**
 * 'ok' when FormSubmit confirms it, 'fail' when it refuses, 'pending' when it
 * is slow to answer: the request keeps going (keepalive), even if she leaves.
 */
export function sendToInbox(subject: string, fields: Record<string, string>, waitMs = 12000): Promise<SendResult> {
  const sending: Promise<SendResult> = fetch(`https://formsubmit.co/ajax/${INBOX_TO}`, {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ _subject: subject, _cc: INBOX_CC, _template: 'table', _captcha: 'false', ...fields }),
  })
    .then(async (r) => (r.ok && String((await r.json().catch(() => ({}))).success) === 'true' ? 'ok' : 'fail') as SendResult)
    .catch(() => 'fail' as SendResult);
  return Promise.race([sending, new Promise<SendResult>((r) => setTimeout(() => r('pending'), waitMs))]);
}
