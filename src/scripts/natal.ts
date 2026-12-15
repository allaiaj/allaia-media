// Natal chart engine for the Goddess Creator Program.
// Tropical zodiac, true ecliptic of date, whole sign houses.
// Planet positions come from astronomy-engine (VSOP87 and NOVAS-grade
// models, accurate to well under a minute of arc for these dates), so the
// signs, degrees, Ascendant and Midheaven match a professional ephemeris.

import { Body, MakeTime, GeoVector, Ecliptic, SunPosition, EclipticGeoMoon, SiderealTime, e_tilt } from 'astronomy-engine';

export const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'] as const;
// Text presentation selector, so phones draw the symbol and not an emoji.
const T = '︎';
export const SIGN_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'].map((g) => g + T);
export const ELEMENTS = ['Fire', 'Earth', 'Air', 'Water'] as const;
export const MODES = ['Cardinal', 'Fixed', 'Mutable'] as const;
export const elementOf = (sign: number) => ELEMENTS[sign % 4];
export const modeOf = (sign: number) => MODES[sign % 3];

export type PlanetKey = 'sun' | 'moon' | 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'pluto';
export const PLANETS: { key: PlanetKey; name: string; glyph: string; body: Body }[] = [
  { key: 'sun', name: 'Sun', glyph: '☉' + T, body: Body.Sun },
  { key: 'moon', name: 'Moon', glyph: '☽' + T, body: Body.Moon },
  { key: 'mercury', name: 'Mercury', glyph: '☿' + T, body: Body.Mercury },
  { key: 'venus', name: 'Venus', glyph: '♀' + T, body: Body.Venus },
  { key: 'mars', name: 'Mars', glyph: '♂' + T, body: Body.Mars },
  { key: 'jupiter', name: 'Jupiter', glyph: '♃' + T, body: Body.Jupiter },
  { key: 'saturn', name: 'Saturn', glyph: '♄' + T, body: Body.Saturn },
  { key: 'uranus', name: 'Uranus', glyph: '♅' + T, body: Body.Uranus },
  { key: 'neptune', name: 'Neptune', glyph: '♆' + T, body: Body.Neptune },
  { key: 'pluto', name: 'Pluto', glyph: '♇' + T, body: Body.Pluto },
];

export type Placement = {
  key: PlanetKey | 'asc' | 'mc';
  name: string;
  glyph: string;
  lon: number; // 0-360, tropical
  sign: number; // 0-11
  deg: number; // whole degrees in sign
  min: number;
  retro: boolean;
  house?: number; // whole sign house, 1-12
  alt?: number; // the other possible Moon sign when the birth time is unknown
};

export type Aspect = { a: string; b: string; type: 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition'; orb: number };

export type Chart = {
  planets: Placement[];
  asc?: Placement;
  mc?: Placement;
  hasTime: boolean;
  aspects: Aspect[];
  elements: Record<(typeof ELEMENTS)[number], number>;
  modes: Record<(typeof MODES)[number], number>;
};

const norm = (x: number) => { const r = ((x % 360) + 360) % 360; return r >= 360 ? 0 : r; };
const rad = Math.PI / 180;

export function longitude(body: Body, date: Date): number {
  if (body === Body.Sun) return norm(SunPosition(date).elon);
  if (body === Body.Moon) return norm(EclipticGeoMoon(date).lon);
  return norm(Ecliptic(GeoVector(body, date, true)).elon);
}

/** Ascendant and Midheaven, as tropical longitudes, for a moment and place. */
export function angles(date: Date, lat: number, lng: number) {
  const t = MakeTime(date);
  const eps = e_tilt(t).tobl * rad;
  const ramc = norm(SiderealTime(date) * 15 + lng) * rad;
  const phi = lat * rad;
  const mc = norm(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) / rad);
  const asc = norm(Math.atan2(Math.cos(ramc), -(Math.sin(eps) * Math.tan(phi) + Math.cos(eps) * Math.sin(ramc))) / rad);
  return { asc, mc };
}

