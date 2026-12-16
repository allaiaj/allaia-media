// Goddess Creator Program — the brand assessment engine.
// Pure functions: her answers (and her chart, if she has one) in, her
// suggested niches and content out. Runs on her phone; nothing is sent.
import type { Direction, Hobby, IdeaKind } from '../data/goddess-assessment';

export type Quiz = {
  hobbies: string[];
  top: string[];
  teach: string[];
  life?: string;
  place?: string;
  setting?: string;
  camera?: string;
  time?: string;
  goals: string[];
  energy: Record<string, number>;
  done?: boolean;
  suggested?: string[];
};

export type AssessData = {
  hobbies: Hobby[];
  directions: Direction[];
  lifeStages: { id: string; label: string; audience: string; boost: Record<string, number> }[];
  settings: { id: string; label: string; boost: Record<string, number> }[];
  cameraStyles: { id: string; label: string; formats: Record<IdeaKind, string>; note: string }[];
  timeOptions: { id: string; label: string; rhythm: string }[];
  goals: { id: string; label: string; boost: Record<string, number> }[];
  energies: { id: string; left: string; right: string; lean: [string[], string[]] }[];
  blendIdeas: [IdeaKind, string][];
};

export type Idea = { kind: IdeaKind; text: string; format: string; pillar: string };
export type Suggestion = {
  d: Direction;
  score: number;
  level: string;
  niche: string;
  angle: string;
  audience: string;
  reasons: string[];
  pillars: string[];
  product: string;
};
export type Assessment = {
  suggestions: Suggestion[];
  ideas: { hobby: Hobby; teach: boolean; items: Idea[] }[];
  blend: Idea[];
  week: (Idea & { day: number })[];
  rhythm: string;
  cameraNote: string;
};

const ELEMENTS = ['fire', 'earth', 'air', 'water'] as const;
const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const elementOf = (sign: number) => ELEMENTS[sign % 4];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

const LIFE_REASON: Record<string, string> = {
  nine: 'You know the 9-to-5 she is trying to grow beyond',
  student: 'You are where she is, so you speak her language',
  mum: 'You live it every day',
  business: 'You are already building, so you can show it',
  between: 'You are starting over, and that is the story she follows',
  abroad: 'You already live the life she is dreaming about',
};
const SETTING_REASON: Record<string, string> = {
  sea: 'You live by the sea',
  city: 'You live in a big city',
  country: 'You live somewhere slow and green',
  moving: 'You are always on the move',
};

/** Hobbies she has already written about anywhere in the course. */
export function mentioned(text: string, hobbies: Hobby[]) {
  const t = ` ${text.toLowerCase()} `;
  return hobbies
    .filter((h) => h.keywords.some((k) => new RegExp(`(^|[^a-z])${k.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}([^a-z]|$)`).test(t)))
    .map((h) => h.id);
}

export function emptyQuiz(): Quiz {
  return { hobbies: [], top: [], teach: [], goals: [], energy: { pace: 2, mode: 2, open: 2 } };
}

/** What still needs an answer before the result is meaningful. */
export function missing(q: Quiz) {
  const out: string[] = [];
  if (q.hobbies.length < 2) out.push('at least two things you love');
  if (!q.life) out.push('your life right now');
  if (!q.camera) out.push('how you like to be on camera');
  return out;
}

