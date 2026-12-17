// Goddess Creator Program — spoiled by the universe.
// The receiving practice: notice every way life looks after her, keep the
// evidence, call in what she wants and mark it when it arrives.
// Written in Allaia's voice: no exclamation marks, none of the words in
// docs/STYLE-GUIDE.md.

export const spoiledIntro = {
  eyebrow: 'The receiving practice',
  title: 'Spoiled by the',
  accent: 'universe',
  lead: 'You were not made to earn every good thing the hard way. She expects to be looked after: by life, by people, by money. This is where you practise receiving, and keep the evidence that it is already happening.',
};

export const spoilKinds: { id: string; label: string; glyph: string }[] = [
  { id: 'money', label: 'Money', glyph: '◈' },
  { id: 'gift', label: 'A gift', glyph: '✦' },
  { id: 'upgrade', label: 'An upgrade', glyph: '↑' },
  { id: 'compliment', label: 'A compliment', glyph: '❀' },
  { id: 'opportunity', label: 'An opportunity', glyph: '→' },
  { id: 'sign', label: 'A sign', glyph: '☾' },
  { id: 'ease', label: 'Ease', glyph: '∿' },
  { id: 'love', label: 'Love', glyph: '♡' },
];

// One question a day, so the practice never goes stale.
export const spoilQuestions = [
  'How did the universe spoil you today?',
  'What came to you easily today?',
  'Who looked after you today?',
  'What did you receive today without asking?',
  'What made you feel chosen today?',
  'What was free, upgraded or gifted today?',
  'Where did life say yes to you today?',
];

export const spoilPrinciples: { h: string; p: string }[] = [
  { h: 'Expect it', p: 'She does not hope to be looked after. She assumes it. Expectation is not arrogance. It is the quiet belief that good things are normal for you.' },
  { h: 'Say yes the first time', p: 'When someone offers to pay, to help, to carry the bag, say thank you and let them. Every "oh no, I could not" tells life you would rather do it alone.' },
  { h: 'Notice the small things', p: 'The free coffee, the green lights, the seat by the window. The more you notice, the more you are shown. Small things count. Write them down.' },
  { h: 'Let it be easy', p: 'Struggle is not proof that you deserve it. Some of the best things in your life will arrive with no effort at all. Let them.' },
  { h: 'Say thank you, then ask for more', p: 'Gratitude keeps the door open. Asking walks through it. Thank the universe for today, then write down what you are calling in next.' },
];

export const spoilRitual = {
  id: 'spoiled',
  title: 'The receiving ritual',
  kind: 'abundance' as const,
  when: 'Sunday evening, or any night you feel you have to do it all yourself',
  minutes: 15,
  intro: 'A ritual for receiving. You read back the evidence, you say thank you, and you hand the universe your next list. You end it feeling looked after.',
  need: ['Your evidence jar in the app', 'Your wish list', 'Something sweet to drink', 'A candle'],
  steps: [
    'Light the candle. Put your phone on silent, except for this app.',
    'Open your evidence jar. Read every entry from this week out loud.',
    'For each one, say thank you. Out loud, even if it feels silly.',
    'Choose the one that surprised you most. Write how it felt to receive it.',
    'Open your wish list. Read it as if each thing is already on its way.',
    'Add one new thing you are calling in. Make it specific, and a little bigger than feels comfortable.',
    'Say it: I am spoiled by the universe. Good things find me easily.',
  ],
  prompts: [
    'Where did I refuse help this week, and what would have happened if I had said yes?',
    'What am I still trying to earn that I could simply receive?',
    'If I believed I was always looked after, what would I stop worrying about?',
  ],
  close: 'You are looked after. Act like it.',
};

export const spoilAffirmations = {
  id: 'spoiled',
  title: 'Spoiled by the universe',
  line: 'Good things find her. She lets them.',
  items: [
    'I am spoiled by the universe',
    'Good things find me easily',
    'I receive with open hands and no apology',
    'Life looks after me, every single day',
    'I am always in the right place at the right time',
    'Upgrades, gifts and money come to me',
    'I say yes the first time',
    'I do not have to earn what is already mine',
  ],
};

export const spoilCategory = {
  id: 'spoiled',
  label: 'Spoiled by the universe',
  placeholder: 'What did the universe send you? A gift, an upgrade, money, a sign. Let us celebrate it with you.',
};

// Content for her page: the receiving life, on camera.
export const spoilIdeas = [
  'Everything the universe sent me this week, in one reel',
  'I wrote it on my wish list. Here is the day it arrived',
  'Things I stopped refusing, and what came next',
  'My evidence jar: a month of being looked after',
  'How I got upgraded, honestly',
  'Unboxing the gift I did not ask for',
  'The day I said yes the first time',
  'Small things that made me feel chosen this week',
  'What I am calling in this month',
  'Living like a woman who is spoiled by the universe, for 7 days',
];

export const spoiledSales = {
  eyebrow: 'Woven through all six weeks',
  title: 'Be spoiled by the',
  accent: 'universe.',
  lead: 'Most women were taught to earn every good thing the hard way. Inside, you unlearn it. You practise receiving every day, you keep the evidence, and you watch life start to look after you.',
  items: [
    { h: 'The evidence jar', p: 'Every day the app asks how the universe spoiled you. Money, gifts, upgrades, compliments, signs. You write it down, and the jar fills up.' },
    { h: 'Your wish list', p: 'Write what you are calling in. When it arrives, tap it and watch it move into your evidence, with the number of days it took.' },
    { h: 'The receiving ritual', p: 'Fifteen minutes on a Sunday evening. Read back your week, say thank you, and hand the universe your next list.' },
    { h: 'Shared with women who get it', p: 'Post what you received in the community and celebrate each other. Nobody here will call you lucky. They will ask what is next.' },
  ],
};
