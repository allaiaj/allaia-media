// Goddess Creator Program — member app behaviour.
// A member's own work is saved to localStorage under one key, so a backup is
// a single JSON file. The community wall is the one shared part: it talks to
// /api/community with her access code and a private device id.
import { moonNow, upcomingMoons, moonPath, type MoonEvent } from './moon';
import { initProfile, signsLine, type Big3, type Profile } from './goddess-profile';
import type { Birth } from './natal';
import { initBrandSchool, type School } from './goddess-brand';
import { initSpoiled, type Spoil, type Wish } from './goddess-spoiled';
import { initGrow, type Results, type Plan } from './goddess-grow';
import { initCourse, type CourseState } from './goddess-course';
import { initSync, call, type Account, type SyncStatus } from './goddess-sync';
import { initClients } from './goddess-clients';
import { initBoard, forgetPhotos, type Board } from './goddess-board';
import { initChallenges } from './goddess-challenges';
import { initGoals } from './goddess-goals';
import type { Goal } from '@data/goddess-goals';
import { initRoutine } from './goddess-routine';
import { initWeek } from './goddess-week';
import type { WeekItem } from '../data/goddess-week';
import type { SchoolStep } from '../data/goddess-brand-school';
import type { AssessData } from './goddess-assess';

type Tier = 'rising' | 'creator' | 'inner';
type Slot = 'morning' | 'midday' | 'evening';
type Deal = { id: string; brand: string; contact: string; sent: string; status: string; value: number; notes: string };
type CheckIn = { water?: number; sleep?: number; move?: number; mood?: string };
type State = {
  v: 1;
  tier?: Tier;
  host?: boolean;
  code?: string;
  memberId?: string; // from before logins, no longer used
  profile: Profile;
  birth?: Birth;
  big3?: Big3;
  checks: Record<string, boolean>;
  notes: Record<string, string>;
  brand: Record<string, string>;
  routine: string[]; // legacy: the first version's morning routine
  routines?: Record<Slot, string[]>;
  week?: WeekItem[]; // her calendar
  board?: Board; // her vision board
  goals?: Goal[]; // her list for 2027
  daily: Record<string, Record<string, boolean>>; // yyyy-mm-dd -> item -> done
  checkin: Record<string, CheckIn>;
  ritualLog: { id: string; date: string }[];
  favs?: string[];
  myAffirmations?: string[];
  results?: Results;
  plan?: Plan;
  kit?: Record<string, string>;
  affirmLog?: string[]; // yyyy-mm-dd of each mirror practice
  bankSaved?: string[];
  chartText?: string;
  bankUsed?: string[];
  school?: School;
  course?: CourseState;
  spoils?: Spoil[];
  wishes?: Wish[];
  deals: Deal[];
};

type Ritual = { id: string; title: string; kind: string; when: string; minutes: number; intro: string; need: string[]; steps: string[]; prompts: string[]; close: string };
type Member = { who: string; name: string; handle: string; becoming: string; signs: (number | null)[] | null; host: boolean; me: boolean };
type Post = { id: string; category: string; text: string; name: string; handle: string; host: boolean; signs?: (number | null)[] | null; who?: string; at: number; mine: boolean; hearts: number; hearted: boolean; replies: { id: string; text: string; name: string; host: boolean; at: number; mine: boolean }[] };

type AppData = {
  course: any;
  spoiled: { intro: { eyebrow: string; title: string; accent: string; lead: string }; kinds: { id: string; label: string; glyph: string }[]; questions: string[]; principles: { h: string; p: string }[]; ritualId: string };
  school: { steps: SchoolStep[]; bible: { title: string; accent: string; intro: string; ai: string } };
  assess: AssessData & { hobbyGroups: string[]; intro: { title: string; accent: string; lead: string; privacy: string } };
  program: { name: string; startDate: string; totalDays: number; liveWeeks: number; callTime: string; groupCalls: boolean; links: Record<string, string> };
  tiers: Record<Tier, { name: string; short: string; rank: number }>;
  weeks: { n: number; title: string; part: string; walkAway: string; callDate: string }[];
  roadmap: { week: number; theme: string; tasks: string[] }[];
  prompts: { id: string; category: string; title: string; use: string; prompt: string; tier?: Tier }[];
  defaultMorningRoutine: string[];
  confidenceRitual: string[];
  affirmations: string[];
  affirmationThemes: { id: string; title: string; line: string; items: string[] }[];
  outreachStatuses: string[];
  followUpDays: number[];
  pitchTemplates: { id: string; title: string; subject?: string; body: string }[];
  accessHashes: Record<string, Tier>;
  hostHashes: string[];
  rituals: Ritual[];
  ritualKinds: Record<string, string>;
  slots: { id: Slot; label: string; hint: string }[];
  pillars: { id: string; title: string; habits: { text: string; slot: Slot }[] }[];
  habitLibrary: Record<Slot, [string, string][]>;
  challengeIdeas: Record<'week' | 'day', [string, string][]>;
  routineTemplates: { id: string; title: string; routine: Record<Slot, string[]> }[];
  moods: string[];
  postCategories: { id: string; label: string; placeholder: string }[];
  communityPrompts: string[];
  astro: any;
  selfReads: any[];
  week: any;
  guides: any[];
  goalData: any;
  life: { areas: any[]; lifeSigns: string[]; lifePlanets: Record<string, string> };
  noteTitles: Record<string, string>;
  grow: any;
  bank: { s: string; g: string; t: string; title?: string; steps?: string[] }[];
  bankSections: { id: string; title: string; lead: string }[];
};

