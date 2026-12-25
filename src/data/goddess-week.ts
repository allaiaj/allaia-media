// The weekly calendar on My routine. Days count from Monday (0) to Sunday (6).
export type WeekKind = 'me' | 'move' | 'ritual' | 'love' | 'work' | 'home';
export type WeekItem = { id: string; title: string; kind: WeekKind; time: string; mins: number; days: number[]; date?: string; skip?: string[]; note?: string };
type Seed = [title: string, kind: WeekKind, time: string, mins: number, days: number[]];

export const weekKinds: Record<WeekKind, string> = { me: 'Me time', move: 'Movement', ritual: 'Ritual', love: 'People I love', work: 'Work', home: 'Home and life' };
export const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Ideas to tap when she adds something. */
export const weekIdeas: Seed[] = [
  ['Morning ritual', 'ritual', '07:00', 45, [0, 1, 2, 3, 4]],
  ['Pilates or yoga', 'move', '08:00', 60, [1, 3]],
  ['Strength training', 'move', '08:00', 60, [0, 2, 4]],
  ['Meditation', 'ritual', '07:00', 15, [0, 1, 2, 3, 4, 5, 6]],
  ['Long walk, no phone', 'move', '17:00', 60, [2]],
  ['Journaling', 'me', '21:00', 30, [0, 2, 4]],
  ['Date with myself', 'me', '18:00', 120, [3]],
  ['Date with my girlfriends', 'love', '19:00', 150, [4]],
  ['Date night', 'love', '19:30', 150, [5]],
  ['Family time', 'love', '12:00', 180, [6]],
  ['Focus time', 'work', '10:00', 120, [0, 1, 2, 3, 4]],
  ['Something I love', 'me', '16:00', 60, [5]],
  ['Self-love bath', 'ritual', '20:00', 60, [6]],
  ['Cook something beautiful', 'home', '18:30', 60, [6]],
  ['Food shop and prep', 'home', '11:00', 90, [5]],
  ['Evening offline', 'me', '20:00', 120, [2]],
  ['Sunday reset', 'ritual', '17:00', 90, [6]],
];

const WD = [0, 1, 2, 3, 4];
export const weekTemplates: { id: string; title: string; line: string; items: Seed[] }[] = [
  { id: 'soft', title: 'A soft week', line: 'Slow mornings and a lot of space.', items: [
    ['Morning ritual', 'ritual', '08:00', 60, [0, 1, 2, 3, 4, 5, 6]], ['Pilates or yoga', 'move', '09:30', 60, [0, 2, 4]], ['Focus time', 'work', '11:00', 180, WD],
    ['Long walk, no phone', 'move', '17:00', 60, [1, 3]], ['Date with myself', 'me', '18:00', 120, [3]], ['Date with my girlfriends', 'love', '19:00', 150, [4]], ['Evening offline', 'me', '20:00', 120, [2]], ['Sunday reset', 'ritual', '17:00', 90, [6]],
  ] },
  { id: 'job', title: 'With a 9 to 5', line: 'She comes first, before and after work.', items: [
    ['Morning ritual', 'ritual', '06:45', 45, WD], ['Work', 'work', '09:00', 480, WD], ['Pilates or yoga', 'move', '18:00', 60, [0, 2]], ['One hour for my dream', 'me', '19:30', 60, [1, 3]],
    ['Date with my girlfriends', 'love', '19:00', 150, [4]], ['Date with myself', 'me', '10:00', 150, [5]], ['Food shop and prep', 'home', '15:00', 90, [6]], ['Sunday reset', 'ritual', '18:00', 90, [6]],
  ] },
  { id: 'mother', title: 'With children', line: 'Small moments that are only yours.', items: [
    ['Fifteen quiet minutes', 'ritual', '06:15', 15, [0, 1, 2, 3, 4, 5, 6]], ['Morning with the children', 'home', '07:00', 90, WD], ['Focus time', 'work', '09:30', 150, WD], ['Walk or a workout', 'move', '12:30', 45, [0, 2, 4]],
    ['Afternoon with the children', 'love', '15:30', 180, WD], ['One hour that is only mine', 'me', '20:30', 60, [1, 3]], ['Family time', 'love', '11:00', 180, [6]], ['Self-love bath', 'ritual', '20:30', 45, [6]],
  ] },
];
