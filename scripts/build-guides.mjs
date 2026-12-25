// Makes public/guides/<id>.pdf from src/data/goddess-guides.ts.
// Run: node scripts/build-guides.mjs   (needs Node 22.18+ and Playwright)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { guides } from '../src/data/goddess-guides.ts';
let pw;
for (const from of [import.meta.url, '/usr/lib/']) { try { pw = createRequire(from)('playwright'); break; } catch { /* next */ } }
const root = new URL('..', import.meta.url).pathname;
const font = (f) => `data:font/woff2;base64,${readFileSync(`${root}public/fonts/${f}.woff2`).toString('base64')}`;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const css = `
@font-face{font-family:S;src:url(${font('instrument-serif-latin-400-normal')})}
@font-face{font-family:S;font-style:italic;src:url(${font('instrument-serif-latin-400-italic')})}
@font-face{font-family:I;src:url(${font('inter-latin-400-normal')})}
@font-face{font-family:I;font-weight:600;src:url(${font('inter-latin-600-normal')})}
@page{size:A5;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:10pt/1.5 I;color:#1a1a1a;-webkit-print-color-adjust:exact}
section{width:148mm;height:210mm;padding:15mm 14mm 16mm;position:relative;break-after:page;overflow:hidden;background:#FFFDF9;display:flex;flex-direction:column}
section:last-child{break-after:auto}
.cover{background:linear-gradient(155deg,var(--a),var(--b) 55%,var(--c));justify-content:space-between}
.cover h1{font:400 45pt/1 S;letter-spacing:-.02em;margin-bottom:7mm}.cover p{font:italic 17pt/1.3 S;max-width:100mm}
.small{font-size:9pt}h2{font:400 25pt/1.1 S;margin-bottom:5mm}
.intro{background:linear-gradient(155deg,var(--a),var(--b) 55%,var(--c));justify-content:center;gap:6mm}.intro p{font:19pt/1.35 S}
ol{list-style:none;display:grid;gap:6mm}li.i p{font-size:11pt;line-height:1.45}li.i{display:grid;grid-template-columns:11mm 1fr}li.i>b{font:italic 21pt/1 S;color:#8E3D2F}
li.i h3{font:400 17pt/1.2 S;margin-bottom:1mm}
.short{border-radius:6mm;padding:7mm;background:linear-gradient(135deg,var(--a),var(--b));}.short li{padding:1.4mm 0;display:flex;gap:3mm;align-items:center}
.box{width:4mm;height:4mm;border:.3mm solid #1a1a1a;border-radius:50%;background:#fff;flex:none}
.aff{font:italic 23pt/1.25 S;text-align:center;text-wrap:balance;margin:auto 0;padding:0 6mm}
.q{flex:1;display:flex;flex-direction:column}.q h3{font:400 15pt/1.2 S}.q i{flex:1;border-bottom:.25mm solid #cfc4b8}.short li{font-size:11pt}
footer{position:absolute;left:14mm;right:14mm;bottom:8mm;display:flex;justify-content:space-between;font-size:8pt;color:#5d554d}
.note{font-size:8pt;color:#5d554d;margin-top:auto;padding-top:4mm}`;
const page = (g) => {
  const half = Math.ceil(g.items.length / 2);
  const foot = (n) => `<footer><span>${esc(g.title)}</span><span>${n}</span></footer>`;
  const list = (from, to) => `<ol>${g.items.slice(from, to).map((x, i) => `<li class="i"><b>${from + i + 1}</b><div><h3>${esc(x.t)}</h3><p>${esc(x.b)}</p></div></li>`).join('')}</ol>`;
  return `<!doctype html><html lang="en"><title>${esc(g.title)}</title><style>:root{--a:${g.look[0]};--b:${g.look[1]};--c:${g.look[2]}}${css}</style>
  <section class="cover"><span class="small">Goddess Creator Club</span><div><h1>${esc(g.title)}</h1><p>${esc(g.line)}</p></div><span class="small">Allaia</span></section>
  <section class="intro">${g.intro.map((p) => `<p>${esc(p)}</p>`).join('')}</section>
  <section><h2>The essentials</h2>${list(0, half)}${foot(3)}</section>
  <section>${list(half)}${g.note ? `<p class="note">${esc(g.note)}</p>` : ''}${foot(4)}</section>
  <section><div class="short"><h2>${esc(g.short.title)}</h2><ul style="list-style:none">${g.short.steps.map((s) => `<li><span class="box"></span>${esc(s)}</li>`).join('')}</ul></div><p class="aff">${esc(g.affirmation)}</p>${foot(5)}</section>
  <section style="gap:4mm"><h2 style="margin:0">Make it yours</h2>${g.prompts.map((p) => `<div class="q"><h3>${esc(p)}</h3>${'<i></i>'.repeat(5)}</div>`).join('')}${foot(6)}</section></html>`;
};
mkdirSync(`${root}public/guides`, { recursive: true });
const b = await pw.chromium.launch();
for (const g of guides) {
  const p = await b.newPage({ viewport: { width: 559, height: 794 } });
  await p.setContent(page(g)); await p.evaluate(() => document.fonts.ready);
  const over = await p.evaluate(() => [...document.querySelectorAll('section')].map((s, i) => {
    const foot = s.querySelector('footer'); const kids = [...s.children].filter((c) => c !== foot);
    const end = Math.max(...kids.map((c) => c.getBoundingClientRect().bottom)); return foot && end > foot.getBoundingClientRect().top ? i + 1 : 0;
  }).filter(Boolean));
  if (over.length) { console.error(`${g.id}: too much text on page ${over}`); process.exitCode = 1; }
  await p.pdf({ path: `${root}public/guides/${g.id}-essentials.pdf`, preferCSSPageSize: true, printBackground: true, tagged: true });
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/guide-${g.id}.png`, fullPage: true });
  await p.close();
}
await b.close();