export function assess(q: Quiz, data: AssessData, signs: Record<string, number> = {}): Assessment {
  const H = new Map(data.hobbies.map((h) => [h.id, h]));
  const chosen = q.hobbies.map((id) => H.get(id)).filter(Boolean) as Hobby[];
  const isTop = (id: string) => q.top.includes(id);
  const canTeach = (id: string) => q.teach.includes(id);
  const life = data.lifeStages.find((l) => l.id === q.life);
  const setting = data.settings.find((s) => s.id === q.setting);
  const camera = data.cameraStyles.find((c) => c.id === q.camera) || data.cameraStyles[0];
  const time = data.timeOptions.find((t) => t.id === q.time) || data.timeOptions[1];
  const place = (q.place || '').trim();

  // ---------------------------------------------------------- score
  type Why = { hobbies: [Hobby, number][]; life: number; setting: number; goals: string[]; energy: string[]; chart: string[] };
  const why: Record<string, Why> = {};
  const score: Record<string, number> = {};
  for (const d of data.directions) {
    why[d.id] = { hobbies: [], life: 0, setting: 0, goals: [], energy: [], chart: [] };
    score[d.id] = 0;
  }
  for (const h of chosen) {
    for (const [dir, w] of Object.entries(h.w)) {
      if (!(dir in score)) continue;
      const v = w * (isTop(h.id) ? 2 : 1) * (canTeach(h.id) ? 1.25 : 1);
      score[dir] += v;
      why[dir].hobbies.push([h, v]);
    }
  }
  const hobbyScore = { ...score };
  if (life) for (const [dir, w] of Object.entries(life.boost)) { score[dir] += w; why[dir].life = w; }
  if (setting) for (const [dir, w] of Object.entries(setting.boost)) { score[dir] += w; why[dir].setting = w; }
  for (const g of data.goals.filter((g) => q.goals.includes(g.id)))
    for (const [dir, w] of Object.entries(g.boost)) { score[dir] += w; why[dir].goals.push(g.label.toLowerCase()); }
  for (const e of data.energies) {
    const v = q.energy[e.id] ?? 2;
    if (v === 2) continue;
    const side = v < 2 ? 0 : 1;
    const strength = Math.abs(v - 2) * 0.6;
    for (const dir of e.lean[side]) { score[dir] += strength; why[dir].energy.push((side ? e.right : e.left).toLowerCase()); }
  }
  const sunEl = signs.Sun != null ? elementOf(signs.Sun) : null;
  const moonEl = signs.Moon != null ? elementOf(signs.Moon) : null;
  for (const d of data.directions) {
    if (sunEl && d.element.includes(sunEl)) { score[d.id] += 1.5; why[d.id].chart.push(`Your Sun is in ${SIGNS[signs.Sun]}, ${/^[aeiou]/.test(sunEl) ? 'an' : 'a'} ${sunEl} sign`); }
    if (moonEl && d.element.includes(moonEl)) { score[d.id] += 0.75; why[d.id].chart.push(`Your Moon is in ${SIGNS[signs.Moon]}`); }
  }
  if (q.camera === 'faceless') { score.style -= 2; score.glowup -= 2; score.beauty -= 1; }
  // A niche has to come from her life: directions none of her loves point to count for half.
  for (const d of data.directions) if (!hobbyScore[d.id]) score[d.id] *= 0.5;

  const ranked = [...data.directions].sort((a, b) => score[b.id] - score[a.id]);
  const levels = ['Your strongest fit', 'A strong fit', 'Worth considering'];

  // Her loves, best first: her top three in the order she chose, then the rest.
  const loves = [...q.top.map((id) => H.get(id)!).filter(Boolean), ...chosen.filter((h) => !isTop(h.id))];

  const audienceFor = (d: Direction) => {
    const base = life?.audience || 'women';
    return /\bwho\b/.test(base) ? base : `${base} ${d.promise}`;
  };
  const placeIn = (d: Direction) => (place ? (d.id === 'expat' ? '' : ` in ${place}`) : '');
  const phrase = (d: Direction) => (d.id === 'expat' && place ? `starting a new life in ${place}` : d.phrase);

  const suggestions: Suggestion[] = ranked.slice(0, 3).map((d, i) => {
    const w = why[d.id];
    const hs = [...w.hobbies].sort((a, b) => b[1] - a[1]).map(([h]) => h);
    const pair = hs.slice(0, 2);
    if (pair.length < 2) {
      const other = loves.find((h) => !pair.includes(h));
      if (other) pair.push(other);
    }
    const audience = audienceFor(d);
    const reasons: string[] = [];
    if (hs.length) reasons.push(`You love ${list(hs.slice(0, 3).map((h) => h.noun))}`);
    const taught = hs.filter((h) => canTeach(h.id));
    if (taught.length) reasons.push(`You could teach ${list(taught.slice(0, 2).map((h) => h.noun))}, which is what turns followers into buyers`);
    if (w.life > 0 && life) reasons.push(LIFE_REASON[life.id]);
    if (w.setting > 0 && setting) reasons.push(SETTING_REASON[setting.id] + (place ? `, in ${place}` : ''));
    if (w.goals.length) reasons.push(`It pays the way you want: ${list([...new Set(w.goals)])}`);
    if (w.energy.length) reasons.push(`It matches your energy: ${list([...new Set(w.energy)])}`);
    reasons.push(...w.chart.slice(0, 1));
    const teachH = taught[0] || loves.find((h) => canTeach(h.id));
    const product = teachH ? teachH.product : d.products[0];
    const lifePillar = pair.length >= 2 ? `${pair[0].noun} and ${pair[1].noun}` : d.pillars[0];
    return {
      d,
      score: score[d.id],
      level: levels[i],
      niche: `${cap(phrase(d))}${placeIn(d)} for ${audience}`,
      angle: pair.length >= 2 ? `${cap(pair[0].noun)} and ${pair[1].noun}${place ? ` in ${place}` : ''}, for ${audience}` : '',
      audience,
      reasons,
      pillars: [lifePillar, d.pillars[1], d.pillars[2], product],
      product,
    };
  });

  // --------------------------------------------------------- content
  const best = suggestions[0];
  const fmt = (kind: IdeaKind) => camera.formats[kind];
  const pillarOf = (kind: IdeaKind) => (best ? (kind === 'show' ? best.pillars[0] : kind === 'teach' ? best.pillars[1] : best.pillars[2]) : '');
  const idea = (kind: IdeaKind, text: string): Idea => ({ kind, text, format: fmt(kind), pillar: pillarOf(kind) });

  // The week is built from the loves behind her strongest fit, so every post fits the niche.
  const bestWhy = best ? [...why[best.d.id].hobbies].sort((x, y) => y[1] - x[1]).map(([h]) => h) : [];
  const weekLoves = [...bestWhy, ...loves.filter((h) => !bestWhy.includes(h))];
  const ideas = loves.slice(0, 3).map((h) => ({ hobby: h, teach: canTeach(h.id), items: h.ideas.map(([k, t]) => idea(k, t)) }));
  const [a, b] = weekLoves;
  const blend = a && b
    ? data.blendIdeas.map(([k, t]) => idea(k, t.replace('{a}', a.noun).replace('{b}', b.noun).replace('{place}', place ? ` in ${place}` : '')))
    : [];

  const pick = (h: Hobby | undefined, kind: IdeaKind, skip: string[] = []) => {
    if (!h) return undefined;
    const f = h.ideas.find(([k, t]) => k === kind && !skip.includes(t)) || h.ideas.find(([, t]) => !skip.includes(t));
    return f ? idea(f[0], f[1]) : undefined;
  };
  const used: string[] = [];
  const take = (i?: Idea) => { if (i) used.push(i.text); return i; };
  const teachH = weekLoves.find((h) => canTeach(h.id) && bestWhy.includes(h)) || a;
  const week: (Idea & { day: number })[] = [];
  const push = (i?: Idea) => { if (i) week.push({ ...i, day: week.length + 1 }); };
  push({ kind: 'face', text: 'Who I am, where I am starting from, and why this page exists', format: fmt('face'), pillar: best?.pillars[2] || '' });
  push(take(pick(a, 'show')));
  push(take(pick(teachH, 'teach', used)));
  push(blend[0] ? take(blend[0]) : take(pick(a, 'face', used)));
  push(take(pick(b || a, 'show', used)));
  if (best) push({ kind: 'face', text: `Say what you believe: “${best.d.opinion}”`, format: fmt('face'), pillar: best.pillars[2] });
  if (best) push({ kind: 'teach', text: `Tell them what you are making: ${best.product}. Ask what they would want inside`, format: 'Story with a question box', pillar: best.pillars[3] });

  return { suggestions, ideas, blend, week, rhythm: time.rhythm, cameraNote: camera.note };
}