function place(key: Placement['key'], name: string, glyph: string, lon: number, retro = false): Placement {
  const sign = Math.floor(lon / 30);
  const inSign = lon - sign * 30;
  let deg = Math.floor(inSign);
  let min = Math.round((inSign - deg) * 60);
  if (min === 60) { deg += 1; min = 0; }
  if (deg === 30) deg = 29;
  return { key, name, glyph, lon, sign, deg, min, retro };
}

const ASPECTS: [Aspect['type'], number, number][] = [
  ['conjunction', 0, 8], ['sextile', 60, 4], ['square', 90, 7], ['trine', 120, 7], ['opposition', 180, 8],
];

/**
 * Build a natal chart. `utc` is the birth moment in UTC. Without a birth
 * time, pass hasTime=false and noon local time: the Ascendant, Midheaven and
 * houses are left out and the Moon notes its other possible sign.
 */
export function chartFor(utc: Date, opts: { lat?: number; lng?: number; hasTime: boolean; dayStart?: Date; dayEnd?: Date }): Chart {
  const day = 86400000;
  const planets = PLANETS.map((p) => {
    const lon = longitude(p.body, utc);
    let retro = false;
    if (p.key !== 'sun' && p.key !== 'moon') {
      const a = longitude(p.body, new Date(utc.getTime() - day / 2));
      const b = longitude(p.body, new Date(utc.getTime() + day / 2));
      retro = norm(b - a + 180) - 180 < 0;
    }
    const pl = place(p.key, p.name, p.glyph, lon, retro);
    if (p.key === 'moon' && !opts.hasTime && opts.dayStart && opts.dayEnd) {
      const s = Math.floor(longitude(Body.Moon, opts.dayStart) / 30);
      const e = Math.floor(longitude(Body.Moon, opts.dayEnd) / 30);
      if (s !== e) pl.alt = pl.sign === s ? e : s;
    }
    return pl;
  });

  let asc: Placement | undefined;
  let mc: Placement | undefined;
  if (opts.hasTime && opts.lat != null && opts.lng != null) {
    const a = angles(utc, opts.lat, opts.lng);
    asc = place('asc', 'Rising', 'AC', a.asc);
    mc = place('mc', 'Midheaven', 'MC', a.mc);
    asc.house = 1;
    mc.house = ((mc.sign - asc.sign + 12) % 12) + 1;
    for (const p of planets) p.house = ((p.sign - asc.sign + 12) % 12) + 1;
  }

  const aspects: Aspect[] = [];
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const d = Math.abs(norm(planets[i].lon - planets[j].lon + 180) - 180);
      for (const [type, angle, orb] of ASPECTS) {
        const o = Math.abs(d - angle);
        // Without a birth time the Moon can be up to 7° away: tighten its orbs.
        const max = !opts.hasTime && (planets[i].key === 'moon' || planets[j].key === 'moon') ? orb - 4 : orb;
        if (o <= max) aspects.push({ a: planets[i].key, b: planets[j].key, type, orb: Math.round(o * 10) / 10 });
      }
    }
  }

  const elements = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
  const modes = { Cardinal: 0, Fixed: 0, Mutable: 0 };
  // Personal points weigh most: Sun, Moon and Rising count double.
  const counted = [...planets.slice(0, 7), ...(asc ? [asc] : [])];
  for (const p of counted) {
    const w = p.key === 'sun' || p.key === 'moon' || p.key === 'asc' ? 2 : 1;
    elements[elementOf(p.sign)] += w;
    modes[modeOf(p.sign)] += w;
  }
  return { planets, asc, mc, hasTime: opts.hasTime, aspects, elements, modes };
}

/** Offset of a time zone from UTC at a given moment, in milliseconds. */
export function tzOffset(at: number, tz: string): number {
  const f = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const v: Record<string, number> = {};
  for (const p of f.formatToParts(new Date(at))) if (p.type !== 'literal') v[p.type] = Number(p.value);
  const wall = Date.UTC(v.year, v.month - 1, v.day, v.hour % 24, v.minute, v.second);
  return wall - Math.floor(at / 1000) * 1000;
}