const KEY = 'gcp:v1';
const DAY = 86_400_000;
const SLOTS: Slot[] = ['morning', 'midday', 'evening'];
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll(sel)] as T[];
const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// Local calendar dates, so "today" flips at her midnight, not UTC's.
const isoLocal = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseLocal = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const daysBetween = (a: Date, b: Date) => Math.round((parseLocal(isoLocal(b)).getTime() - parseLocal(isoLocal(a)).getTime()) / DAY);
const fmt = (d: Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => d.toLocaleDateString('en-GB', opts);
const today = () => isoLocal(new Date());
const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`;

const svg = (paths: string, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICON = {
  heart: svg('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'),
  reply: svg('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'),
  bookmark: svg('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>'),
  check: svg('<path d="M20 6 9 17l-5-5"/>'),
  copy: svg('<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'),
  trash: svg('<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>'),
  pin: svg('<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>'),
  drop: svg('<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>'),
};

function load(): State {
  const blank: State = {
    v: 1, profile: { name: '', handle: '' }, checks: {}, notes: {}, brand: {}, routine: [], daily: {},
    checkin: {}, ritualLog: [], deals: [],
  };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    return raw && raw.v === 1 ? { ...blank, ...raw, profile: { ...blank.profile, ...(raw.profile || {}) } } : blank;
  } catch {
    return blank;
  }
}

export function initProgramApp() {
  const data: AppData = JSON.parse($('#gp-data').textContent || '{}');
  let state = load();

  // First run, or moving up from the first version (one morning list).
  const withRoutines = (s: State) => {
    s.routines ||= {
      morning: s.routine?.length ? [...s.routine] : [...data.defaultMorningRoutine],
      midday: ['20-minute walk', 'Two litres of water'],
      evening: ['Skincare, morning and night', 'Phone out of the bedroom'],
    };
    return s;
  };
  withRoutines(state);
  const routines = () => state.routines!;

  // Her login. Work is saved here first, then to her account.
  let stale = false; // newer work arrived while she was typing
  let gone = false; // signed out: write nothing more
  const BLANK = { v: 1, profile: { name: '', handle: '' }, checks: {}, notes: {}, brand: {}, routine: [], daily: {}, checkin: {}, ritualLog: [], deals: [] };
  const sync = initSync({
    get: () => state,
    replace: (work) => {
      const { tier, host, code } = state;
      state = withRoutines({ ...structuredClone(BLANK), ...work, tier, host, code } as State);
      localStorage.setItem(KEY, JSON.stringify(state));
      stale = true;
      const typing = document.activeElement?.matches('input, textarea, select');
      if (!app.hidden && !typing) { renderAll(); route(); }
    },
    progress: () => courseUI.progress(),
    onStatus: (s) => { showStatus(s); if (s === 'saved') boardUI?.sync(); },
  });

  let boardUI: ReturnType<typeof initBoard> | null = null;
  let saveTimer = 0;
  const save = () => {
    if (gone) return;
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      saveTimer = 0;
      try { localStorage.setItem(KEY, JSON.stringify(state)); }
      catch { toast('Could not save. Download a backup in My login.'); }
      sync.changed();
    }, 150);
  };
  // Never lose the last tap: write at once when she leaves or locks her phone.
  const flush = () => {
    if (saveTimer && !gone) {
      clearTimeout(saveTimer);
      saveTimer = 0;
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* backup prompt already shown */ }
      sync.changed();
    }
    sync.leaving();
  };
  // The app open in two tabs: when she comes back to this one, take the newest.
  let otherTab = false;
  addEventListener('storage', (e) => { if (e.key === KEY || e.key === 'gcp:acct') otherTab = true; });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && otherTab) location.reload(); });
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  save();

  const toastEl = $('#toast');
  let toastTimer = 0;
  function toast(msg: string) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-on'), 2600);
  }

  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); toast('Copied'); }
    catch {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('Copied');
    }
  }

  function download(name: string, text: string, type = 'text/plain') {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ------------------------------------------------------------------ gate
  const gate = $('#gate');
  const app = $('#app');
  const gateForm = $<HTMLFormElement>('#gate-form');
  const profileForm = $<HTMLFormElement>('#profile-form');

  async function hash(code: string) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code.trim().toUpperCase()));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  async function access(code: string): Promise<{ tier: Tier; host: boolean } | null> {
    const h = await hash(code);
    if (data.hostHashes.includes(h)) return { tier: 'inner', host: true };
    const tier = data.accessHashes[h];
    return tier ? { tier, host: false } : null;
  }

  gateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $<HTMLInputElement>('#gate-code');
    const who = await access(input.value);
    if (!who) {
      $('#gate-err').textContent = 'That code does not match. Check your welcome email, or email Allaia.';
      input.select();
      return;
    }
    state.tier = who.tier;
    state.host = who.host;
    state.code = input.value.trim().toUpperCase();
    if (who.host && !state.profile.name) state.profile.name = 'Allaia';
    save();
    await opened;
    if (loginsOpen) showProfile(false, { code: state.code });
    else if (!state.profile.name) showProfile();
    else enter();
  });

  // ---------------------------------------------------------------- logins
  const loginForm = $<HTMLFormElement>('#login-form');
  const resetForm = $<HTMLFormElement>('#reset-form');
  let loginsOpen = false;
  let creating: { code?: string; token?: string } | null = null;
  const only = (form: HTMLElement) => {
    gate.hidden = false;
    gate.style.display = '';
    [gateForm, profileForm, loginForm, resetForm].forEach((f) => (f.hidden = f !== form));
  };
  function showLogin(email = sync.account?.email || '') {
    only(loginForm);
    $<HTMLInputElement>('#login-email').value = email;
    $<HTMLInputElement>(email ? '#login-password' : '#login-email').focus();
  }
  /** Her account decides her level, not what is on the device. */
  function signedInAs(u: Account) {
    state.tier = u.tier;
    state.host = u.host;
    delete state.code;
    if (!state.profile.name) state.profile.name = u.name;
    save();
  }
  const busy = async (form: HTMLFormElement, err: string, fn: () => Promise<void>) => {
    const b = $<HTMLButtonElement>('button[type="submit"]', form);
    if (b.disabled) return;
    b.disabled = true;
    $(err).textContent = '';
    try { await fn(); } catch (e: any) { $(err).textContent = e.message; } finally { b.disabled = false; }
  };
  const hasWork = () => !!state.course?.at || [state.notes, state.checks, state.brand].some((o) => Object.values(o).some(Boolean));
  $$('[data-show-login]').forEach((b) => b.addEventListener('click', () => showLogin()));
  $$('[data-show-code]').forEach((b) => b.addEventListener('click', () => { only(gateForm); $<HTMLInputElement>('#gate-code').focus(); }));
  $$<HTMLInputElement>('[data-peek]').forEach((c) => c.addEventListener('change', () => { $<HTMLInputElement>(c.dataset.peek!).type = c.checked ? 'text' : 'password'; }));

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    busy(loginForm, '#login-err', async () => {
      const l = await call({ action: 'login', email: $<HTMLInputElement>('#login-email').value, password: $<HTMLInputElement>('#login-password').value });
      const keep = !sync.account && hasWork() && confirm('There is work saved on this device from before you had a login. Is it yours? Press OK to add it to your account, or Cancel to leave it out.');
      sync.start(l, keep);
      signedInAs(l.user);
      $<HTMLInputElement>('#login-password').value = '';
      enter();
    });
  });
  resetForm.addEventListener('submit', (e) => {
    e.preventDefault();
    busy(resetForm, '#reset-err', async () => {
      const l = await call({ action: 'reset', token: resetForm.dataset.token, password: $<HTMLInputElement>('#reset-password').value });
      sync.start(l, false);
      signedInAs(l.user);
      enter();
      toast('Your new password is saved');
    });
  });

  function showStatus(s: SyncStatus) {
    document.body.toggleAttribute('data-login', !!sync.account);
    const text = {
      none: 'Saved on this device only.', saved: 'Everything is saved to your login.', saving: 'Saving to your login.',
      offline: 'Saved on this device. It goes to your login as soon as you are back online.', signedout: 'You are signed out. Your work is saved on this device only.',
    }[s];
    $$('[data-save-status]').forEach((n) => (n.textContent = text));
    $$('[data-login-email]').forEach((n) => (n.textContent = sync.account?.email || ''));
    renderBanner();
  }
  function renderBanner() {
    const out = sync.status === 'signedout';
    const el = $('#login-banner');
    el.hidden = !(out || (loginsOpen && !sync.account && current === 'home'));
    $('#login-banner-text').textContent = out ? 'You were signed out. Sign in again so your work stays safe.' : 'Create your login, so your work is safe if you change your phone.';
    $('#login-banner-go').textContent = out ? 'Sign in' : 'Create my login';
  }
  const createOrSignIn = () => {
    if (sync.status === 'signedout') { app.hidden = true; showLogin(); }
    else if (state.code) showProfile(true, { code: state.code });
    else { app.hidden = true; only(gateForm); }
  };
  $('#login-banner-go').addEventListener('click', createOrSignIn);

  function renderShares() {
    $$('[data-share-state]').forEach((n) => {
      const at = sync.shared[Number(n.dataset.shareState)];
      n.textContent = at ? `Allaia knows you are ready since ${fmt(new Date(at))}.` : '';
    });
  }
  document.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-session-share]');
    if (!b) return;
    const part = Number(b.dataset.sessionShare);
    try {
      if (b.dataset.sessionShare) {
        const items = courseUI.summary(part);
        if (!items.length) return toast('Nothing written yet. Do the modules first.');
        await sync.share(part, items);
        toast('Allaia knows you are ready');
      }
      renderShares();
    } catch (err: any) { toast(err.message); }
  });

  $<HTMLFormElement>('#password-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target as HTMLFormElement;
    busy(f, '#password-err', async () => {
      await call({ action: 'password', password: $<HTMLInputElement>('#password-now').value, next: $<HTMLInputElement>('#password-next').value });
      f.reset();
      toast('Your new password is saved');
    });
  });
  $<HTMLFormElement>('#delete-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!confirm('Delete your login, everything you wrote and your community posts? This cannot be undone.')) return;
    busy(e.target as HTMLFormElement, '#delete-err', async () => {
      await call({ action: 'delete', password: $<HTMLInputElement>('#delete-password').value });
      wipe();
    });
  });
  async function wipe() {
    gone = true;
    sync.forget();
    localStorage.removeItem(KEY);
    await Promise.race([forgetPhotos(), new Promise((r) => setTimeout(r, 2000))]); // before the reload cuts it off
    location.hash = '';
    location.reload();
  }

  function showProfile(fromApp = false, create: typeof creating = null, name = state.profile.name) {
    creating = create;
    only(profileForm);
    $('#profile-create').hidden = !create;
    $$<HTMLInputElement>('#profile-email, #profile-password').forEach((i) => (i.required = !!create));
    $('#profile-later').hidden = !(create && fromApp);
    $('#profile-err').textContent = '';
    $('#profile-lead').textContent = create ? 'Your login keeps your work safe, so you can open it on any phone or computer.' : 'Your first name shows on your posts in the community. Your Instagram is optional, so the others can find you.';
    $<HTMLInputElement>('#profile-name').value = name;
    $<HTMLInputElement>('#profile-handle').value = state.profile.handle ? '@' + state.profile.handle : '';
    profileForm.dataset.fromApp = fromApp ? '1' : '';
    $<HTMLInputElement>('#profile-name').focus();
  }
  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $<HTMLInputElement>('#profile-name').value.trim().slice(0, 40);
    if (!name) return;
    const handle = $<HTMLInputElement>('#profile-handle').value.trim().replace(/^@/, '');
    state.profile = { ...state.profile, name, handle: /^[A-Za-z0-9._]{1,30}$/.test(handle) ? handle : '' };
    save();
    if (creating) {
      const mine = { ...state.profile };
      busy(profileForm, '#profile-err', async () => {
        const l = await call({ action: 'signup', ...creating, name, email: $<HTMLInputElement>('#profile-email').value, password: $<HTMLInputElement>('#profile-password').value });
        sync.start(l, !sync.account);
        state.profile = { ...state.profile, name: mine.name, handle: mine.handle };
        signedInAs(l.user);
        $<HTMLInputElement>('#profile-password').value = '';
        enter();
        toast('Your login is ready');
      });
      return;
    }
    if (profileForm.dataset.fromApp) { hideGate(); renderMe(); toast('Saved'); }
    else enter();
  });
  $('#profile-later').addEventListener('click', hideGate);

  function hideGate() {
    gate.hidden = true;
    gate.style.display = 'none';
  }

  function enter() {
    hideGate();
    app.hidden = false;
    document.body.dataset.tier = state.tier!;
    // Only a real login is the host: the clients page needs the server anyway.
    document.body.toggleAttribute('data-host', !!state.host && !!sync.account);
    showStatus(sync.status);
    renderAll();
    route();
    loadFeed();
    challengeUI.load(true);
  }

  function renderMe() {
    const initial = (state.profile.name || '?').trim().charAt(0).toUpperCase();
    $$('[data-me-avatar]').forEach((a) => { a.textContent = initial; a.classList.toggle('is-host', !!state.host); });
    $$('[data-me-name]').forEach((n) => (n.textContent = state.profile.name || 'You'));
    $$('[data-me-tier]').forEach((n) => (n.textContent = data.tiers[state.tier!].name + (state.host ? ' · Host' : '')));
  }

  // ---------------------------------------------------------------- routes
  const tabIds = $$('[data-panel]').map((p) => p.dataset.panel!);
  const mainTabs = $$('.gp-side [data-tab]').map((a) => a.dataset.tab!);
  let current = 'home';
  // Places on the home screen that have their own link.
  const SPOTS: Record<string, string> = { 'my-2027': '#my-2027', goals: '#my-2027', board: '#board-card', 'my-week': '#home-week', 'my-chart': '#my-chart', 'life-design': '#life-design' };
  // One calendar, on two screens: home and My routine.
  function placeWeek(id: string) {
    if (id !== 'home' && id !== 'wellness') return;
    const to = $(id === 'home' ? '#home-week' : '#wellness-week');
    if ($('#week-card').parentElement !== to) to.append($('#week-card'));
    if (id === 'home') weekUI.toFirst();
  }
  const toSpot = () => { const s = SPOTS[location.hash.slice(1)]; const el = s && $(s); if (el && !app.hidden) (el.hidden ? $('#my-chart') : el).scrollIntoView(); return !!s; };
  /** Her 1:1 calls: open the one she came for, or the next one. */
  function openCall(n: number) {
    const cards = $$<HTMLDetailsElement>('[data-call]');
    const had = (c: HTMLElement) => !!state.checks[`vip-call-${c.dataset.call}`];
    const want = cards.find((c) => Number(c.dataset.call) === n);
    const card = want || cards.find((c) => !had(c));
    cards.forEach((c) => { c.open = c === card; $('[data-call-done]', c).hidden = !had(c); });
    if (want) requestAnimationFrame(() => want.scrollIntoView());
  }
  function route() {
    const [first, ...rest] = location.hash.slice(1).split('/');
    let id = first === 'today' ? 'home' : first;
    if (!tabIds.includes(id) || (id === 'vip' && state.tier !== 'inner') || (id === 'weeks' && !data.program.groupCalls) || (id === 'clients' && !document.body.hasAttribute('data-host'))) id = 'home';
    if (stale) renderAll();
    const changed = id !== current;
    current = id;
    $$<HTMLElement>('[data-panel]').forEach((p) => (p.hidden = p.dataset.panel !== id));
    $$<HTMLAnchorElement>('[data-tab]').forEach((a) => {
      // A tool page lights up Tools in the sidebar.
      if (a.dataset.tab === (first === 'my-2027' ? first : id) || (a.dataset.tab === 'tools' && !mainTabs.includes(id) && a.closest('.gp-side'))) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    placeWeek(id);
    if ((id === 'community' || id === 'home') && sync.account) challengeUI.load();
    if (id === 'community' && Date.now() - feed.loadedAt > 20_000) loadFeed();
    $('#back-tools').hidden = mainTabs.includes(id);
    $<HTMLAnchorElement>('#back-course').hidden = id === 'home' || id === 'course' || !state.course?.at;
    $<HTMLAnchorElement>('#back-course').href = courseUI.continueHref();
    if (id === 'course') courseUI.open(rest.join('/')); else courseUI.close();
    if (id === 'workbook' || id === 'vip') renderNotes();
    if (id === 'home') renderHome();
    if (id === 'vip') { renderShares(); openCall(Number(rest[0])); }
    if (id === 'clients') clientsUI.load();
    renderBanner();
    if (id === 'brand' && changed) brandUI.render();
    if (id === 'spoiled' && changed) spoiledUI.render();
    if (id === 'results' && changed) growUI.renderResults();
    if (id === 'plan' && changed) growUI.renderPlan();
    if (id === 'kit' && changed) growUI.renderKit();
    return changed;
  }
  window.addEventListener('hashchange', () => { route(); if (!toSpot()) window.scrollTo({ top: 0 }); });
  // Tapping the same link again brings her back to it.
  document.addEventListener('click', (e) => { const a = (e.target as HTMLElement).closest('a'); if (a && a.hash && a.hash === location.hash) toSpot(); });

  // The "More" sheet on phones.
  const sheet = $('#more-sheet');
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-open-more]')) { sheet.hidden = false; return; }
    if (t.closest('[data-close-more]')) sheet.hidden = true;
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') sheet.hidden = true; });

  // ------------------------------------------------------- program clock
  const start = parseLocal(data.program.startDate);
  function clock() {
    const now = new Date();
    const dayIndex = daysBetween(start, now) + 1; // 1-based
    const day = Math.max(0, Math.min(dayIndex, data.program.totalDays));
    const week = dayIndex < 1 ? 1 : Math.min(Math.ceil(dayIndex / 7), data.roadmap.length);
    return { now, dayIndex, day, week, before: dayIndex < 1, after: dayIndex > data.program.totalDays };
  }

  // --------------------------------------------------- generic checkboxes
  function syncChecks() {
    $$<HTMLInputElement>('input[data-check]').forEach((c) => (c.checked = !!state.checks[c.dataset.check!]));
  }
  document.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.dataset?.check) {
      state.checks[el.dataset.check] = el.checked;
      $$<HTMLInputElement>(`input[data-check="${el.dataset.check}"]`).forEach((c) => (c.checked = el.checked));
      save();
      renderProgress();
      renderStats();
      if (el.checked && el.dataset.check.endsWith('-done')) toast('Beautiful. That one is yours.');
    }
  });

  $$('[data-reset-prefix]').forEach((b) =>
    b.addEventListener('click', () => {
      const p = b.dataset.resetPrefix!;
      Object.keys(state.checks).forEach((k) => k.startsWith(p) && delete state.checks[k]);
      save(); syncChecks();
    })
  );

  // ------------------------------------------------------ routine (daily)
  const habitKey = (slot: Slot, text: string) => `w:${slot}:${text}`;
  const allHabits = () => SLOTS.flatMap((s) => routines()[s].map((t) => habitKey(s, t)));
  function completion(iso: string) {
    const keys = allHabits();
    const d = state.daily[iso] || {};
    const done = keys.filter((k) => d[k]).length;
    return { done, total: keys.length, pct: keys.length ? done / keys.length : 0 };
  }
  // A day counts when at least three quarters of the routine is kept.
  const kept = (iso: string) => { const c = completion(iso); return c.total > 0 && c.pct >= 0.75; };
  function streak() {
    let n = 0;
    const cursor = new Date();
    if (!kept(today())) cursor.setDate(cursor.getDate() - 1); // today still in progress
    while (kept(isoLocal(cursor))) { n++; cursor.setDate(cursor.getDate() - 1); }
    return n;
  }

  boardUI = initBoard({ get: () => state, save, toast, account: () => sync.account?.uid || null });

  // The guides: read here, or downloaded as a PDF.
  const guideBox = $<HTMLDialogElement>('#guide-dialog');
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-guide-close]')) { guideBox.close(); return; }
    const g = data.guides.find((x) => x.id === t.closest<HTMLElement>('[data-guide]')?.dataset.guide);
    if (!g) return;
    const pdf = `<a class="gp-btn gp-btn-dark" href="/guides/${g.id}-essentials.pdf" download>Download the PDF</a>`;
    $('#guide-body').innerHTML = `<header style="background:linear-gradient(150deg,${g.look.join(',')})"><button type="button" class="gp-icon-btn" data-guide-close aria-label="Close">×</button><h2 id="guide-h">${esc(g.title)}</h2><p>${esc(g.line)}</p></header>
      <div class="gg-in">${g.intro.map((p: string) => `<p class="gg-intro">${esc(p)}</p>`).join('')}${pdf}
      <ol>${g.items.map((x: any, i: number) => `<li><b>${i + 1}</b><div><h3>${esc(x.t)}</h3><p>${esc(x.b)}</p>${x.habit ? `<button type="button" class="gp-pill" data-add-habit="${esc(x.habit.text)}" data-habit-slot="${x.habit.slot}">+ Add to my ${x.habit.slot}</button>` : ''}</div></li>`).join('')}</ol>
      <div class="gg-short" style="background:linear-gradient(135deg,${g.look[0]},${g.look[1]})"><h3>${esc(g.short.title)}</h3><ul>${g.short.steps.map((x: string) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <p class="gg-aff">${esc(g.affirmation)}</p>${g.note ? `<p class="gc-hint">${esc(g.note)}</p>` : ''}</div>`;
    renderBuilder();
    guideBox.showModal();
    guideBox.scrollTop = 0;
  });
  const goalsUI = initGoals({ data: data.goalData, get: () => state, save, toast });
  const weekUI = initWeek({ data: data.week, get: () => state, save, toast });

  let slot: Slot = (() => { const h = new Date().getHours(); return h < 11 ? 'morning' : h < 17 ? 'midday' : 'evening'; })();
  function renderDay() {
    const done = state.daily[today()] || {};
    $$<HTMLButtonElement>('#day-slots [data-slot]').forEach((b) => {
      const s = b.dataset.slot as Slot;
      const items = routines()[s];
      const n = items.filter((t) => done[habitKey(s, t)]).length;
      b.classList.toggle('is-on', s === slot);
      b.setAttribute('aria-pressed', String(s === slot));
      b.textContent = `${data.slots.find((x) => x.id === s)!.label} ${n}/${items.length}`;
    });
    const items = routines()[slot];
    $('#day-list').innerHTML = items.length
      ? items.map((t) => `<li><label><input type="checkbox" data-daily="${esc(habitKey(slot, t))}" ${done[habitKey(slot, t)] ? 'checked' : ''} /><span>${esc(t)}</span></label></li>`).join('')
      : `<li class="py-3 text-sm text-ink-mute">Nothing here yet. <a class="gp-link" href="#wellness">Add a habit</a></li>`;
    $('#ritual-list').innerHTML = data.confidenceRitual
      .map((t, i) => `<li><label><input type="checkbox" data-daily="c${i}" ${done['c' + i] ? 'checked' : ''} /><span>${esc(t)}</span></label></li>`)
      .join('');
    const s = streak();
    $('#routine-streak').textContent = s
      ? `${plural(s, 'day')} in a row. Keep your standards.`
      : 'Keep three quarters of your routine today to start your streak.';
  }
  $('#day-slots').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-slot]');
    if (!b) return;
    slot = b.dataset.slot as Slot;
    renderDay();
  });
  document.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    if (!el.dataset?.daily) return;
    const before = kept(today());
    const d = (state.daily[today()] ||= {});
    d[el.dataset.daily] = el.checked;
    save();
    renderDay();
    renderStats();
    renderWeek7();
    if (!before && kept(today())) toast('Routine kept. She would be proud.');
  });

  // Builder (wellness tab)
  const routineUI = initRoutine({
    library: data.habitLibrary, get: routines, changed: () => routineChanged(), toast,
    label: (s) => data.slots.find((x) => x.id === s)!.label,
    water: () => state.checkin[today()]?.water || 0,
    setWater: (n) => {
      ci().water = n;
      // Eight glasses is her two litres, so that habit is done too.
      const s = SLOTS.find((x) => routines()[x].includes('Two litres of water'));
      if (s && n === 8) (state.daily[today()] ||= {})[habitKey(s, 'Two litres of water')] = true;
      save();
      routineUI.renderWater();
      renderWeek7();
      if (s && n === 8) { renderDay(); renderStats(); }
      if (n === 8) toast('Eight glasses. Glowing.');
    },
  });
  function renderBuilder() {
    routineUI.render();
    const all = new Set(SLOTS.flatMap((s) => routines()[s]));
    $$<HTMLElement>('[data-add-habit]').forEach((b) => b.classList.toggle('is-added', all.has(b.dataset.addHabit!)));
  }
  function routineChanged() { save(); renderBuilder(); renderDay(); renderStats(); renderWeek7(); }
  $$<HTMLFormElement>('[data-slot-add]').forEach((f) =>
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $<HTMLInputElement>('input', f);
      const v = input.value.trim();
      const s = f.dataset.slotAdd as Slot;
      if (!v) return;
      if (routines()[s].includes(v)) { toast('Already in your routine'); return; }
      routines()[s].push(v);
      input.value = '';
      routineChanged();
    })
  );
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-add-habit]');
    if (!b) return;
    const text = b.dataset.addHabit!, s = b.dataset.habitSlot as Slot;
    if (SLOTS.some((x) => routines()[x].includes(text))) { toast('Already in your routine'); return; }
    routines()[s].push(text);
    routineChanged();
    toast(`Added to your ${s}`);
  });
  $$<HTMLButtonElement>('[data-template]').forEach((b) =>
    b.addEventListener('click', () => {
      const t = data.routineTemplates.find((x) => x.id === b.dataset.template)!;
      if (!confirm(`Replace your routine with ${t.title}?`)) return;
      state.routines = { morning: [...t.routine.morning], midday: [...t.routine.midday], evening: [...t.routine.evening] };
      routineChanged();
      toast(`${t.title} is your routine now`);
    })
  );

  // ------------------------------------------------------------ check-in
  const ci = (): CheckIn => (state.checkin[today()] ||= {});
  function renderCheckin() {
    const c = state.checkin[today()] || {};
    const html = `
      <div class="gp-ci-row grid-cols-2 sm:grid-cols-2" style="grid-template-columns:1fr 1fr">
        <div><p class="gp-label">Sleep</p>
          <div class="gp-step mt-2"><button type="button" data-ci-sleep="-0.5" aria-label="Less sleep">−</button><output>${c.sleep != null ? c.sleep + ' h' : '—'}</output><button type="button" data-ci-sleep="0.5" aria-label="More sleep">+</button></div>
        </div>
        <div><p class="gp-label">Movement</p>
          <div class="gp-step mt-2"><button type="button" data-ci-move="-10" aria-label="Less movement">−</button><output>${c.move != null ? c.move + ' min' : '—'}</output><button type="button" data-ci-move="10" aria-label="More movement">+</button></div>
        </div>
      </div>
      <div class="gp-ci-row">
        <p class="gp-label">How I feel</p>
        <div class="gp-filters">${data.moods.map((m) => `<button type="button" class="${c.mood === m ? 'is-on' : ''}" data-ci-mood="${m}" aria-pressed="${c.mood === m}">${m}</button>`).join('')}</div>
      </div>`;
    $$('[data-checkin]').forEach((el) => (el.innerHTML = html));
    routineUI.renderWater();
  }
  document.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-ci-sleep],[data-ci-move],[data-ci-mood]');
    if (!t) return;
    const c = ci();
    if (t.dataset.ciSleep) c.sleep = Math.max(0, Math.min(12, (c.sleep ?? 7) + (c.sleep == null ? 0 : Number(t.dataset.ciSleep))));
    if (t.dataset.ciMove) c.move = Math.max(0, Math.min(240, (c.move ?? 0) + Number(t.dataset.ciMove)));
    if (t.dataset.ciMood) c.mood = c.mood === t.dataset.ciMood ? undefined : t.dataset.ciMood;
    save();
    renderCheckin();
    renderWeek7();
  });

  function renderWeek7() {
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
    $('#week7').innerHTML = days.map((d) => {
      const iso = isoLocal(d);
      const c = completion(iso);
      const k = state.checkin[iso] || {};
      const pct = Math.round(c.pct * 100);
      const label = `${fmt(d, { weekday: 'long', day: 'numeric', month: 'short' })}: ${pct}% of your routine${k.water ? `, ${k.water} glasses of water` : ''}${k.sleep != null ? `, ${k.sleep} hours of sleep` : ''}${k.mood ? `, feeling ${k.mood.toLowerCase()}` : ''}`;
      return `<div class="gp-day ${iso === today() ? 'is-today' : ''}" role="img" aria-label="${esc(label)}" title="${esc(label)}">
        <b>${pct}%</b>
        <div class="gp-day-bar"><span style="height:${pct}%"></span></div>
        <span>${fmt(d, { weekday: 'short' })}</span>
        <span>${k.water ? k.water + '/8' : '·'}</span>
      </div>`;
    }).join('') + (() => {
      const vals = days.map((d) => state.checkin[isoLocal(d)]).filter(Boolean) as CheckIn[];
      const avg = (f: (c: CheckIn) => number | undefined) => {
        const xs = vals.map(f).filter((x): x is number => typeof x === 'number');
        return xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null;
      };
      const moods = vals.map((v) => v.mood).filter(Boolean) as string[];
      const top = moods.sort((a, b) => moods.filter((m) => m === b).length - moods.filter((m) => m === a).length)[0];
      const parts = [
        avg((v) => v.sleep) != null ? `Sleep ${avg((v) => v.sleep)} h a night` : '',
        avg((v) => v.water) != null ? `water ${avg((v) => v.water)} glasses a day` : '',
        avg((v) => v.move) != null ? `movement ${avg((v) => v.move)} min a day` : '',
        top ? `mostly ${top.toLowerCase()}` : '',
      ].filter(Boolean);
      return `<p class="col-span-7 mt-3 text-sm text-ink-soft">${parts.length ? 'This week, on average: ' + esc(parts.join(' · ')) + '.' : 'Check in each day and your averages show here.'}</p>`;
    })();
  }

  // ------------------------------------------------------------------ moon
  const nice = (d: Date) => fmt(d, { weekday: 'long', day: 'numeric', month: 'long' });
  const inDays = (d: Date) => {
    const n = daysBetween(new Date(), d);
    return n === 0 ? 'tonight' : n === 1 ? 'tomorrow' : `in ${n} days`;
  };
  const moonLabel = (e: MoonEvent) => `${e.type === 'full' ? 'Full' : 'New'} moon in ${e.sign}${e.name ? ' · ' + e.name : ''}`;
  const advice: Record<string, string> = {
    'New moon': 'Set your intentions tonight. The new moon ritual is ready for you.',
    'Waxing crescent': 'The moon is building. Take the first action on your new moon intentions.',
    'First quarter': 'Halfway to full. Push through the resistance and do the brave thing.',
    'Waxing gibbous': 'Refine and prepare. The full moon is close.',
    'Full moon': 'Release tonight. The full moon ritual is ready for you.',
    'Waning gibbous': 'Gratitude and sharing. Post a win in the community.',
    'Last quarter': 'Let go and clear out. A good week for a Sunday reset.',
    'Waning crescent': 'Rest and reflect before the next new moon.',
  };
  function suggestedRitual(phase: string) {
    if (phase === 'Full moon') return 'full-moon';
    if (phase === 'New moon') return 'new-moon';
    const dow = new Date().getDay();
    if (dow === 5) return 'venus';
    if (dow === 0) return 'sunday';
    return new Date().getHours() >= 18 ? 'evening' : 'morning';
  }
  function renderMoon() {
    const m = moonNow();
    $$('[data-moon-lit]').forEach((p) => p.setAttribute('d', moonPath(m.fraction)));
    $$('[data-moon-phase]').forEach((p) => (p.textContent = m.phase));
    const lum = `${Math.round(m.illumination * 100)}% lit · ${m.fraction < 0.5 ? 'waxing' : 'waning'}`;
    $$('[data-moon-lum]').forEach((p) => (p.textContent = lum));
    $$('[data-moon-advice]').forEach((p) => (p.textContent = advice[m.phase]));
    const next = m.nextFull.date < m.nextNew.date ? m.nextFull : m.nextNew;
    $$('[data-moon-next]').forEach((p) => (p.textContent = `${moonLabel(next)}, ${nice(next.date)}. ${inDays(next.date).replace(/^./, (c) => c.toUpperCase())}.`));
    $$('[data-moon-cta]').forEach((p) => (p.textContent = 'Open the rituals'));

    const rid = suggestedRitual(m.phase);
    const r = data.rituals.find((x) => x.id === rid)!;
    const cta = $('#dash-ritual-cta');
    if (cta) { cta.textContent = `Today's ritual: ${r.title}`; cta.dataset.openRitual = rid; }

    const card = (e: MoonEvent) => {
      const rit = e.type === 'full' ? 'full-moon' : 'new-moon';
      return `<div class="gp-next">
        <div class="flex items-center gap-4">
          <svg viewBox="0 0 100 100" class="gp-moon-svg" style="width:3.25rem;height:3.25rem" aria-hidden="true"><circle cx="50" cy="50" r="50" class="gp-moon-dark"/><path class="gp-moon-lit" d="${moonPath(e.type === 'full' ? 0.5 : 0.001)}"/></svg>
          <div class="min-w-0"><p class="gp-eyebrow">Next ${e.type} moon · ${inDays(e.date)}</p>
          <p class="mt-1 font-display text-2xl leading-tight">${esc(e.sign)}${e.name ? ` <span class="text-ink-mute">· ${esc(e.name)}</span>` : ''}</p>
          <p class="text-sm text-ink-soft">${nice(e.date)}, ${e.date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p></div>
        </div>
        <button type="button" class="gp-link mt-3" data-open-ritual="${rit}">${e.type === 'full' ? 'Full moon release' : 'New moon intentions'}</button>
      </div>`;
    };
    $('#moon-next-cards').innerHTML = card(m.nextNew.date < m.nextFull.date ? m.nextNew : m.nextFull) + card(m.nextNew.date < m.nextFull.date ? m.nextFull : m.nextNew);
    $('#moon-list').innerHTML = upcomingMoons(new Date(), 8).map((e) => `
      <li>
        <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" class="gp-moon-dark"/><path class="gp-moon-lit" d="${moonPath(e.type === 'full' ? 0.5 : 0.001)}"/></svg>
        <div class="min-w-0"><p class="font-medium">${esc(moonLabel(e))}</p><p class="text-sm text-ink-mute">${fmt(e.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}, ${e.date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p></div>
        <button type="button" class="gp-link" data-open-ritual="${e.type === 'full' ? 'full-moon' : 'new-moon'}">${inDays(e.date)}</button>
      </li>`).join('');
  }

  // --------------------------------------------------------------- rituals
  const dialog = $<HTMLDialogElement>('#rit-dialog');
  let openRitual = '';
  function ritualHistory(id: string) {
    const log = state.ritualLog.filter((l) => l.id === id);
    if (!log.length) return '';
    return `Completed ${plural(log.length, 'time')} · last ${fmt(parseLocal(log[log.length - 1].date))}`;
  }
  function showRitual(id: string) {
    const r = data.rituals.find((x) => x.id === id);
    if (!r) return;
    openRitual = id;
    $('#rit-meta').textContent = `${data.ritualKinds[r.kind]} · ${r.minutes} minutes`;
    $('#rit-title').textContent = r.title;
    $('#rit-when').textContent = r.when;
    $('#rit-intro').textContent = r.intro;
    $('#rit-need').innerHTML = r.need.map((n) => `<li>${esc(n)}</li>`).join('');
    $('#rit-need-wrap').hidden = !r.need.length;
    $('#rit-steps').innerHTML = r.steps.map((s) => `<li><label><input type="checkbox" /><span>${esc(s)}</span></label></li>`).join('');
    $('#rit-prompts-wrap').hidden = !r.prompts.length;
    $('#rit-prompts').innerHTML = r.prompts.map((p, i) => {
      const k = `rit-${r.id}-${i}`;
      return `<div><label for="${k}" class="block font-serif text-lg text-ink-soft">${esc(p)}</label>
        <textarea id="${k}" class="gp-textarea mt-2" rows="3" data-note="${k}">${esc(state.notes[k] || '')}</textarea></div>`;
    }).join('');
    $('#rit-close').textContent = r.close;
    $('#rit-history').textContent = ritualHistory(id);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $('.gp-dialog-body').scrollTop = 0;
  }
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-open-ritual]');
    if (!b) return;
    e.preventDefault();
    showRitual(b.dataset.openRitual!);
  });
  $('[data-close-ritual]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  $('#rit-complete').addEventListener('click', () => {
    state.ritualLog.push({ id: openRitual, date: today() });
    save();
    renderRituals();
    renderStats();
    $('#rit-history').textContent = ritualHistory(openRitual);
    toast('Logged. She keeps her promises.');
    setTimeout(() => dialog.close(), 700);
  });

  let ritFilter = 'all';
  $('#rit-filters').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-rit-filter]');
    if (!b) return;
    ritFilter = b.dataset.ritFilter!;
    $$('#rit-filters button').forEach((x) => x.classList.toggle('is-on', x === b));
    $$<HTMLElement>('[data-rit-kind]').forEach((c) => (c.hidden = ritFilter !== 'all' && c.dataset.ritKind !== ritFilter));
  });

  const thisMonth = () => state.ritualLog.filter((l) => l.date.slice(0, 7) === today().slice(0, 7));
  function renderRituals() {
    const n = thisMonth().length;
    $('#rit-count').textContent = String(n);
    $('#rit-count-label').textContent = `${n === 1 ? 'ritual' : 'rituals'} in ${fmt(new Date(), { month: 'long' })}`;
    const recent = [...state.ritualLog].reverse().slice(0, 6);
    $('#rit-log').innerHTML = recent.length
      ? recent.map((l) => `<li><span>${esc(data.rituals.find((r) => r.id === l.id)?.title || '')}</span><span class="text-ink-mute">${fmt(parseLocal(l.date))}</span></li>`).join('')
      : '<li class="text-ink-mute">Your completed rituals show here.</li>';
    $$<HTMLElement>('[data-rit-done]').forEach((el) => {
      const c = state.ritualLog.filter((l) => l.id === el.dataset.ritDone).length;
      el.textContent = c ? `Done ${c}×` : '';
    });
  }

  // -------------------------------------------------------------- community
  const feed: { status: 'idle' | 'loading' | 'ok' | 'off' | 'error' | 'nocode'; posts: Post[]; pinned: string | null; loadedAt: number; message: string; circle?: Member[]; stats?: { members: number; posts: number }; me?: string } =
    { status: 'idle', posts: [], pinned: null, loadedAt: 0, message: '' };
  let feedFilter = 'all';
  let composerCat = 'win';
  const openReplies = new Set<string>();

  async function api(method: 'GET' | 'POST', body?: unknown, query = '') {
    const r = await fetch('/api/community' + query, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    let json: any = {};
    try { json = await r.json(); } catch { /* not JSON: treated as an error below */ }
    if (!r.ok) throw Object.assign(new Error(json.message || 'Something went wrong. Try again.'), { status: r.status, code: json.error });
    return json;
  }

  async function loadFeed() {
    if (feed.status !== 'ok') { feed.status = 'loading'; renderFeed(); }
    try {
      const res = await api('GET');
      feed.posts = res.posts || [];
      feed.pinned = res.pinned;
      feed.circle = res.circle || [];
      feed.stats = res.stats;
      feed.me = res.me;
      feed.status = 'ok';
    } catch (e: any) {
      feed.status = e.status === 503 ? 'off' : e.status === 401 ? 'nocode' : 'error';
      feed.message = e.message;
    }
    feed.loadedAt = Date.now();
    renderFeed();
    if (feed.status === 'ok') syncCircle();
  }

  // Her card in the circle follows her profile. Sent when it changes, and
  // once a day so the circle shows who is active.
  const mySigns = () => (state.big3 && state.profile.shareSigns !== false ? [state.big3.sun, state.big3.moon, state.big3.asc ?? null] : null);
  let circleBusy = false;
  async function syncCircle(changed = false, retry = true) {
    if (!sync.account || feed.status === 'off' || feed.status === 'nocode' || circleBusy) return;
    const p = state.profile;
    const card = p.circle === false ? 'out' : JSON.stringify([p.name, p.handle, p.becoming || '', mySigns()]);
    const stamp = card + '|' + (card === 'out' ? '' : today());
    if ((state as any).circleStamp === stamp) return;
    circleBusy = true;
    try {
      await api('POST', p.circle === false ? { action: 'profile', circle: false } : { action: 'profile', name: p.name, handle: p.handle, becoming: p.becoming || '', signs: mySigns() });
      (state as any).circleStamp = stamp;
      save();
      if (feed.status === 'ok' && changed) loadFeed();
    } catch (e: any) {
      // Saved twice in a moment: try once more shortly. Otherwise the
      // community may be closed, and the next visit tries again.
      if (e.status === 429 && retry) setTimeout(() => syncCircle(changed, false), 2500);
    } finally {
      circleBusy = false;
    }
  }
  $('#feed-refresh').addEventListener('click', loadFeed);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && current === 'community' && Date.now() - feed.loadedAt > 30_000) loadFeed();
  });

  const ago = (t: number) => {
    const s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.floor(s / 60)}m`;
    if (s < 86400) return `${Math.floor(s / 3600)}h`;
    if (s < 7 * 86400) return `${Math.floor(s / 86400)}d`;
    return fmt(new Date(t));
  };
  const catLabel = (id: string) => data.postCategories.find((c) => c.id === id)?.label || 'Post';
  const avatar = (name: string, host: boolean, small = false) =>
    `<span class="gp-avatar ${small ? 'gp-avatar-sm' : ''} ${host ? 'is-host' : ''}" aria-hidden="true">${esc((name || '?').charAt(0).toUpperCase())}</span>`;

  function postHTML(p: Post) {
    const pinned = p.id === feed.pinned;
    const canDelete = p.mine || state.host;
    const showReplies = openReplies.has(p.id);
    return `<article class="gp-card gp-post ${pinned ? 'is-pinned' : ''}" data-post="${p.id}" data-cat-of="${esc(p.category)}">
      <header class="flex items-center gap-3">
        ${avatar(p.name, p.host)}
        <div class="min-w-0 flex-1">
          <p class="flex flex-wrap items-center gap-x-2 gap-y-1"><b class="font-medium">${esc(p.name)}</b>${p.host ? '<span class="gp-badge">Host</span>' : ''}
          ${p.handle ? `<a class="text-sm text-ink-mute hover:text-ink" href="https://instagram.com/${encodeURIComponent(p.handle)}" target="_blank" rel="noopener">@${esc(p.handle)}</a>` : ''}
          ${p.signs ? `<span class="gp-signs-sm">${esc(signsOf(p.signs))}</span>` : ''}</p>
          <p class="text-sm text-ink-mute">${ago(p.at)}${pinned ? ' · Pinned' : ''}</p>
        </div>
        <span class="cm-tag cm-${esc(p.category)}">${esc(catLabel(p.category))}</span>
      </header>
      <p class="gp-post-text mt-4">${esc(p.text)}</p>
      <div class="gp-post-actions">
        <button type="button" class="gp-act ${p.hearted ? 'is-on' : ''}" data-heart aria-pressed="${p.hearted}" aria-label="${p.hearted ? 'Remove your heart' : 'Send a heart'}">${ICON.heart}<span>${p.hearts || ''}</span></button>
        <button type="button" class="gp-act" data-toggle-replies aria-expanded="${showReplies}">${ICON.reply}<span>${p.replies.length ? plural(p.replies.length, 'reply', 'replies') : 'Reply'}</span></button>
        ${state.host ? `<button type="button" class="gp-act ${pinned ? 'is-on' : ''}" data-pin aria-pressed="${pinned}">${ICON.pin}<span>${pinned ? 'Unpin' : 'Pin'}</span></button>` : ''}
        ${canDelete ? `<button type="button" class="gp-act ml-auto" data-delete aria-label="Remove this post">${ICON.trash}</button>` : ''}
      </div>
      ${showReplies ? `<div class="gp-replies">
        ${p.replies.map((r) => `<div class="flex gap-3" data-reply="${r.id}">${avatar(r.name, r.host, true)}<div class="min-w-0 flex-1">
          <p class="text-sm"><b class="font-medium">${esc(r.name)}</b>${r.host ? ' <span class="gp-badge">Host</span>' : ''} <span class="text-xs text-ink-mute">${ago(r.at)}</span>
          ${r.mine || state.host ? `<button type="button" class="ml-1 text-xs text-ink-mute underline underline-offset-2" data-delete-reply>Remove</button>` : ''}</p>
          <p class="gp-reply-text mt-1">${esc(r.text)}</p></div></div>`).join('')}
        <form class="flex gap-2" data-reply-form>
          <label class="sr-only" for="reply-${p.id}">Your reply</label>
          <input id="reply-${p.id}" class="gp-input" maxlength="500" placeholder="Write a reply" />
          <button class="gp-btn gp-btn-dark px-5" type="submit">Send</button>
        </form>
      </div>` : ''}
    </article>`;
  }

  function sortedPosts() {
    const pinned = feed.posts.find((p) => p.id === feed.pinned);
    const rest = feed.posts.filter((p) => p.id !== feed.pinned);
    return pinned ? [pinned, ...rest] : rest;
  }

  const signsOf = (sg: (number | null)[]) => signsLine({ sun: sg[0]!, moon: sg[1]!, ...(sg[2] != null ? { asc: sg[2] } : {}) }, true);
  const SIGN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const ELEMENT = ['Fire', 'Earth', 'Air', 'Water'];
  let feedWho = '';

  function circleMix(counts: number[]) {
    const max = Math.max(...counts);
    const top = ELEMENT.filter((_, k) => counts[k] === max).map((e) => e.toLowerCase());
    if (top.length === 1) return `By sun sign, the circle is mostly <b>${top[0]}</b>.`;
    if (top.length === 4) return 'By sun sign, the circle holds every element in balance.';
    return `By sun sign, the circle is a mix of <b>${top.slice(0, -1).join(', ')}</b> and <b>${top[top.length - 1]}</b>.`;
  }

  function renderCommDash() {
    const week = Date.now() - 7 * DAY;
    const recent = feed.posts.filter((p) => p.at >= week);
    const wins = recent.filter((p) => p.category === 'win');
    // Win of the week: the most loved win in the last seven days.
    const best = [...wins].sort((a, b) => b.hearts - a.hearts || b.at - a.at)[0];
    $('#comm-win').hidden = !best;
    $('#comm-win').innerHTML = best
      ? `<p class="gp-eyebrow">Win of the week</p>
        <p class="mt-4 font-display text-[1.65rem] leading-snug">${esc(best.text.length > 220 ? best.text.slice(0, 220) + '…' : best.text)}</p>
        <div class="mt-5 flex items-center gap-3">${avatar(best.name, best.host, true)}<b class="text-sm font-medium">${esc(best.name)}</b>
        <span class="text-xs text-ink-mute">${best.hearts ? plural(best.hearts, 'heart') + ' · ' : ''}${ago(best.at)}</span>
        <button type="button" class="gp-act ml-auto ${best.hearted ? 'is-on' : ''}" data-heart-post="${best.id}" aria-pressed="${best.hearted}" aria-label="${best.hearted ? 'Remove your heart' : 'Send a heart'}">${ICON.heart}</button></div>`
      : '';

    const circle = feed.circle || [];
    $('#circle-sub').textContent = circle.length ? `${plural(circle.length, 'goddess', 'goddesses')} here${wins.length ? ` · ${plural(wins.length, 'win')} this week` : ''}` : 'Finish your card and you will be the first one here.';
    $('#circle-me-link').textContent = circle.some((m) => m.me) ? 'Edit my card' : 'Join the circle';
    const counts = [0, 0, 0, 0];
    circle.forEach((m) => { if (m.signs) counts[m.signs[0]! % 4]++; });
    const tot = counts.reduce((a, b) => a + b, 0);
    $('#circle-elements').innerHTML = tot
      ? `<p class="text-sm text-ink-soft">${circleMix(counts)}</p>
        <div class="gp-el-stack mt-2">${counts.map((n, i) => (n ? `<i data-el="${ELEMENT[i]}" style="flex:${n}" title="${ELEMENT[i]}: ${n}"></i>` : '')).join('')}</div>
        <p class="mt-2 flex flex-wrap gap-x-4 text-xs text-ink-mute">${counts.map((n, i) => (n ? `<span><i class="gp-el-dot" data-el="${ELEMENT[i]}"></i>${ELEMENT[i]} ${n}</span>` : '')).join('')}</p>`
      : '';
    $('#circle').innerHTML = circle.length
      ? circle.map((m) => `<li><button type="button" class="gp-member ${m.me ? 'is-me' : ''}" data-who="${esc(m.who)}" ${m.signs ? `data-el="${ELEMENT[m.signs[0]! % 4]}"` : ''} aria-label="Show posts by ${esc(m.name)}">
          ${avatar(m.name, m.host)}
          <span><b class="truncate font-medium">${esc(m.name)}</b><small>${m.me ? 'You' : m.host ? 'Host' : m.signs ? esc(SIGN[m.signs[0]!]) : ''}</small></span></button></li>`).join('')
      : '';
  }

  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const w = t.closest<HTMLElement>('[data-who]');
    if (w) { feedWho = w.dataset.who!; renderFeed(); $('#feed-filters').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (t.closest('[data-who-clear]')) { feedWho = ''; renderFeed(); return; }
    const hp = t.closest<HTMLElement>('[data-heart-post]');
    if (hp) {
      const p = feed.posts.find((x) => x.id === hp.dataset.heartPost);
      if (!p) return;
      p.hearted = !p.hearted;
      p.hearts += p.hearted ? 1 : -1;
      renderFeed();
      api('POST', { action: 'heart', id: p.id, on: p.hearted }).catch((err) => toast(err.message));
      return;
    }
    if (t.closest('[data-share-win-now]')) { $<HTMLElement>('[data-cat="win"]')?.click(); $<HTMLTextAreaElement>('#composer-text').focus(); }
  });

  const WELCOME = 'Hi goddess, welcome. I am so happy you are here.\n\nThis is our private space. Share your wins, ask for help, and celebrate each other, especially for the small things.\n\nStart by introducing yourself: your name, where you are in the world, and the woman you are becoming in 2027.\n\nLove, Allaia';
  document.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-hello], [data-hello-edit]');
    if (!b) return;
    if (b.dataset.helloEdit !== undefined) {
      $<HTMLElement>('#composer-cats [data-cat="intro"]').click();
      composerText.value = WELCOME;
      composerText.rows = 12;
      composerText.scrollIntoView({ block: 'center' });
      composerText.focus({ preventScroll: true });
      return;
    }
    b.disabled = true;
    try {
      const { id } = await api('POST', { action: 'post', category: 'intro', text: WELCOME, name: state.profile.name, handle: state.profile.handle, signs: mySigns() });
      await api('POST', { action: 'pin', id, on: true });
      toast('Posted, and pinned to the top');
      await loadFeed();
    } catch (err: any) { toast(err.message); b.disabled = false; }
  });
  function renderFeed() {
    const el = $('#feed');
    const dash = $('#dash-feed') || document.createElement('div');
    const msgCard = (title: string, body: string, extra = '') =>
      `<div class="gp-card gp-empty"><p class="font-display text-3xl">${title}</p><p class="mx-auto mt-2 max-w-md text-ink-soft">${body}</p>${extra}</div>`;
    const dashMsg = (body: string) => `<p class="text-ink-soft md:col-span-3">${body}</p>`;

    $('#composer').hidden = feed.status === 'off' || feed.status === 'nocode';
    $('#comm-dash').hidden = feed.status !== 'ok';
    if (feed.status === 'loading' || feed.status === 'idle') {
      el.innerHTML = '<div class="gp-skel"></div><div class="gp-skel"></div>';
      dash.innerHTML = '<div class="gp-skel"></div><div class="gp-skel"></div><div class="gp-skel"></div>';
      return;
    }
    if (feed.status === 'off') {
      el.innerHTML = msgCard('Opening soon', state.host
        ? 'Connect Upstash Redis to this project in Vercel, under Storage, then redeploy. The steps are in docs/GODDESS-APP.md.'
        : 'Allaia is getting the community ready. Your wins are worth waiting for.');
      dash.innerHTML = dashMsg('The community opens soon. Start collecting your wins.');
      return;
    }
    if (feed.status === 'nocode') {
      el.innerHTML = msgCard('Join the conversation', sync.account ? 'Sign in again to see the community.' : 'Create your login first. Then you can post and meet the others.',
        `<button type="button" class="gp-btn gp-btn-dark mt-5" data-get-login>${sync.account ? 'Sign in' : 'Create my login'}</button>`);
      $('[data-get-login]', el).addEventListener('click', createOrSignIn);
      dash.innerHTML = dashMsg('Open the community to join the conversation.');
      return;
    }
    if (feed.status === 'error') {
      el.innerHTML = msgCard('Not right now', esc(feed.message), '<button type="button" class="gp-btn gp-btn-ghost mt-5" data-retry>Try again</button>');
      dash.innerHTML = dashMsg('The community could not load. Try again in a minute.');
      return;
    }
    renderCommDash();
    const whoName = feedWho ? feed.circle?.find((m) => m.who === feedWho)?.name || feed.posts.find((p) => p.who === feedWho)?.name || '' : '';
    $('#who-bar').hidden = !feedWho;
    const card = feed.circle?.find((m) => m.who === feedWho);
    $('#who-bar').innerHTML = feedWho ? `Showing posts by <b>${esc(whoName)}</b>${card?.signs ? ` · ${esc(signsOf(card.signs))}` : ''}${card?.becoming ? `. She is becoming: ${esc(card.becoming)}` : ''} <button type="button" class="gp-link ml-2" data-who-clear>Show everyone</button>` : '';
    const posts = sortedPosts().filter((p) => (feedFilter === 'all' || p.category === feedFilter) && (!feedWho || p.who === feedWho));
    // Until Allaia has said hello, she gets a welcome she can post in one tap.
    const hello = state.host && feedFilter === 'all' && !feedWho && !feed.posts.some((p) => p.host)
      ? `<div class="gp-card cm-host"><p class="gc-kicker">Only you can see this</p><h3 class="gp-h3">Welcome your women in</h3><blockquote>${esc(WELCOME)}</blockquote>
          <div class="mt-5 flex flex-wrap gap-2"><button type="button" class="gp-btn gp-btn-dark" data-hello>Post it and pin it</button><button type="button" class="gp-btn gp-btn-ghost" data-hello-edit>Change it first</button></div></div>` : '';
    el.innerHTML = hello + (posts.length
      ? posts.map(postHTML).join('')
      : msgCard(feed.posts.length ? 'Nothing here yet' : 'Be the first', feed.posts.length ? 'Nothing in this category yet. Start it.' : 'Share a win. Small ones count. Especially the small ones.'));

    const top = [...feed.posts].sort((a, b) => (b.category === 'win' ? 1 : 0) - (a.category === 'win' ? 1 : 0) || b.at - a.at).slice(0, 3);
    dash.innerHTML = top.length
      ? top.map((p) => `<a href="#community" class="block rounded-[1.3rem] border border-[rgba(107,79,61,0.11)] bg-white/70 p-4 transition hover:bg-white">
          <div class="flex items-center gap-2">${avatar(p.name, p.host, true)}<b class="text-sm font-medium">${esc(p.name)}</b><span class="text-xs text-ink-mute">· ${esc(catLabel(p.category))}</span></div>
          <p class="mt-2 line-clamp-3 font-serif text-lg leading-snug">${esc(p.text)}</p>
          <p class="mt-2 text-xs text-ink-mute">${p.hearts ? plural(p.hearts, 'heart') + ' · ' : ''}${ago(p.at)}</p></a>`).join('')
      : dashMsg('No posts yet. Be the first to share a win.');
    renderStats();
  }

  // Composer
  const composerText = $<HTMLTextAreaElement>('#composer-text');
  function setCat(id: string, placeholder?: string) {
    composerCat = id;
    $$<HTMLElement>('#composer-cats [data-cat]').forEach((b) => {
      b.classList.toggle('is-on', b.dataset.cat === id);
      if (b.dataset.cat === id) composerText.placeholder = placeholder || b.dataset.ph || '';
    });
  }
  $('#composer-cats').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-cat]');
    if (b) setCat(b.dataset.cat!);
  });
  composerText.addEventListener('input', () => {
    const n = composerText.value.length;
    $('#composer-count').textContent = n > 900 ? `${1200 - n} characters left` : '';
  });
  $<HTMLFormElement>('#composer').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = composerText.value.trim();
    if (!text) { composerText.focus(); return; }
    const btn = $<HTMLButtonElement>('#composer button[type="submit"]');
    btn.disabled = true;
    try {
      await api('POST', { action: 'post', category: composerCat, text, name: state.profile.name, handle: state.profile.handle, signs: mySigns() });
      composerText.value = '';
      $('#composer-count').textContent = '';
      toast(composerCat === 'win' ? 'Posted. Look at you.' : 'Posted');
      await loadFeed();
    } catch (err: any) {
      toast(err.message);
    } finally {
      btn.disabled = false;
    }
  });

  $('#feed-filters').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-feed]');
    if (!b) return;
    feedFilter = b.dataset.feed!;
    $$('#feed-filters button').forEach((x) => x.classList.toggle('is-on', x === b));
    renderFeed();
  });

  $('#feed').addEventListener('click', async (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-retry]')) { loadFeed(); return; }
    const card = t.closest<HTMLElement>('[data-post]');
    if (!card) return;
    const p = feed.posts.find((x) => x.id === card.dataset.post)!;
    try {
      if (t.closest('[data-heart]')) {
        p.hearted = !p.hearted;
        p.hearts += p.hearted ? 1 : -1;
        renderFeed();
        await api('POST', { action: 'heart', id: p.id, on: p.hearted });
      } else if (t.closest('[data-toggle-replies]')) {
        if (openReplies.has(p.id)) openReplies.delete(p.id); else openReplies.add(p.id);
        renderFeed();
        if (openReplies.has(p.id)) $<HTMLInputElement>(`#reply-${p.id}`)?.focus();
      } else if (t.closest('[data-pin]')) {
        const on = feed.pinned !== p.id;
        await api('POST', { action: 'pin', id: p.id, on });
        feed.pinned = on ? p.id : null;
        renderFeed();
        toast(on ? 'Pinned to the top' : 'Unpinned');
      } else if (t.closest('[data-delete-reply]')) {
        if (!confirm('Remove this reply?')) return;
        await api('POST', { action: 'delete', id: p.id, reply: t.closest<HTMLElement>('[data-reply]')!.dataset.reply });
        await loadFeed();
      } else if (t.closest('[data-delete]')) {
        if (!confirm('Remove this post for everyone?')) return;
        await api('POST', { action: 'delete', id: p.id });
        await loadFeed();
        toast('Removed');
      }
    } catch (err: any) {
      toast(err.message);
      loadFeed();
    }
  });
  $('#feed').addEventListener('submit', async (e) => {
    const f = e.target as HTMLFormElement;
    e.preventDefault();
    if (!f.matches('[data-reply-form]')) return;
    const input = $<HTMLInputElement>('input', f);
    const text = input.value.trim();
    if (!text) return;
    const id = f.closest<HTMLElement>('[data-post]')!.dataset.post!;
    try {
      await api('POST', { action: 'reply', id, text, name: state.profile.name });
      openReplies.add(id);
      await loadFeed();
    } catch (err: any) { toast(err.message); }
  });

  $$('[data-edit-profile]').forEach((b) => b.addEventListener('click', () => showProfile(true)));

  // The share prompt for this week, and "share a win" from home.
  function renderSharePrompt() {
    const c = clock();
    const i = c.before ? 0 : Math.min(c.week, data.communityPrompts.length) - 1;
    $('#share-week').textContent = c.before ? 'Before day 1' : `Week ${i + 1} · share this`;
    $('#share-prompt').textContent = data.communityPrompts[i];
  }
  const focusComposer = (cat: string, placeholder?: string) => {
    setCat(cat, placeholder);
    setTimeout(() => { composerText.focus(); composerText.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 80);
  };
  $('#share-answer').addEventListener('click', () => {
    const c = clock();
    focusComposer(c.before || c.week === 1 ? 'intro' : 'win', $('#share-prompt').textContent || undefined);
  });
  const challengeUI = initChallenges({
    ideas: data.challengeIdeas, api, toast, signedIn: () => !!sync.account, host: () => !!state.host,
    share: (hint) => { location.hash = 'community'; setTimeout(() => focusComposer('win', hint), 60); },
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !app.hidden) challengeUI.load(); });
  $$('[data-share-win]').forEach((a) => a.addEventListener('click', () => focusComposer('win')));

  // ------------------------------------------------------------------ home
  function renderStats() {
    let total = 0, done = 0;
    data.roadmap.forEach((r) => r.tasks.forEach((_, i) => { total++; if (state.checks[`rm-${r.week}-${i}`]) done++; }));
    const myPosts = feed.posts.filter((p) => p.mine).length;
    const tiles: [string, string][] = [
      [String(streak()), 'Routine days in a row'],
      [String(affStreak()), 'Affirmation days in a row'],
      [String(thisMonth().length), 'Rituals this month'],
      [feed.status === 'ok' ? String(myPosts) : `${Math.round((done / total) * 100)}%`, feed.status === 'ok' ? 'Posts you shared' : 'Roadmap done'],
    ];
    $('#dash-stats').innerHTML = tiles.map(([n, l]) => `<div class="gp-stat"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('');
  }

  // ----------------------------------------------------------- affirmations
  // The heart of the program. A new one every day, drawn from the whole
  // library, plus her favourites, her own words and a daily mirror practice.
  const favs = () => (state.favs ||= []);
  const mine = () => (state.myAffirmations ||= []);
  const affLog = () => (state.affirmLog ||= []);
  const affPool = data.affirmationThemes.flatMap((t) => t.items.map((a) => ({ a, theme: t })));
  function todaysAffirmation() {
    const n = daysBetween(new Date(2026, 0, 1), new Date());
    // Step through the library in a fixed spread so neighbouring days change theme.
    // Brand affirmations wait until she has reached part 3, the personal brand.
    const at = state.course?.at?.split('/')[0];
    const inBrand = data.course.modules.find((m: any) => m.id === at)?.part === 3 || data.course.modules.some((m: any) => m.part === 3 && m.steps.some((x: any) => state.course?.done[x.id]));
    const pool = inBrand ? affPool : affPool.filter((x) => x.theme.id !== 'brand');
    return pool[(((n * 9) % pool.length) + pool.length) % pool.length];
  }
  function affStreak() {
    const days = new Set(affLog());
    let n = 0;
    const d = new Date();
    if (!days.has(isoLocal(d))) d.setDate(d.getDate() - 1); // not practised yet today: keep yesterday's run
    while (days.has(isoLocal(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function renderAffirmations() {
    const t = todaysAffirmation();
    const isFav = favs().includes(t.a);
    $('#today-affirmation').textContent = t.a;
    $('#today-affirmation').classList.toggle('is-long', t.a.length > 70);
    $('#today-aff-theme').textContent = `${t.theme.title} · ${t.theme.line}`;
    $('#aff-today').textContent = t.a;
    const done = affLog().includes(today());
    $('#aff-today-meta').textContent = `Today's affirmation · ${t.theme.title}${done ? ' · practised today' : ''}`;
    $$<HTMLElement>('[data-fav-today]').forEach((b) => {
      b.classList.toggle('is-on', isFav);
      b.setAttribute('aria-pressed', String(isFav));
      b.setAttribute('aria-label', isFav ? 'Remove from my favourites' : 'Save to my favourites');
    });
    $('#aff-streak').textContent = String(affStreak());
    $('#aff-days').textContent = String(new Set(affLog()).size);
    $$<HTMLElement>('[data-fav]').forEach((b) => {
      const on = favs().includes(b.dataset.fav!);
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
      b.closest('.gp-aff-tile')?.classList.toggle('is-fav', on);
    });
    $('#aff-mine').innerHTML = mine().length
      ? mine().map((a, i) => `<li><span>${esc(a)}</span>
          <button type="button" class="gp-act" data-practice-one="${esc(a)}">Practise</button>
          <button type="button" class="gp-act" data-aff-remove="${i}" aria-label="Remove">${ICON.trash}</button></li>`).join('')
      : '<li class="gp-aff-empty">Write the sentence the woman you are becoming would say about herself. Start with I am, I have or I receive.</li>';
    applyAffFilter();
  }
  function toggleFav(a: string) {
    const f = favs();
    const i = f.indexOf(a);
    if (i >= 0) f.splice(i, 1); else f.push(a);
    save();
    renderAffirmations();
    toast(i >= 0 ? 'Removed from favourites' : 'Saved to your favourites');
  }

  let affFilter = 'all';
  function applyAffFilter() {
    const favOnly = affFilter === 'fav';
    $$<HTMLElement>('[data-aff-theme]').forEach((g) => {
      if (favOnly) {
        let any = false;
        $$<HTMLElement>('[data-aff]', g).forEach((tile) => {
          const on = favs().includes(tile.dataset.aff!);
          tile.hidden = !on;
          any ||= on;
        });
        g.hidden = !any;
      } else {
        $$<HTMLElement>('[data-aff]', g).forEach((tile) => (tile.hidden = false));
        g.hidden = affFilter !== 'all' && g.dataset.affTheme !== affFilter;
      }
    });
    $('#aff-fav-empty').classList.toggle('hidden', !(favOnly && !favs().length));
  }
  $('#aff-filters').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-aff-filter]');
    if (!b) return;
    affFilter = b.dataset.affFilter!;
    $$('#aff-filters button').forEach((x) => x.classList.toggle('is-on', x === b));
    applyAffFilter();
  });

  $('#aff-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $<HTMLInputElement>('#aff-new');
    const v = input.value.trim().replace(/\s+/g, ' ');
    const hint = $('#aff-hint');
    if (!v) return;
    if (/^i\s+(will|want|hope|wish|need|should|am going to)\b|^i'll\b/i.test(v)) {
      hint.textContent = 'Say it as if it is already true. Try "I am", "I have" or "I receive" instead.';
      return;
    }
    if (mine().includes(v)) { hint.textContent = 'That one is already yours.'; return; }
    hint.textContent = '';
    mine().push(v);
    input.value = '';
    save();
    renderAffirmations();
    toast('Added. Say it in the mirror tonight.');
  });

  // Mirror practice: each affirmation three times, out loud.
  const affDialog = $<HTMLDialogElement>('#aff-dialog');
  let practice: string[] = [];
  let pIndex = 0;
  let pReps = 0;
  let pSaid = 0;
  function practiceSet(only?: string) {
    if (only) return [only];
    const t = todaysAffirmation();
    const set = [...new Set([t.a, ...mine(), ...favs()])].slice(0, 7);
    // Fill to five from today's theme, so a first practice is never one line.
    for (const a of t.theme.items) { if (set.length >= 5) break; if (!set.includes(a)) set.push(a); }
    return set;
  }
  function showStep() {
    const run = pIndex < practice.length;
    $('#aff-p-run').hidden = !run;
    $('#aff-p-done').hidden = run;
    if (!run) {
      const s = affStreak();
      $('#aff-p-count').textContent = 'Mirror practice';
      $('#aff-p-summary').textContent = `${plural(pSaid, 'affirmation')}, three times each. ${s > 1 ? `${s} days in a row.` : 'Come back tomorrow and keep the promise.'}`;
      return;
    }
    $('#aff-p-count').textContent = `${pIndex + 1} of ${practice.length}`;
    $('#aff-p-text').textContent = practice[pIndex];
    $$('#aff-dialog .gp-reps span').forEach((d, i) => d.classList.toggle('is-on', i < pReps));
    $('#aff-p-reps').textContent = `Said ${pReps} of 3 times`;
    $('#aff-p-said').textContent = pReps === 2 ? 'Third time. Mean it.' : pReps === 1 ? 'Again' : 'I said it';
  }
  function finishPractice() {
    if (!affLog().includes(today())) affLog().push(today());
    save();
    renderAffirmations();
    renderStats();
  }
  function startPractice(only?: string) {
    practice = practiceSet(only);
    pIndex = 0; pReps = 0; pSaid = 0;
    showStep();
    if (!affDialog.open) affDialog.showModal();
  }
  $('#aff-p-said').addEventListener('click', () => {
    pReps++;
    if (pReps >= 3) {
      pSaid++; pIndex++; pReps = 0;
      if (pIndex >= practice.length) finishPractice();
    }
    showStep();
  });
  $('#aff-p-skip').addEventListener('click', () => {
    pIndex++; pReps = 0;
    if (pIndex >= practice.length && pSaid) finishPractice();
    showStep();
  });
  $$('[data-close-aff]').forEach((b) => b.addEventListener('click', () => affDialog.close()));
  affDialog.addEventListener('click', (e) => { if (e.target === affDialog) affDialog.close(); });

  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-practice]')) { startPractice(); return; }
    const one = t.closest<HTMLElement>('[data-practice-one]');
    if (one) { startPractice(one.dataset.practiceOne); return; }
    const fv = t.closest<HTMLElement>('[data-fav]');
    if (fv) { toggleFav(fv.dataset.fav!); return; }
    if (t.closest('[data-fav-today]')) { toggleFav(todaysAffirmation().a); return; }
    const cp = t.closest<HTMLElement>('[data-copy-aff]');
    if (cp) { copy(cp.dataset.copyAff!); return; }
    const rm = t.closest<HTMLElement>('[data-aff-remove]');
    if (rm) { mine().splice(Number(rm.dataset.affRemove), 1); save(); renderAffirmations(); }
  });
  $('#aff-copy-today').addEventListener('click', () => copy(todaysAffirmation().a));

  // ------------------------------------------------------ profile & chart
  let circleTimer = 0;
  const profileUI = initProfile({
    astro: data.astro,
    get: () => state,
    set: (patch) => { Object.assign(state, patch); save(); if ('chartText' in patch || 'birth' in patch) courseUI.renderCharts(); },
    toast,
    copy,
    renderMe,
    addAffirmation: (a) => {
      if (!a || mine().includes(a)) return false;
      mine().push(a);
      save();
      renderAffirmations();
      return true;
    },
    // Several quick edits become one save, after the server's two-second limit.
    onProfileChange: () => { clearTimeout(circleTimer); circleTimer = window.setTimeout(() => syncCircle(true), 2200); },
  });

  // ----------------------------------------------------------- creator bank
  // Ids come from the text itself, so saved items survive new additions.
  const bankId = (t: string) => { let x = 5381; for (let k = 0; k < t.length; k++) x = ((x << 5) + x + t.charCodeAt(k)) | 0; return (x >>> 0).toString(36); };
  const bankItems = data.bank.map((b) => ({ ...b, id: bankId(b.s + b.t) }));
  const saved = () => (state.bankSaved ||= []);
  const used = () => (state.bankUsed ||= []);
  let bankTab = 'all';
  let bankQ = '';
  const fold = (x: string) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function toggleIn(list: string[], id: string) {
    const k = list.indexOf(id);
    if (k >= 0) list.splice(k, 1); else list.push(id);
  }
  function renderBank() {
    const q = fold(bankQ.trim());
    const items = bankItems.filter((b) =>
      (bankTab === 'all' || (bankTab === 'saved' ? saved().includes(b.id) : b.s === bankTab)) &&
      (!q || fold([b.title, b.t, b.g, ...(b.steps || [])].join(' ')).includes(q)));
    const sec = data.bankSections.find((x) => x.id === bankTab);
    const lead = $('#bank-lead');
    lead.textContent = sec ? sec.lead : bankTab === 'saved' ? 'Your saved pieces. Tap the bookmark on anything to keep it here.' : '';
    lead.hidden = !lead.textContent;
    $('#bank-count').textContent = `${plural(items.length, 'piece')}${q ? ` for "${bankQ.trim()}"` : ''}`;
    if (!items.length) {
      const empty = bankTab === 'saved' && !q;
      $('#bank-list').innerHTML = `<div class="gp-card gp-empty"><p class="font-display text-3xl">${empty ? 'Nothing saved yet' : 'Nothing found'}</p>
        <p class="mx-auto mt-2 max-w-md text-ink-soft">${empty ? 'Tap the bookmark on any hook, caption or idea to keep it here.' : 'Try another word, or look in Everything.'}</p></div>`;
      return;
    }
    // Grouped by section, then by group, in the order they are written.
    const out: string[] = [];
    for (const secDef of data.bankSections) {
      const inSec = items.filter((b) => b.s === secDef.id);
      if (!inSec.length) continue;
      const groups = [...new Set(inSec.map((b) => b.g))];
      out.push(`<section aria-label="${esc(secDef.title)}">
        ${bankTab === secDef.id ? '' : `<h3 class="font-display text-[2rem] leading-none">${esc(secDef.title)}</h3>`}
        ${groups.map((g) => `<div class="mt-5"><p class="gp-eyebrow">${esc(g)}</p><div class="gp-bank-grid mt-3">
          ${inSec.filter((b) => b.g === g).map((b) => {
            const sv = saved().includes(b.id), us = used().includes(b.id);
            return `<article class="gp-bank-item ${sv ? 'is-saved' : ''} ${us ? 'is-used' : ''}" data-s="${b.s}" data-bank="${b.id}">
              ${b.title ? `<p class="gp-h3 !text-[1.35rem]">${esc(b.title)}</p>` : ''}
              <p class="gp-bank-text ${b.title ? 'mt-2' : ''}">${fill(b.t, {}, true)}</p>
              ${b.steps ? `<ol class="gp-bank-steps">${b.steps.map((x) => `<li>${fill(x, {}, true)}</li>`).join('')}</ol>` : ''}
              <div class="gp-bank-actions">
                <button type="button" class="gp-act" data-bank-copy aria-label="Copy">${ICON.copy}<span>Copy</span></button>
                <button type="button" class="gp-act ${sv ? 'is-on' : ''}" data-bank-save aria-pressed="${sv}" aria-label="${sv ? 'Remove from saved' : 'Save'}">${ICON.bookmark}</button>
                <button type="button" class="gp-act ml-auto ${us ? 'is-on' : ''}" data-bank-used aria-pressed="${us}">${ICON.check}<span>${us ? 'Used' : 'Mark used'}</span></button>
              </div>
            </article>`;
          }).join('')}</div></div>`).join('')}
      </section>`);
    }
    $('#bank-list').innerHTML = out.join('');
  }
  $('#bank-tabs').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-bank-tab]');
    if (!b) return;
    bankTab = b.dataset.bankTab!;
    $$('#bank-tabs button').forEach((x) => x.classList.toggle('is-on', x === b));
    renderBank();
  });
  let bankTimer = 0;
  $<HTMLInputElement>('#bank-q').addEventListener('input', (e) => {
    clearTimeout(bankTimer);
    bankTimer = window.setTimeout(() => { bankQ = (e.target as HTMLInputElement).value; renderBank(); }, 120);
  });
  $('#bank-list').addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const card = t.closest<HTMLElement>('[data-bank]');
    if (!card) return;
    const item = bankItems.find((b) => b.id === card.dataset.bank)!;
    if (t.closest('[data-bank-copy]')) {
      const steps = (item.steps || []).map((x, k) => `${k + 1}. ${x}`).join('\n');
      copy(fill([item.title, item.t, steps].filter(Boolean).join('\n\n')));
      return;
    }
    if (t.closest('[data-bank-save]')) { toggleIn(saved(), item.id); save(); renderBank(); return; }
    if (t.closest('[data-bank-used]')) { toggleIn(used(), item.id); save(); renderBank(); }
  });

  function renderHome() {
    const c = clock();
    const h = c.now.getHours();
    const hello = h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const first = (state.profile.name || '').split(' ')[0];
    $('#dash-date').textContent = fmt(c.now, { weekday: 'long', day: 'numeric', month: 'long' });
    $('#dash-greet').innerHTML = `${hello}${first ? ',' : ''} <span class="italic gp-accent">${esc(first || 'goddess')}.</span>`;

    courseUI.renderHome();

    renderAffirmations();

    // Next live call
    const next = data.weeks.find((wk) => daysBetween(c.now, parseLocal(wk.callDate)) >= 0);
    const nc = $('#next-call');
    if (next) {
      const d = parseLocal(next.callDate);
      const n = daysBetween(c.now, d);
      const when = n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : fmt(d, { weekday: 'long', day: 'numeric', month: 'short' });
      const isLive = state.tier !== 'rising';
      const link = data.program.links.liveCall;
      nc.innerHTML = `
        <p class="gp-eyebrow">${isLive ? 'Next live call' : 'Next call recording'}${n > 1 ? ` · in ${n} days` : ''}</p>
        <p class="mt-2 font-display text-[1.9rem] leading-tight">Week ${next.n} · ${esc(next.title)}</p>
        <p class="mt-1 text-ink-soft">${when}${data.program.callTime ? ' · ' + esc(data.program.callTime) : ''}${isLive ? '' : ' · recording shortly after'}</p>
        ${isLive && link && n === 0 ? `<a class="gp-btn gp-btn-dark mt-4" href="${esc(link)}" target="_blank" rel="noopener">Join the live call</a>` : ''}`;
    } else {
      nc.innerHTML = `<p class="gp-eyebrow">Live calls</p><p class="mt-2 text-ink-soft">All six calls are done. Every recording is in <a class="gp-link" href="#weeks">The 6 weeks</a>.</p>`;
    }

    renderDay();
    renderStats();
  }

  // ------------------------------------------------- weeks + roadmap meta
  function renderProgress() {
    const c = clock();
    let total = 0, done = 0;
    data.roadmap.forEach((r) => {
      const wkDone = r.tasks.filter((_, i) => state.checks[`rm-${r.week}-${i}`]).length;
      total += r.tasks.length; done += wkDone;
      const card = $(`[data-rm-week="${r.week}"]`);
      card.classList.toggle('is-now', !c.before && !c.after && r.week === c.week);
      card.classList.toggle('is-done', wkDone === r.tasks.length);
      const from = new Date(start.getTime() + (r.week - 1) * 7 * DAY);
      const to = new Date(Math.min(from.getTime() + 6 * DAY, start.getTime() + (data.program.totalDays - 1) * DAY));
      $(`[data-rm-dates="${r.week}"]`).textContent = `${fmt(from)} – ${fmt(to)}`;
    });
    const pct = Math.round((done / total) * 100);
    $('#roadmap-bar').style.width = pct + '%';
    $('#roadmap-progress').textContent = `${done} of ${total} done · ${pct}%`;

    data.weeks.forEach((w) => {
      const meta = $(`[data-week-meta="${w.n}"]`);
      const d = parseLocal(w.callDate);
      const isNow = !c.before && c.week === w.n;
      meta.classList.toggle('is-now', isNow);
      meta.textContent = state.checks[`wk-${w.n}-done`] ? 'Done' : isNow ? 'This week' : fmt(d);
    });
  }

  function openCurrentWeek() {
    const c = clock();
    const n = c.before ? 1 : Math.min(c.week, data.weeks.length);
    $<HTMLDetailsElement>(`[data-week="${n}"]`).open = true;
  }

  // -------------------------------------------------------------- workbook
  function renderNotes() {
    $$<HTMLTextAreaElement>('textarea[data-note]').forEach((t) => (t.value = state.notes[t.dataset.note!] || ''));
    $$('.gj').forEach((d) => {
      const all = $$<HTMLTextAreaElement>('textarea', d);
      $('[data-journal-count]', d).textContent = `${all.filter((t) => t.value.trim()).length} of ${all.length} written`;
    });
  }
  document.addEventListener('input', (e) => {
    const el = e.target as HTMLTextAreaElement;
    if (el.dataset?.note !== undefined) { state.notes[el.dataset.note] = el.value; save(); }
  });
  $('#wb-download').addEventListener('click', () => {
    let out = `${data.program.name} · My journal\nDownloaded ${fmt(new Date(), { day: 'numeric', month: 'long', year: 'numeric' })}\n`;
    let section = '';
    $$<HTMLTextAreaElement>('#panel-workbook textarea[data-note]').forEach((t) => {
      if (t.dataset.section !== section) { section = t.dataset.section!; out += `\n\n=== ${section} ===\n`; }
      out += `\n${t.dataset.q}\n${(state.notes[t.dataset.note!] || '').trim() || '—'}\n`;
    });
    const ritualNotes = data.rituals.flatMap((r) => r.prompts.map((p, i) => [r.title, p, state.notes[`rit-${r.id}-${i}`]]).filter(([, , v]) => v?.trim()));
    if (ritualNotes.length) {
      out += `\n\n=== Rituals ===\n`;
      ritualNotes.forEach(([t, p, v]) => (out += `\n${t}: ${p}\n${v!.trim()}\n`));
    }
    download('goddess-creator-journal.txt', out);
  });
  $('#wb-print').addEventListener('click', () => window.print());

  // --------------------------------------------------------------- prompts
  const fill = (tpl: string, extra: Record<string, string> = {}, html = false) => {
    const vals: Record<string, string> = { ...state.brand, chart: state.chartText || '', ...extra };
    const text = html ? esc(tpl) : tpl;
    return text.replace(/\{\{(\w+)\}\}/g, (_, k) => {
      const v = (vals[k] || '').trim();
      if (!html) return v || `[${k}]`;
      return v ? `<mark>${esc(v)}</mark>` : `<mark class="is-empty">[${k}]</mark>`;
    });
  };

  let filter = 'all';
  const rank = (t?: Tier) => data.tiers[t || 'rising'].rank;
  function renderPrompts() {
    const mine = rank(state.tier);
    $('#prompt-list').innerHTML = data.prompts
      .filter((p) => filter === 'all' || p.category === filter)
      .map((p) => {
        const locked = rank(p.tier) > mine;
        return `<article class="gp-card gp-prompt ${locked ? 'is-locked' : ''}">
          <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span class="gp-num">${esc(p.category)}</span>
            <h3 class="gp-h3">${esc(p.title)}</h3>
          </div>
          <p class="mt-1 text-sm text-ink-mute">${esc(p.use)}</p>
          <pre class="gp-pre mt-4">${locked ? esc(p.prompt) : fill(p.prompt, {}, true)}</pre>
          ${locked
            ? `<p class="mt-4 text-sm text-ink-soft">Included in Goddess Creator and the Divine Inner Circle. <a class="gp-link" href="#deals">Upgrade</a></p>`
            : `<button class="gp-btn gp-btn-dark mt-4" type="button" data-copy-prompt="${p.id}">Copy prompt</button>`}
        </article>`;
      })
      .join('');
  }
  $$<HTMLButtonElement>('[data-filter]').forEach((b) =>
    b.addEventListener('click', () => {
      filter = b.dataset.filter!;
      $$('[data-filter]').forEach((x) => x.classList.toggle('is-on', x === b));
      renderPrompts();
    })
  );
  $('#prompt-list').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-copy-prompt]');
    if (!b) return;
    const p = data.prompts.find((x) => x.id === b.dataset.copyPrompt)!;
    copy(fill(p.prompt));
  });
  function renderBrand() {
    $$<HTMLInputElement>('[data-brand]').forEach((i) => (i.value = state.brand[i.dataset.brand!] || ''));
  }
  $('#brand-form').addEventListener('input', (e) => {
    const i = e.target as HTMLInputElement;
    state.brand[i.dataset.brand!] = i.value;
    save();
    renderPrompts();
    renderTemplate();
    renderBank();
    brandUI.renderHome();
  });
  $('#brand-form').addEventListener('submit', (e) => e.preventDefault());

  // ------------------------------------------------ spoiled by the universe
  const spoiledUI = initSpoiled({
    data: data.spoiled,
    get: () => state,
    save,
    toast,
    share: (text) => {
      location.hash = '#community';
      setTimeout(() => {
        $<HTMLElement>('#composer-cats [data-cat="spoiled"]')?.click();
        const ta = $<HTMLTextAreaElement>('#composer-text');
        ta.value = text;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.focus();
      }, 60);
    },
  });

  // ------------------------------------------------------- build your brand
  const brandUI = initBrandSchool({
    steps: data.school.steps,
    bible: data.school.bible,
    signReads: data.astro.signReads,
    assess: data.assess,
    get: () => state,
    save,
    copy,
    toast,
    fill: (tpl, extra) => fill(tpl, extra),
    download: (name, text) => download(name, text),
    onBrandChange: () => { renderBrand(); renderPrompts(); renderTemplate(); renderBank(); },
  });

  // ------------------------------------------------------------ the course
  const courseUI = initCourse({
    data: data.course,
    school: data.school.steps,
    chart: { self: data.selfReads, signs: data.astro.signReads, rituals: Object.fromEntries(data.rituals.map((r: { id: string; title: string }) => [r.id, r.title])), ...data.life },
    weekDays: data.week.days,
    start: data.program.startDate,
    noteTitle: (id) => data.noteTitles[id] || 'A page from her journal',
    get: () => state,
    save, toast, copy,
    hasHabit: (t) => SLOTS.some((s) => routines()[s].includes(t)),
    toggleHabit: (slot, t) => {
      const at = SLOTS.find((s) => routines()[s].includes(t));
      if (at) routines()[at] = routines()[at].filter((x) => x !== t);
      else routines()[slot].push(t);
      routineChanged();
    },
    affirmed: finishPractice,
    onBrandChange: () => { renderBrand(); renderPrompts(); renderTemplate(); renderBank(); },
  });

  const clientsUI = initClients({ tiers: data.tiers, sessions: data.course.sessions, record: courseUI.record, toast, copy });

  // ------------------------------------------- results, content plan, media kit
  const growUI = initGrow({
    data: data.grow,
    get: () => state,
    save,
    toast,
    copy,
    fill: (tpl, extra) => fill(tpl, extra),
    download: (name, text, type) => download(name, text, type),
    share: (text) => {
      location.hash = '#community';
      setTimeout(() => {
        $<HTMLElement>('#composer-cats [data-cat="win"]')?.click();
        const ta = $<HTMLTextAreaElement>('#composer-text');
        ta.value = text;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.focus();
      }, 60);
    },
  });

  // ----------------------------------------------------------- brand deals
  const followUp = (d: Deal): { label: string; due: boolean } | null => {
    if (!d.sent || !['Pitched', 'Followed up'].includes(d.status)) return null;
    const sent = parseLocal(d.sent);
    const age = daysBetween(sent, new Date());
    const target = d.status === 'Pitched' ? data.followUpDays[0] : data.followUpDays[1];
    const left = target - age;
    const date = new Date(sent.getTime() + target * DAY);
    if (left <= 0) return { label: left === 0 ? 'Due today' : `Overdue · ${fmt(date)}`, due: true };
    return { label: `Day ${target} · ${fmt(date)}`, due: false };
  };

  function renderDeals() {
    const rows = $('#deal-rows');
    const deals = [...state.deals].sort((a, b) => (followUp(b)?.due ? 1 : 0) - (followUp(a)?.due ? 1 : 0));
    $('#deal-empty').hidden = deals.length > 0;
    rows.innerHTML = deals
      .map((d) => {
        const f = followUp(d);
        return `<tr data-deal="${d.id}">
          <td><b>${esc(d.brand)}</b>${d.notes ? `<small>${esc(d.notes)}</small>` : ''}</td>
          <td>${esc(d.contact) || '<span class="text-ink-faint">—</span>'}</td>
          <td>${d.sent ? fmt(parseLocal(d.sent)) : '<span class="text-ink-faint">Not yet</span>'}</td>
          <td>${f ? `<span class="gp-due ${f.due ? 'is-due' : ''}">${f.label}</span>` : '<span class="text-ink-faint">—</span>'}</td>
          <td><select data-deal-status aria-label="Status for ${esc(d.brand)}">${data.outreachStatuses
            .map((s) => `<option ${s === d.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
          <td>${d.value ? '$' + d.value.toLocaleString('en-US') : '<span class="text-ink-faint">—</span>'}</td>
          <td class="whitespace-nowrap">
            <button type="button" class="gp-link" data-deal-pitch>Pitch</button>
            <button type="button" class="gp-remove" data-deal-del aria-label="Remove ${esc(d.brand)}">×</button>
          </td>
        </tr>`;
      })
      .join('');

    const pitched = state.deals.filter((d) => d.status !== 'To pitch').length;
    const due = state.deals.filter((d) => followUp(d)?.due).length;
    const paid = state.deals.filter((d) => d.status === 'Paid deal');
    const value = paid.reduce((s, d) => s + (d.value || 0), 0);
    $('#deal-stats').innerHTML = [
      [state.deals.length, 'Brands on your list'],
      [pitched, 'Pitched'],
      [due, 'Follow-ups due'],
      ['$' + value.toLocaleString('en-US'), `Paid · ${paid.length} ${paid.length === 1 ? 'deal' : 'deals'}`],
    ].map(([n, l]) => `<div class="gp-stat"><b>${n}</b><span>${l}</span></div>`).join('');

    $('#tpl-brands').innerHTML = state.deals.map((d) => `<option value="${esc(d.brand)}"></option>`).join('');
  }

  $('#deal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target as HTMLFormElement;
    const v = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).value.trim();
    state.deals.push({
      id: Math.random().toString(36).slice(2, 10),
      brand: v('brand'), contact: v('contact'), sent: v('sent'),
      status: v('sent') ? 'Pitched' : 'To pitch',
      value: Number(v('value')) || 0, notes: v('notes'),
    });
    f.reset();
    save(); renderDeals();
    (f.elements.namedItem('brand') as HTMLInputElement).focus();
  });

  $('#deal-rows').addEventListener('change', (e) => {
    const sel = e.target as HTMLSelectElement;
    if (!sel.matches('[data-deal-status]')) return;
    const d = state.deals.find((x) => x.id === sel.closest<HTMLElement>('tr')!.dataset.deal)!;
    const was = d.status;
    d.status = sel.value;
    if (was === 'To pitch' && d.status === 'Pitched' && !d.sent) d.sent = today();
    if (d.status === 'Followed up' && was === 'Pitched') toast('Last nudge on day 10.');
    if (d.status === 'Paid deal') {
      if (!d.value) {
        const amt = prompt(`What is the ${d.brand} deal worth, in dollars?`);
        if (amt && !isNaN(Number(amt))) d.value = Number(amt);
      }
      toast('A paid deal. Know your worth. Then charge it.');
    }
    save(); renderDeals();
  });

  $('#deal-rows').addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const row = t.closest<HTMLElement>('tr');
    if (!row) return;
    const d = state.deals.find((x) => x.id === row.dataset.deal)!;
    if (t.closest('[data-deal-del]')) {
      if (!confirm(`Remove ${d.brand} from your tracker?`)) return;
      state.deals = state.deals.filter((x) => x !== d);
      save(); renderDeals();
    } else if (t.closest('[data-deal-pitch]')) {
      $<HTMLInputElement>('#tpl-brand').value = d.brand;
      $<HTMLInputElement>('#tpl-contact').value = /@/.test(d.contact) ? '' : d.contact.split(' ')[0];
      const f = followUp(d);
      $<HTMLSelectElement>('#tpl-pick').value = d.status === 'To pitch' ? 'cold-email' : f ? 'follow-up' : $<HTMLSelectElement>('#tpl-pick').value;
      renderTemplate();
      $('#tpl-out').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  $('#deal-export').addEventListener('click', () => {
    const cell = (s: string | number) => `"${String(s).replace(/"/g, '""')}"`;
    const head = ['Brand', 'Contact', 'Date sent', 'Next follow-up', 'Status', 'Deal value', 'Notes'];
    const lines = state.deals.map((d) => [d.brand, d.contact, d.sent, followUp(d)?.label || '', d.status, d.value || '', d.notes].map(cell).join(','));
    download('outreach-tracker.csv', [head.map(cell).join(','), ...lines].join('\n'), 'text/csv');
  });

  function templateText() {
    const t = data.pitchTemplates.find((x) => x.id === $<HTMLSelectElement>('#tpl-pick').value)!;
    const extra = {
      brand: $<HTMLInputElement>('#tpl-brand').value,
      contact: $<HTMLInputElement>('#tpl-contact').value || 'there',
    };
    return { t, extra };
  }
  function renderTemplate() {
    const { t, extra } = templateText();
    $('#tpl-out').innerHTML = (t.subject ? `Subject: ${fill(t.subject, extra, true)}\n\n` : '') + fill(t.body, extra, true);
  }
  ['#tpl-pick', '#tpl-brand', '#tpl-contact'].forEach((s) => $(s).addEventListener('input', renderTemplate));
  $('#tpl-copy').addEventListener('click', () => {
    const { t, extra } = templateText();
    copy((t.subject ? `Subject: ${fill(t.subject, extra)}\n\n` : '') + fill(t.body, extra));
  });

  // ---------------------------------------------------------- backup/reset
  $('#backup-download').addEventListener('click', () => {
    // The backup is her work, not her keys.
    const { code, host, ...work } = state;
    download(`goddess-creator-backup-${today()}.json`, JSON.stringify(work, null, 2), 'application/json');
  });
  $<HTMLInputElement>('#backup-restore').addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (next?.v !== 1) throw new Error('bad file');
      if (!confirm('Replace what is saved on this device with this backup?')) return;
      // Keep this device's access rather than trusting the file.
      state = { ...load(), ...next, tier: state.tier, host: state.host, code: state.code };
      if (!state.routines) state.routines = { morning: [...(state.routine || [])], midday: [], evening: [] };
      localStorage.setItem(KEY, JSON.stringify(state));
      renderAll();
      sync.changed();
      toast('Backup restored');
    } catch {
      toast('That file is not a Goddess Creator backup');
    } finally {
      (e.target as HTMLInputElement).value = '';
    }
  });
  const signOut = async () => {
    if (sync.account) {
      toast('Saving your work, then signing you out');
      if (!((await sync.finish()) && (await boardUI!.finish())) && !confirm('Your last changes could not be saved to your login. Sign out anyway and lose them?')) return;
      await sync.logout();
      wipe();
      return;
    }
    flush(); // keep the last thing she wrote on this device
    delete state.tier; delete state.code; delete state.host;
    localStorage.setItem(KEY, JSON.stringify(state));
    location.hash = '';
    location.reload();
  };
  $$('[data-sign-out]').forEach((b) => b.addEventListener('click', signOut));

  // ------------------------------------------------------------------ boot
  function renderAll() {
    stale = false;
    weekUI.render();
    weekUI.renderToday();
    goalsUI.render();
    boardUI?.render();
    boardUI?.sync();
    renderMe();
    profileUI.render();
    renderBank();
    brandUI.render();
    spoiledUI.render();
    spoiledUI.renderHome();
    growUI.render();
    renderMoon();
    renderHome();
    renderCheckin();
    renderWeek7();
    renderBuilder();
    renderRituals();
    renderSharePrompt();
    renderPrompts();
    renderBrand();
    renderNotes();
    renderDeals();
    renderTemplate();
    syncChecks();
    renderProgress();
    openCurrentWeek();
  }

  // Refresh "today" if the app is left open past midnight.
  let lastDay = today();
  setInterval(() => {
    if (today() !== lastDay && state.tier) { lastDay = today(); renderAll(); }
  }, 60_000);

  const opened = sync.open();

  // Validate a remembered tier against the current codes' tiers.
  const remembered = state.tier && (state.host || Object.values(data.accessHashes).includes(state.tier));
  const link = /^#(invite|reset)\/([\w-]{40,50})$/.exec(location.hash);
  if (link) history.replaceState(null, '', location.pathname);
  const who = (u: Awaited<typeof opened>) => (typeof u === 'object' ? u : null);
  opened.then((u) => {
    loginsOpen = u === 'out' || !!who(u);
    $$('[data-logins-open]').forEach((n) => (n.hidden = !loginsOpen));
    renderBanner();
  });

  if (link) {
    opened.then(async (u) => {
      if (who(u)) { signedInAs(who(u)!); enter(); toast('You are already signed in. Sign out first to use that link.'); return; }
      try {
        const l = await call({ action: 'link', token: link[2] });
        if (l.kind !== link[1]) throw new Error('This link does not work. Ask Allaia for a new one.');
        if (l.kind === 'invite') return showProfile(false, { token: link[2] }, l.name);
        only(resetForm);
        resetForm.dataset.token = link[2];
        $<HTMLInputElement>('#reset-email').value = l.email;
        $<HTMLInputElement>('#reset-password').focus();
      } catch (e: any) { only(gateForm); $('#gate-err').textContent = e.message; }
    });
  } else if (sync.account) {
    // Show her newest work, but never keep her waiting for a slow connection.
    const slow = new Promise<null>((r) => setTimeout(() => r(null), 2500));
    Promise.race([opened, slow]).then((u) => {
      if (u === 'out') return showLogin();
      if (u && who(u)) signedInAs(who(u)!);
      if (state.tier) enter(); else showLogin();
    });
    opened.then((u) => {
      if (app.hidden || !who(u)) return;
      signedInAs(who(u)!);
      document.body.dataset.tier = state.tier!;
      document.body.toggleAttribute('data-host', !!state.host);
    });
  } else {
    if (remembered && state.profile.name) enter();
    else if (remembered) showProfile();
    else $<HTMLInputElement>('#gate-code').focus();
    opened.then((u) => { if (who(u)) { signedInAs(who(u)!); enter(); } });
  }
}