/** Plain text of the whole assessment, for copying or for the AI. */
export function assessmentText(r: Assessment) {
  const s = r.suggestions;
  const out = [
    'MY SUGGESTED NICHES',
    ...s.map((x) => `${x.level}: ${x.d.name}\n${x.niche}${x.angle ? `\nMy angle: ${x.angle}` : ''}\nWhy: ${x.reasons.join('. ')}.`),
    '',
    'CONTENT FROM WHAT I LOVE',
    ...r.ideas.map((g) => `${g.hobby.label}:\n${g.items.map((i) => `- ${i.text} (${i.format})`).join('\n')}`),
    ...(r.blend.length ? ['Where my loves meet:\n' + r.blend.map((i) => `- ${i.text} (${i.format})`).join('\n')] : []),
    '',
    'MY FIRST SEVEN POSTS',
    ...r.week.map((w) => `${w.day}. ${w.text} (${w.format}, ${w.pillar})`),
    '',
    `MY PILLARS: ${s[0]?.pillars.join(', ')}`,
    `MY FIRST PRODUCT: ${s[0]?.product}`,
    `BRANDS TO PITCH: ${s[0]?.d.brands.join(', ')}`,
    `MY RHYTHM: ${r.rhythm}`,
  ];
  return out.join('\n');
}
