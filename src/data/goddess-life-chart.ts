// The life design chart (module 6): her twelve areas of life, read from her
// natal chart. Whole sign houses: the sign on an area says how to design it,
// the planets in it say why it matters. Part 2, so nothing about her brand.
export const lifeAreas: { short: string; title: string; q: string }[] = [
  { short: 'Self', title: 'You and your body', q: 'How do you want to feel in your body and in front of the mirror?' },
  { short: 'Money', title: 'Money and self-worth', q: 'What does enough look like, and what do you want your money to give you?' },
  { short: 'Voice', title: 'Your mind and your words', q: 'What do you want to learn, say, write and listen to?' },
  { short: 'Home', title: 'Home and family', q: 'What does home look like, and where in the world is it?' },
  { short: 'Joy', title: 'Joy, romance and play', q: 'What do you do only because you love it?' },
  { short: 'Habits', title: 'Routines and health', q: 'What does your morning, your movement and your food look like?' },
  { short: 'Love', title: 'Love and partnership', q: 'What kind of love do you want, and how does it feel on an ordinary day?' },
  { short: 'Depth', title: 'Trust and letting go', q: 'What are you ready to release, and who do you trust with the real you?' },
  { short: 'Travel', title: 'Travel, faith and big ideas', q: 'Where do you want to go, and what do you believe in?' },
  { short: 'Purpose', title: 'Work and purpose', q: 'What do you want to be known and respected for?' },
  { short: 'Friends', title: 'Friends and community', q: 'Who is around you, and how do you feel after you see them?' },
  { short: 'Rest', title: 'Rest and spirit', q: 'How do you come back to yourself when nobody needs you?' },
];

/** How to design an area, by the sign on it. Aries first. */
export const lifeSigns: string[] = [
  'Design it with movement. You need a challenge here, and the freedom to start before you feel ready.',
  'Design it slowly and beautifully. You need comfort, quality and time here. Never let anyone rush you.',
  'Design it with variety. You need conversation, options and something new to learn here.',
  'Design it to feel safe. You need softness, care and people you trust here.',
  'Design it with warmth and a little drama. You need to enjoy this area and feel proud of it.',
  'Design it with simple order. You need a clear routine here, and permission for it not to be perfect.',
  'Design it with beauty and balance. You need peace here, and someone to share it with.',
  'Design it with honesty and privacy. You need depth here. Half of something will never be enough.',
  'Design it with space. You need freedom, adventure and room to change your mind here.',
  'Design it to last. You need a plan, a standard and patience here. Small steps will get you very far.',
  'Design it your own way. The usual version will not fit you here, and it does not have to.',
  'Design it with softness and intuition. You need quiet, water and room to dream here.',
];

/** Why an area matters, by the planets that sit in it. */
export const lifePlanets: Record<string, string> = {
  Sun: 'Your Sun is here. You come alive in this area, so give it your best hours.',
  Moon: 'Your Moon is here. This is what makes you feel safe, so look after it first.',
  Mercury: 'Your Mercury is here. Your mind never stops thinking about this. Write it down.',
  Venus: 'Your Venus is here. Pleasure, beauty and love find you through this area.',
  Mars: 'Your Mars is here. You have a lot of energy for this. Use it, or it turns into frustration.',
  Jupiter: 'Your Jupiter is here. This is where life opens doors for you. Say yes more often.',
  Saturn: 'Your Saturn is here. This one takes longer, and it becomes one of your greatest strengths.',
};