/** A local wall-clock time in an IANA zone, as a UTC Date (handles daylight saving). */
export function localToUtc(y: number, mo: number, d: number, h: number, mi: number, tz: string): Date {
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  let t = guess - tzOffset(guess, tz);
  t = guess - tzOffset(t, tz);
  return new Date(t);
}

export type Birth = { date: string; time?: string; place: string; lat: number; lng: number; tz: string };

export function chartFromBirth(b: Birth): Chart {
  const [y, mo, d] = b.date.split('-').map(Number);
  if (b.time) {
    const [h, mi] = b.time.split(':').map(Number);
    return chartFor(localToUtc(y, mo, d, h, mi, b.tz), { lat: b.lat, lng: b.lng, hasTime: true });
  }
  return chartFor(localToUtc(y, mo, d, 12, 0, b.tz), {
    hasTime: false,
    dayStart: localToUtc(y, mo, d, 0, 0, b.tz),
    dayEnd: localToUtc(y, mo, d, 23, 59, b.tz),
  });
}

export const fmtDeg = (p: Placement) => `${p.deg}°${String(p.min).padStart(2, '0')}′`;

// ---------------------------------------------------------------- the wheel
const ASPECT_STYLE: Record<Aspect['type'], string> = {
  conjunction: '',
  sextile: 'stroke:#5E8C9A;stroke-dasharray:3 3',
  square: 'stroke:#B85542',
  trine: 'stroke:#5E8C9A',
  opposition: 'stroke:#B85542;stroke-dasharray:6 3',
};
const ELEMENT_FILL = ['rgba(217,169,99,0.16)', 'rgba(140,150,110,0.14)', 'rgba(150,175,190,0.14)', 'rgba(120,140,175,0.14)'];

