// The rituals and habits she can drag into her day on My routine.
// Look sets the colour: rest, nourish, move, glow, calm, protect, dream.
import type { Slot } from './goddess-rituals';
export type Look = 'rest' | 'nourish' | 'move' | 'glow' | 'calm' | 'protect' | 'dream';

export const habitLibrary: Record<Slot, [text: string, look: Look][]> = {
  morning: [
    ['No phone for the first 30 minutes', 'protect'], ['Water and daylight before my phone', 'nourish'], ['Make my bed', 'rest'],
    ['Affirmations in the mirror', 'dream'], ['Meditate for 10 minutes', 'calm'], ['5 minutes of breathwork', 'calm'],
    ['Stretch for 5 minutes', 'move'], ['Pilates or yoga', 'move'], ['Strength training', 'move'],
    ['Protein with breakfast', 'nourish'], ['Wellness shot', 'nourish'], ['Sit down with something warm', 'nourish'],
    ['Ice roller, then skincare', 'glow'], ['SPF every morning', 'glow'], ['Body oil after the shower', 'glow'],
    ['Write what I am grateful for', 'dream'], ['Script the day I want', 'dream'], ['Write my one thing for today', 'dream'],
  ],
  midday: [
    ['20-minute walk', 'move'], ['Walk without headphones', 'calm'], ['8,000 steps', 'move'],
    ['Greens with lunch', 'nourish'], ['Lunch away from my screen', 'nourish'], ['No caffeine after 2pm', 'rest'],
    ['10 minutes of silence', 'calm'], ['Sit in the sun', 'glow'], ['Music with words I want to be true', 'dream'],
    ['Speak well of myself', 'dream'], ['One hour for my dream', 'dream'], ['Say no to one thing', 'protect'],
    ['Message someone I love', 'protect'], ['Dance to one song', 'move'],
  ],
  evening: [
    ['Dinner without a screen', 'nourish'], ['Cook one beautiful meal', 'nourish'], ['Calming tea before bed', 'nourish'],
    ['Shower or bath to end the day', 'glow'], ['Skincare, slowly', 'glow'], ['Hair, nails and brows kept', 'glow'],
    ['Journal for 10 minutes', 'dream'], ['Look at my vision board', 'dream'], ['Three wins from today', 'dream'],
    ['Stretch for 10 minutes', 'move'], ['Lights low after 9pm', 'rest'], ['Read 10 pages', 'calm'],
    ['One hour offline', 'protect'], ['Reset one room', 'calm'], ['Prepare tomorrow', 'rest'],
    ['Phone out of the bedroom', 'protect'], ['In bed at my time', 'rest'],
  ],
};
