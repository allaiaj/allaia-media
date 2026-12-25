// Goddess Creator Program — her profile and her natal chart, read as a brand.
// The chart engine (and its astronomy library) loads only when it is needed.
// Birth details are saved with her login; only the three sign numbers can reach
// the community, and only if she says so.
import type { Birth, Chart, Placement } from './natal';

export type Big3 = { sun: number; moon: number; moonAlt?: number; asc?: number };
export type Profile = { name: string; handle: string; becoming?: string; circle?: boolean; shareSigns?: boolean };

type SignRead = Record<string, any> & { keywords: string[]; palette: [string, string][]; content: string[]; affirmation: string };
type Astro = {
  signReads: SignRead[];
  planetRoles: Record<string, { label: string; field: string; short: string }>;
  outerPlanets: Record<string, string>;
  houses: { area: string; today: string }[];
  elementStyles: Record<string, { title: string; body: string }>;
  chartNotes: Record<string, string>;
};

type Ctx = {
  astro: Astro;
  get: () => { profile: Profile; birth?: Birth; big3?: Big3; chartText?: string };
  set: (patch: { profile?: Profile; birth?: Birth | undefined; big3?: Big3 | undefined; chartText?: string }) => void;
  toast: (m: string) => void;
  copy: (t: string) => void;
  renderMe: () => void;
  addAffirmation: (a: string) => boolean;
  onProfileChange: () => void;
};

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll(sel)] as T[];
const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const SIGN_NAMES = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const G = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'].map((g) => g + '︎');
export const signGlyph = (i: number) => G[i];
const ord = (n: number) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

/** "☉ Leo · ☽ Pisces · ↑ Scorpio", for her name line and her posts. */
export function signsLine(b?: Big3 | null, short = false): string {
  if (!b) return '';
  const n = (i: number) => (short ? SIGN_NAMES[i].slice(0, 3) : SIGN_NAMES[i]);
  const parts = [`☉︎ ${n(b.sun)}`, `☽︎ ${b.moonAlt != null ? n(b.moon) + '/' + n(b.moonAlt) : n(b.moon)}`];
  if (b.asc != null) parts.push(`↑ ${n(b.asc)}`);
  return parts.join(' · ');
}

let natal: typeof import('./natal') | null = null;
const loadNatal = async () => (natal ||= await import('./natal'));