/** SVG natal wheel. The Ascendant sits on the left, as on a printed chart. */
export function wheelSVG(c: Chart): string {
  const R = 200, rSign = 166, rHouse = 140, rPlanet = 118, rAspect = 92;
  const rot = c.asc ? c.asc.lon : 0; // with no time, 0° Aries on the left
  const pt = (lon: number, r: number) => {
    const a = (180 + (lon - rot)) * rad; // counter-clockwise from the left
    return [R + r * Math.cos(a), R - r * Math.sin(a)].map((n) => Math.round(n * 10) / 10);
  };
  const arc = (l1: number, l2: number, r1: number, r2: number) => {
    const [a, b] = pt(l1, r2), [cc, d] = pt(l2, r2), [e, f] = pt(l2, r1), [g, h] = pt(l1, r1);
    return `M${a} ${b}A${r2} ${r2} 0 0 0 ${cc} ${d}L${e} ${f}A${r1} ${r1} 0 0 1 ${g} ${h}Z`;
  };
  let s = `<svg viewBox="0 0 ${R * 2} ${R * 2}" class="gp-wheel" role="img" aria-label="Natal chart wheel">`;
  s += `<circle cx="${R}" cy="${R}" r="${R - 2}" fill="#FFFDF8" stroke="rgba(26,26,26,0.12)"/>`;
  for (let i = 0; i < 12; i++) {
    s += `<path d="${arc(i * 30, i * 30 + 30, rSign, R - 2)}" fill="${ELEMENT_FILL[i % 4]}" stroke="rgba(26,26,26,0.12)"/>`;
    const [x, y] = pt(i * 30 + 15, (rSign + R) / 2);
    s += `<text x="${x}" y="${y}" class="gp-wheel-sign" text-anchor="middle" dominant-baseline="central">${SIGN_GLYPHS[i]}</text>`;
  }
  s += `<circle cx="${R}" cy="${R}" r="${rSign}" fill="none" stroke="rgba(26,26,26,0.18)"/>`;
  s += `<circle cx="${R}" cy="${R}" r="${rAspect}" fill="#FFFDF8" stroke="rgba(26,26,26,0.12)"/>`;
  if (c.asc) {
    // Whole sign houses: each house is one sign, starting with the rising sign.
    for (let h = 0; h < 12; h++) {
      const start = (c.asc.sign + h) * 30;
      const [x1, y1] = pt(start, rAspect), [x2, y2] = pt(start, rSign);
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(26,26,26,0.1)"/>`;
      const [hx, hy] = pt(start + 15, rHouse + 12);
      s += `<text x="${hx}" y="${hy}" class="gp-wheel-house" text-anchor="middle" dominant-baseline="central">${h + 1}</text>`;
    }
    for (const p of [c.asc, c.mc!]) {
      const [x1, y1] = pt(p.lon, rAspect), [x2, y2] = pt(p.lon, R - 2);
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1A1A1A" stroke-width="1.4"/>`;
      const [lx, ly] = pt(p.lon + (p.key === 'asc' ? 4 : -4), rSign - 10);
      s += `<text x="${lx}" y="${ly}" class="gp-wheel-angle" text-anchor="middle" dominant-baseline="central">${p.glyph}</text>`;
    }
  }
  for (const a of c.aspects) {
    if (a.type === 'conjunction') continue;
    const pa = c.planets.find((p) => p.key === a.a)!, pb = c.planets.find((p) => p.key === a.b)!;
    const [x1, y1] = pt(pa.lon, rAspect), [x2, y2] = pt(pb.lon, rAspect);
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="${ASPECT_STYLE[a.type]};stroke-width:1;opacity:0.55"/>`;
  }
  // Spread planets that sit close together so their glyphs never overlap:
  // group neighbours into clusters, lay each cluster out evenly around its
  // centre, and merge clusters until no two glyphs are closer than MIN.
  const MIN = 10;
  const byLon = [...c.planets].sort((a, b) => a.lon - b.lon);
  // Start the circle at the widest empty gap, so no cluster straddles it.
  let cut = 0, widest = -1;
  byLon.forEach((p, k) => { const g = norm(byLon[(k + 1) % byLon.length].lon - p.lon); if (g > widest) { widest = g; cut = (k + 1) % byLon.length; } });
  const ring = [...byLon.slice(cut), ...byLon.slice(0, cut)];
  const base = ring[0].lon;
  const unrolled = ring.map((p) => ({ p, lon: base + norm(p.lon - base) }));
  let clusters = unrolled.map((u) => ({ items: [u], centre: u.lon }));
  const layout = (cl: { items: typeof unrolled; centre: number }) => cl.items.map((_, k) => cl.centre + (k - (cl.items.length - 1) / 2) * MIN);
  for (let guard = 0; guard < 20; guard++) {
    let merged = false;
    const next: typeof clusters = [];
    for (const cl of clusters) {
      const prev = next[next.length - 1];
      if (prev && layout(cl)[0] - layout(prev)[prev.items.length - 1] < MIN) {
        const items = [...prev.items, ...cl.items];
        next[next.length - 1] = { items, centre: items.reduce((a, u) => a + u.lon, 0) / items.length };
        merged = true;
      } else next.push(cl);
    }
    clusters = next;
    if (!merged) break;
  }
  const shown = clusters.flatMap((cl) => { const at = layout(cl); return cl.items.map((u, k) => ({ p: u.p, at: norm(at[k]) })); });
  for (const { p, at } of shown) {
    const [tx, ty] = pt(p.lon, rAspect), [mx, my] = pt(p.lon, rAspect + 7);
    s += `<line x1="${tx}" y1="${ty}" x2="${mx}" y2="${my}" stroke="#B85542" stroke-width="1.2"/>`;
    const [x, y] = pt(at, rPlanet);
    s += `<text x="${x}" y="${y}" class="gp-wheel-planet" text-anchor="middle" dominant-baseline="central">${p.glyph}<title>${p.name} ${fmtDeg(p)} ${SIGNS[p.sign]}${p.retro ? ' retrograde' : ''}</title></text>`;
  }
  return s + '</svg>';
}
