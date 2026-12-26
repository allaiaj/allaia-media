// Her goals for 2027, on the home screen. The questions help her start; the goals are hers.
export type Goal = { id: string; text: string; area: string; by: string; step?: string; steps?: { t: string; done?: boolean }[]; done?: string };
export const goalAreas = [
  { id: 'self', title: 'My inner world', ask: 'How do I want to feel when I am alone with myself?', look: ['#E9E1F5', '#F6E3EE', '#8465B8'] },
  { id: 'body', title: 'My body and health', ask: 'What would make me feel strong and at home in my body?', look: ['#E1EDDD', '#F3F1D8', '#5F8A53'] },
  { id: 'love', title: 'Love and people', ask: 'Who do I want close, and how do we live together?', look: ['#FCDCD9', '#FBE6DC', '#C25A48'] },
  { id: 'home', title: 'Home and travel', ask: 'Where do I wake up? Where do I finally go?', look: ['#DDEBF3', '#EDE8F5', '#4682A0'] },
  { id: 'work', title: 'Work and money', ask: 'What do I want to build, and what does it give me?', look: ['#FDF0CF', '#FBDDC5', '#B5851F'] },
  { id: 'joy', title: 'Just because I love it', ask: 'What would I do even if nobody ever saw it?', look: ['#FAD9E2', '#FDEBD0', '#B9557F'] },
];
export const goalMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