// The city list (about 140 KB compressed) loads the first time she types.
type City = [string, string, string, number, number, number];
let cities: { tz: string[]; c: City[] } | null = null;
async function loadCities() {
  if (cities) return cities;
  const r = await fetch('/data/goddess-cities.json');
  if (!r.ok) throw new Error('cities');
  return (cities = await r.json());
}
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function initProfile(ctx: Ctx) {
  const A = ctx.astro;

  // -------------------------------------------------------------- profile
  const form = $<HTMLFormElement>('#me-form');
  const editBtn = $('#me-edit-btn');
  function renderHeader() {
    const { profile, big3 } = ctx.get();
    $('#me-handle').innerHTML = profile.handle
      ? `<a class="hover:text-ink" href="https://instagram.com/${encodeURIComponent(profile.handle)}" target="_blank" rel="noopener">@${esc(profile.handle)}</a>`
      : '';
    $('#me-becoming').textContent = profile.becoming ? `Becoming: ${profile.becoming}` : 'Who are you becoming in 2027? Add it to your profile.';
    $$('[data-me-signs]').forEach((n) => (n.textContent = signsLine(big3, n.closest('.gp-side-me') != null)));
  }
  function openForm(open: boolean) {
    form.hidden = !open;
    editBtn.setAttribute('aria-expanded', String(open));
    if (!open) return;
    const p = ctx.get().profile;
    $<HTMLInputElement>('#me-name').value = p.name;
    $<HTMLInputElement>('#me-handle-in').value = p.handle ? '@' + p.handle : '';
    $<HTMLInputElement>('#me-becoming-in').value = p.becoming || '';
    $<HTMLInputElement>('#me-circle').checked = p.circle !== false;
    $<HTMLInputElement>('#me-share-signs').checked = p.shareSigns !== false;
    $<HTMLInputElement>('#me-name').focus();
  }
  editBtn.addEventListener('click', () => openForm(form.hidden));
  $('#me-cancel').addEventListener('click', () => openForm(false));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $<HTMLInputElement>('#me-name').value.trim().slice(0, 40);
    if (!name) return;
    const handle = $<HTMLInputElement>('#me-handle-in').value.trim().replace(/^@/, '');
    ctx.set({
      profile: {
        name,
        handle: /^[A-Za-z0-9._]{1,30}$/.test(handle) ? handle : '',
        becoming: $<HTMLInputElement>('#me-becoming-in').value.trim().replace(/\s+/g, ' ').slice(0, 120),
        circle: $<HTMLInputElement>('#me-circle').checked,
        shareSigns: $<HTMLInputElement>('#me-share-signs').checked,
      },
    });
    openForm(false);
    ctx.renderMe();
    renderHeader();
    ctx.onProfileChange();
    ctx.toast('Profile saved');
  });

  // --------------------------------------------------------- birth details
  const bForm = $<HTMLFormElement>('#birth-form');
  const place = $<HTMLInputElement>('#birth-place');
  const list = $('#birth-places');
  const noTime = $<HTMLInputElement>('#birth-notime');
  const time = $<HTMLInputElement>('#birth-time');
  let chosen: { place: string; lat: number; lng: number; tz: string } | null = null;
  let options: City[] = [];
  let active = -1;

  noTime.addEventListener('change', () => { time.disabled = noTime.checked; if (noTime.checked) time.value = ''; });

  // The region shows only when two cities share a name (London, UK and London, Canada).
  let shared: Set<string> | null = null;
  const label = (c: City) => {
    if (!shared && cities) {
      const seen = new Set<string>(); shared = new Set();
      for (const x of cities.c) { const k = fold(x[0]); if (seen.has(k)) shared.add(k); seen.add(k); }
    }
    const region = shared?.has(fold(c[0])) && c[1] && fold(c[1]) !== fold(c[0]) ? c[1] : '';
    return [c[0], region, c[2]].filter(Boolean).join(', ');
  };
  function showOptions() {
    list.hidden = !options.length;
    place.setAttribute('aria-expanded', String(!!options.length));
    list.innerHTML = options.map((c, i) => `<li role="option" id="place-${i}" aria-selected="${i === active}" data-i="${i}">${esc(label(c))}</li>`).join('');
    if (active >= 0) place.setAttribute('aria-activedescendant', `place-${active}`);
    else place.removeAttribute('aria-activedescendant');
  }
  function choose(i: number) {
    const c = options[i];
    if (!c || !cities) return;
    chosen = { place: label(c), lat: c[3], lng: c[4], tz: cities.tz[c[5]] };
    place.value = chosen.place;
    options = []; active = -1;
    showOptions();
  }
  let searchSeq = 0;
  place.addEventListener('input', async () => {
    chosen = null;
    const q = fold(place.value.trim());
    const seq = ++searchSeq;
    if (q.length < 2) { options = []; showOptions(); return; }
    try { await loadCities(); } catch { $('#birth-err').textContent = 'The city list did not load. Check your connection and try again.'; return; }
    if (seq !== searchSeq || !cities) return;
    // The list is sorted by population, so the best-known match comes first.
    const starts: City[] = [], has: City[] = [];
    for (const c of cities.c) {
      const n = fold(c[0]);
      if (n.startsWith(q)) starts.push(c);
      else if (has.length < 8 && (n.includes(q) || fold(label(c)).includes(q))) has.push(c);
      if (starts.length >= 8) break;
    }
    options = [...starts, ...has].slice(0, 8);
    active = options.length ? 0 : -1;
    showOptions();
  });
  place.addEventListener('keydown', (e) => {
    if (list.hidden) return;
    if (e.key === 'ArrowDown') { active = Math.min(options.length - 1, active + 1); showOptions(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { active = Math.max(0, active - 1); showOptions(); e.preventDefault(); }
    else if (e.key === 'Enter' && active >= 0) { choose(active); e.preventDefault(); }
    else if (e.key === 'Escape') { options = []; showOptions(); }
  });
  list.addEventListener('mousedown', (e) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>('[data-i]');
    if (li) { e.preventDefault(); choose(Number(li.dataset.i)); }
  });
  place.addEventListener('blur', () => setTimeout(() => { options = []; showOptions(); }, 120));
  place.addEventListener('focus', () => { loadCities().catch(() => {}); });

  bForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#birth-err');
    err.textContent = '';
    const date = $<HTMLInputElement>('#birth-date').value;
    if (!date) { err.textContent = 'Add your date of birth.'; return; }
    if (!noTime.checked && !time.value) { err.textContent = 'Add your time of birth, or tick "I don\'t know my time".'; return; }
    if (!chosen) {
      // She typed a city but did not pick from the list: take the best match.
      if (options.length) choose(0);
      if (!chosen) { err.textContent = 'Choose your city from the list.'; return; }
    }
    const birth: Birth = { date, time: noTime.checked ? undefined : time.value, ...chosen };
    const n = await loadNatal();
    const c = n.chartFromBirth(birth);
    const big3: Big3 = { sun: c.planets[0].sign, moon: c.planets[1].sign, ...(c.planets[1].alt != null ? { moonAlt: c.planets[1].alt } : {}), ...(c.asc ? { asc: c.asc.sign } : {}) };
    ctx.set({ birth, big3 });
    ctx.onProfileChange();
    ctx.renderMe();
    renderHeader();
    await renderChart();
    $('#chart-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
    ctx.toast('Your chart is ready');
  });

  $('#birth-edit').addEventListener('click', () => {
    const b = ctx.get().birth;
    bForm.hidden = false;
    $('#birth-edit').hidden = true;
    if (b) {
      $<HTMLInputElement>('#birth-date').value = b.date;
      time.value = b.time || '';
      noTime.checked = !b.time;
      time.disabled = !b.time;
      place.value = b.place;
      chosen = { place: b.place, lat: b.lat, lng: b.lng, tz: b.tz };
    }
    $<HTMLInputElement>('#birth-date').focus();
  });

  // ------------------------------------------------------------ the chart
  const read = (sign: number) => A.signReads[sign];
  const houseLine = (p: Placement) => (p.house ? `${ord(p.house)} house · ${A.houses[p.house - 1].area}` : '');

  async function renderChart() {
    const { birth } = ctx.get();
    $('#chart-out').hidden = !birth;
    bForm.hidden = !!birth;
    $('#birth-edit').hidden = !birth;
    $('#birth-title').innerHTML = birth ? 'Your goddess <span class="italic gp-accent">chart</span>' : 'Your chart is your <span class="italic gp-accent">brand blueprint</span>';
    $('#birth-lead').textContent = birth
      ? 'Your natal chart, read for the brand you are building. Tap any placement to copy what it says.'
      : 'Add the day, time and place you were born. Your natal chart shows the brand you are here to build, your aesthetic, your voice and how money comes to you.';
    if (!birth) return;
    const n = await loadNatal();
    const c = n.chartFromBirth(birth);
    const text = chartSummary(c);
    if (ctx.get().chartText !== text) ctx.set({ chartText: text });
    const [y, m, d] = birth.date.split('-').map(Number);
    const born = new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    $('#chart-born').textContent = `${born}${birth.time ? ' · ' + birth.time : ''} · ${birth.place}`;
    $('#chart-wheel').innerHTML = $('#home-wheel').innerHTML = n.wheelSVG(c);

    const sun = c.planets[0], moon = c.planets[1];
    const big = [
      { p: sun, title: 'Sun', role: 'Your brand essence', text: read(sun.sign).essence },
      { p: moon, title: 'Moon', role: 'What feeds you', text: read(moon.sign).nourish, alt: moon.alt },
      c.asc ? { p: c.asc, title: 'Rising', role: 'How they see you first', text: read(c.asc.sign).aesthetic } : null,
    ];
    $('#big-three').innerHTML = big.map((b) => b
      ? `<article class="gp-card gp-big3" data-el="${n.elementOf(b.p.sign)}">
          <span class="gp-big3-glyph" aria-hidden="true">${n.SIGN_GLYPHS[b.p.sign]}</span>
          <div class="min-w-0">
            <p class="gp-eyebrow">${b.title} in ${SIGN_NAMES[b.p.sign]}${b.alt != null ? ` or ${SIGN_NAMES[b.alt]}` : ''} · ${b.role}</p>
            <p class="mt-2 font-display text-[1.6rem] leading-tight">${read(b.p.sign).keywords.join(' · ')}</p>
            <p class="mt-2 text-ink-soft">${esc(b.text)}</p>
          </div>
        </article>`
      : `<article class="gp-card gp-big3 is-empty"><span class="gp-big3-glyph" aria-hidden="true">↑</span><div><p class="gp-eyebrow">Rising · How they see you first</p>
          <p class="mt-2 text-ink-soft">${esc(A.chartNotes.noTime)}</p></div></article>`).join('');

    renderToday(c);

    // Blueprint: each personal point, in creator language.
    const points: Placement[] = [sun, ...(c.asc ? [c.asc] : []), moon, ...c.planets.slice(2, 7), ...(c.mc ? [c.mc] : [])];
    $('#blueprint').innerHTML = points.map((p) => {
      const role = A.planetRoles[p.key];
      return `<button type="button" class="gp-card gp-blue" data-blue="${p.key}">
        <p class="gp-eyebrow">${role.label}</p>
        <p class="mt-3 flex items-baseline gap-2 font-display text-[1.55rem] leading-tight"><span class="gp-accent" aria-hidden="true">${p.glyph}</span>${p.name} in ${SIGN_NAMES[p.sign]}${p.key === 'moon' && p.alt != null ? ` or ${SIGN_NAMES[p.alt]}` : ''}${p.retro ? ' <small class="text-sm text-ink-mute">retrograde</small>' : ''}</p>
        <p class="mt-2 text-ink-soft">${esc(read(p.sign)[role.field])}</p>
        ${p.house ? `<p class="mt-3 text-xs uppercase tracking-[0.14em] text-ink-mute">${houseLine(p)}</p>` : ''}
      </button>`;
    }).join('');

    // Elements and palette
    const els = Object.entries(c.elements) as [string, number][];
    const total = els.reduce((a, [, v]) => a + v, 0) || 1;
    const lead = [...els].sort((a, b) => b[1] - a[1])[0][0];
    $('#element-title').textContent = A.elementStyles[lead].title;
    $('#element-body').textContent = A.elementStyles[lead].body;
    $('#element-bars').innerHTML = els.map(([k, v]) => `<div class="gp-el-row" data-el="${k}"><span>${k}</span><span class="gp-el-bar"><i style="width:${Math.round((v / total) * 100)}%"></i></span><b>${Math.round((v / total) * 100)}%</b></div>`).join('');
    const pal = [...read(c.asc ? c.asc.sign : sun.sign).palette, ...read(c.planets[3].sign).palette.slice(0, 2)];
    const seen = new Set<string>();
    $('#chart-palette').innerHTML = pal.filter(([, hex]) => !seen.has(hex) && seen.add(hex)).map(([name, hex]) =>
      `<button type="button" class="gp-swatch" data-copy-hex="${hex}" aria-label="Copy ${name}, ${hex}"><i style="background:${hex}"></i><span>${esc(name)}<small>${hex}</small></span></button>`).join('');

    const content = [...read(sun.sign).content.slice(0, 2), ...read(c.asc ? c.asc.sign : moon.sign).content.slice(0, 2), read(c.planets[4].sign).content[0]];
    $('#chart-content').innerHTML = [...new Set(content)].map((x) => `<li>${esc(x)}</li>`).join('');
    $('#chart-aff').textContent = read(sun.sign).affirmation;

    $('#placements').innerHTML = [...c.planets, ...(c.asc ? [c.asc, c.mc!] : [])].map((p) => {
      const role = A.planetRoles[p.key];
      const note = role ? role.short : A.outerPlanets[p.key] || '';
      return `<tr><th scope="row" class="font-normal"><span class="gp-accent" aria-hidden="true">${p.glyph}</span> ${p.name}${p.retro ? ' <small class="inline text-ink-mute">R</small>' : ''}</th>
        <td>${n.SIGN_GLYPHS[p.sign]} ${SIGN_NAMES[p.sign]}${p.key === 'moon' && p.alt != null ? ` / ${SIGN_NAMES[p.alt]}` : ''}</td>
        <td>${n.fmtDeg(p)}</td><td>${p.house || '—'}</td><td class="text-ink-soft">${esc(note)}</td></tr>`;
    }).join('');
    $('#chart-note').textContent = c.hasTime ? A.chartNotes.houses : A.chartNotes.noTime;
  }

  /** One line for AI prompts: "Sun in Leo, Moon in Pisces, Rising in Scorpio, ..." */
  function chartSummary(c: Chart) {
    const pts = [...c.planets.slice(0, 7), ...(c.asc ? [c.asc, c.mc!] : [])];
    return pts.map((p) => `${p.name} in ${SIGN_NAMES[p.sign]}${p.house ? ` (${ord(p.house)} house)` : ''}`).join(', ');
  }

  /** Where the Moon is today, read against her chart. */
  function renderToday(c: Chart) {
    if (!natal) return;
    const moonLon = natal.longitude(natal.PLANETS[1].body, new Date());
    const ms = Math.floor(moonLon / 30);
    const from = c.asc ? c.asc.sign : c.planets[0].sign;
    const h = ((ms - from + 12) % 12) + 1;
    const hd = A.houses[h - 1];
    const home = ms === c.planets[0].sign ? 'The Moon is in your sun sign today. Your energy is high and people notice you. ' : '';
    const html = `<p class="gp-eyebrow">Today for you · Moon in ${SIGN_NAMES[ms]}</p>
      <p class="mt-3 font-display text-[1.7rem] leading-tight">Your ${ord(h)} house of <span class="italic gp-accent">${esc(hd.area)}</span></p>
      <p class="mt-2 text-ink-soft">${home}${esc(hd.today)}</p>
      ${c.asc ? '' : '<p class="mt-2 text-xs text-ink-mute">Counted from your sun sign. Add your birth time for your exact houses.</p>'}`;
    $('#astro-today').innerHTML = html;
    const homeCard = document.querySelector('#home-astro');
    if (homeCard) {
      homeCard.innerHTML = `<span class="gp-accent" aria-hidden="true">${G[ms]}</span> Moon in ${SIGN_NAMES[ms]} · your ${ord(h)} house. ${esc(hd.today)}`;
      (homeCard as HTMLElement).hidden = false;
    }
  }

  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const sw = t.closest<HTMLElement>('[data-copy-hex]');
    if (sw) { ctx.copy(sw.dataset.copyHex!); return; }
    const bl = t.closest<HTMLElement>('[data-blue]');
    if (bl) { ctx.copy(bl.innerText.replace(/\n{2,}/g, '\n').trim()); return; }
  });
  $('#chart-aff-add').addEventListener('click', () => {
    const a = $('#chart-aff').textContent || '';
    ctx.toast(ctx.addAffirmation(a) ? 'Added to your affirmations' : 'Already in your affirmations');
  });
  $('#blueprint-copy').addEventListener('click', () => {
    const t = ctx.get().chartText;
    if (t) ctx.copy(`My natal chart, for my brand: ${t}.\n\nUse it to shape my brand voice, aesthetic and content ideas.`);
  });

  /** Called on every app render. */
  function render() {
    renderHeader();
    if (ctx.get().birth) renderChart();
    else { $('#chart-out').hidden = true; bForm.hidden = false; $('#birth-edit').hidden = true; }
  }
  return { render };
}
