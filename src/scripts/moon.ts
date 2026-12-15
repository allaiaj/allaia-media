// Moon phases for the rituals tab.
// New and full moon times from Meeus, Astronomical Algorithms, ch. 49 (the
// main periodic terms: accurate to a few minutes, which is all a ritual
// calendar needs). The zodiac sign comes from the sun's apparent longitude:
// a new moon sits in the sun's sign, a full moon in the opposite one.

const RAD = Math.PI / 180;
const SYNODIC = 29.530588861;
const JD_UNIX = 2440587.5;

const toDate = (jd: number) => new Date((jd - JD_UNIX) * 86_400_000);
const toJD = (d: Date) => d.getTime() / 86_400_000 + JD_UNIX;
const norm = (deg: number) => ((deg % 360) + 360) % 360;

/** Julian Ephemeris Day of a new moon (k integer) or full moon (k + 0.5). */
function phaseJDE(k: number): number {
  const T = k / 1236.85;
  const T2 = T * T, T3 = T2 * T, T4 = T3 * T;
  let jde = 2451550.09766 + SYNODIC * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const M = norm(2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3) * RAD;
  const Mp = norm(201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4) * RAD;
  const F = norm(160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4) * RAD;
  const O = norm(124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3) * RAD;
  const full = k % 1 !== 0;
  const c = full
    ? [-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209]
    : [-0.4072, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208];
  jde +=
    c[0] * Math.sin(Mp) +
    c[1] * E * Math.sin(M) +
    c[2] * Math.sin(2 * Mp) +
    c[3] * Math.sin(2 * F) +
    c[4] * E * Math.sin(Mp - M) +
    c[5] * E * Math.sin(Mp + M) +
    c[6] * E * E * Math.sin(2 * M) -
    0.00111 * Math.sin(Mp - 2 * F) -
    0.00057 * Math.sin(Mp + 2 * F) +
    0.00056 * E * Math.sin(2 * Mp + M) -
    0.00042 * Math.sin(3 * Mp) +
    0.00042 * E * Math.sin(M + 2 * F) +
    0.00038 * E * Math.sin(M - 2 * F) -
    0.00024 * E * Math.sin(2 * Mp - M) -
    0.00017 * Math.sin(O);
  // TT to UT: about 70 seconds in this decade.
  return jde - 70 / 86_400;
}

/** The sun's apparent ecliptic longitude in degrees. */
function sunLongitude(jd: number): number {
  const T = (jd - 2451545) / 36525;
  const L0 = 280.46646 + 36000.76983 * T;
  const M = (357.52911 + 35999.05029 * T) * RAD;
  const C = (1.914602 - 0.004817 * T) * Math.sin(M) + 0.019993 * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  const omega = (125.04 - 1934.136 * T) * RAD;
  return norm(L0 + C - 0.00569 - 0.00478 * Math.sin(omega));
}

export const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

// Traditional names, by the month the full moon falls in.
export const MOON_NAMES = [
  'Wolf Moon', 'Snow Moon', 'Worm Moon', 'Pink Moon', 'Flower Moon', 'Strawberry Moon',
  'Buck Moon', 'Sturgeon Moon', 'Harvest Moon', "Hunter's Moon", 'Beaver Moon', 'Cold Moon',
];

export type MoonEvent = { type: 'new' | 'full'; date: Date; sign: string; name?: string };

function event(k: number): MoonEvent {
  const jd = phaseJDE(k);
  const full = k % 1 !== 0;
  const lon = norm(sunLongitude(jd) + (full ? 180 : 0));
  const date = toDate(jd);
  return {
    type: full ? 'full' : 'new',
    date,
    sign: SIGNS[Math.floor(lon / 30)],
    name: full ? MOON_NAMES[date.getMonth()] : undefined,
  };
}

/** New and full moons from `from` onwards, in order. */
export function upcomingMoons(from: Date, count: number): MoonEvent[] {
  let k = Math.floor((toJD(from) - 2451550.09766) / SYNODIC) - 1;
  const out: MoonEvent[] = [];
  while (out.length < count) {
    for (const kk of [k, k + 0.5]) {
      const e = event(kk);
      if (e.date >= from && out.length < count) out.push(e);
    }
    k++;
  }
  return out;
}

export type MoonNow = {
  phase: string;
  /** 0 = new, 0.5 = full, 1 = the next new. */
  fraction: number;
  illumination: number;
  sign: string;
  nextFull: MoonEvent;
  nextNew: MoonEvent;
};

/** Where the moon is now, as a ritual calendar talks about it. */
export function moonNow(now = new Date()): MoonNow {
  let k = Math.floor((toJD(now) - 2451550.09766) / SYNODIC) + 1;
  while (event(k).date > now) k--;
  const lastNew = event(k), nextNewE = event(k + 1), full = event(k + 0.5);
  const span = nextNewE.date.getTime() - lastNew.date.getTime();
  const fraction = (now.getTime() - lastNew.date.getTime()) / span;
  const illumination = (1 - Math.cos(2 * Math.PI * fraction)) / 2;
  const hoursTo = (d: Date) => Math.abs(d.getTime() - now.getTime()) / 3_600_000;
  // Within a day of the exact moment, the moon is full or new.
  let phase: string;
  if (hoursTo(lastNew.date) < 24 || hoursTo(nextNewE.date) < 24) phase = 'New moon';
  else if (hoursTo(full.date) < 24) phase = 'Full moon';
  else if (fraction < 0.22) phase = 'Waxing crescent';
  else if (fraction < 0.28) phase = 'First quarter';
  else if (now < full.date) phase = 'Waxing gibbous';
  else if (fraction < 0.72) phase = 'Waning gibbous';
  else if (fraction < 0.78) phase = 'Last quarter';
  else phase = 'Waning crescent';

  // The moon moves through a sign in about 2.5 days: a rough position is
  // the sun's longitude plus the elongation implied by the phase.
  const lon = norm(sunLongitude(toJD(now)) + fraction * 360);
  const upcoming = upcomingMoons(now, 2);
  return {
    phase,
    fraction,
    illumination,
    sign: SIGNS[Math.floor(lon / 30)],
    nextFull: full.date > now ? full : upcoming.find((e) => e.type === 'full')!,
    nextNew: upcoming.find((e) => e.type === 'new')!,
  };
}

/** An SVG path for the lit part of a moon of radius r centred at (r, r). */
export function moonPath(fraction: number, r = 50): string {
  const f = ((fraction % 1) + 1) % 1;
  // x-radius of the terminator ellipse: r at new/full, 0 at the quarters.
  const rx = Math.abs(Math.cos(2 * Math.PI * f)) * r;
  const waxing = f <= 0.5;
  const lit = waxing ? 1 : 0; // waxing lights the right side
  const top = `${r} 0`, bottom = `${r} ${2 * r}`;
  // Outer limb on the lit side, then back along the terminator.
  // Gibbous: the terminator bulges into the dark side. Crescent: into the lit side.
  const termSweep = f > 0.25 && f < 0.75 ? lit : 1 - lit;
  return `M ${top} A ${r} ${r} 0 0 ${lit} ${bottom} A ${rx} ${r} 0 0 ${termSweep} ${top} Z`;
}
