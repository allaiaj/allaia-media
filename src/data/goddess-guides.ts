// The guides: read in the app, or downloaded as a PDF.
// After changing any wording, run `node scripts/build-guides.mjs` so the PDFs match.
export type Guide = {
  id: string; title: string; line: string; look: [string, string, string]; intro: string[];
  items: { t: string; b: string; habit?: { text: string; slot: 'morning' | 'midday' | 'evening' } }[];
  short: { title: string; steps: string[] };
  affirmation: string; prompts: string[]; note?: string;
};
const care = 'General wellbeing, not medical advice. Check with your doctor before you start supplements or change how you eat or move, especially if you are pregnant, take medication or have a health condition.';

export const guides: Guide[] = [
  {
    id: 'morning', title: 'Morning routine essentials', line: 'Ten small things that decide who you are for the rest of the day.', look: ['#FDF0CF', '#FCDCC4', '#F6CFC6'],
    intro: ['The way you start is the way you continue. If the first thing you see is your phone, the first voice you hear is someone else\'s.', 'This is not a list to finish. Take three, keep them for two weeks, and then add another. A short morning you keep is worth more than a perfect one you post.'],
    items: [
      { t: 'Your own voice first', b: 'No phone for the first 30 minutes. Leave it charging in another room and use a real alarm clock. The world can wait for you.', habit: { text: 'No phone for the first 30 minutes', slot: 'morning' } },
      { t: 'Wake up and stretch', b: 'Five slow minutes before you do anything. Neck, shoulders, hips. Thank your body for carrying you here.', habit: { text: 'Stretch for 5 minutes', slot: 'morning' } },
      { t: 'Hydrate', b: 'A big glass of water before coffee. Drink it by a window, or outside if you can.', habit: { text: 'Water and daylight before my phone', slot: 'morning' } },
      { t: 'A wellness shot', b: 'Ginger and lemon is the classic. Make a small bottle on Sunday and it is ready for the next three mornings.', habit: { text: 'Wellness shot', slot: 'morning' } },
      { t: 'Something warm', b: 'Chamomile tea, matcha, coffee, whatever you truly love. The ritual is sitting down with it, not the drink.', habit: { text: 'Sit down with something warm', slot: 'morning' } },
      { t: 'Ice roller, then skincare', b: 'Two minutes with the ice roller, then cleanse, moisturise and SPF. Touch your face the way you would touch someone you love.', habit: { text: 'Ice roller and skincare', slot: 'morning' } },
      { t: 'Say it in the mirror', b: 'Three affirmations, out loud, looking at yourself. Words are powerful. Make yours the first ones you hear.', habit: { text: 'Affirmations in the mirror', slot: 'morning' } },
      { t: 'A real breakfast', b: 'Two eggs is my easy one. Choose something with protein that keeps you steady, and take the supplements that are right for you with it.', habit: { text: 'Protein with breakfast', slot: 'morning' } },
      { t: 'Move', b: 'Pilates, weights, yoga, dancing in the kitchen. Pick the one you would do even if nobody ever saw it.', habit: { text: 'Move my body', slot: 'morning' } },
      { t: 'Prepare for the day', b: 'Write down the one thing that matters most today. Then get dressed as the woman who does it.', habit: { text: 'Write my one thing for today', slot: 'morning' } },
    ],
    short: { title: 'When you only have 10 minutes', steps: ['Water by the window', 'Stretch while you breathe slowly', 'Skincare and SPF', 'One affirmation in the mirror', 'Your one thing for today'] },
    affirmation: 'I begin my day with myself.',
    prompts: ['The three I am starting with', 'What I will do the night before to make it easy', 'How I want to feel by 9 in the morning'],
    note: care,
  },
  {
    id: 'evening', title: 'Evening routine essentials', line: 'How she closes the day, so tomorrow starts soft.', look: ['#E9E1F5', '#F3D9E6', '#FBE3D3'],
    intro: ['Your morning starts the night before. An evening without a routine usually ends with your phone in your hand and other people\'s lives in your head.', 'Choose a time when the day is over, even if the list is not. Then let the evening get quieter from there.'],
    items: [
      { t: 'Close the day', b: 'Write down what is still open and when you will do it. Once it is on paper, your mind can put it down.', habit: { text: 'Write down tomorrow and close the day', slot: 'evening' } },
      { t: 'Make your space soft', b: 'Ten minutes to reset one room. Turn off the big light. Lamp, candle, clean sheets, a scent you love.', habit: { text: 'Reset one room', slot: 'evening' } },
      { t: 'Eat with your full attention', b: 'Dinner at a table, no screen. Even when it is only you. Especially when it is only you.', habit: { text: 'Dinner without a screen', slot: 'evening' } },
      { t: 'Wash the day off', b: 'A warm shower or a bath. Imagine everything that was never yours going down the drain: opinions, moods, expectations.', habit: { text: 'Shower or bath to end the day', slot: 'evening' } },
      { t: 'Skincare, slowly', b: 'Same steps as the morning, without SPF and without hurry. Body oil or lotion too. This is the part people skip, and it is the part you will miss most.', habit: { text: 'Skincare, morning and night', slot: 'evening' } },
      { t: 'Choose your last input', b: 'What you hear last stays with you. Calm music, affirmations or a book. No news, no arguments, no sad songs on repeat.', habit: { text: 'Choose a calm last input', slot: 'evening' } },
      { t: 'Journal', b: 'Three lines are enough. What was beautiful today, what I let go of, what I am calling in.', habit: { text: 'Journal for 10 minutes', slot: 'evening' } },
      { t: 'Prepare tomorrow', b: 'Clothes out, bag ready, water by the bed. A small gift from you to her.', habit: { text: 'Prepare tomorrow', slot: 'evening' } },
      { t: 'Phone out of the bedroom', b: 'Plug it in somewhere else. If you wake up at night, you meet yourself and not a screen.', habit: { text: 'Phone out of the bedroom', slot: 'evening' } },
      { t: 'The same bedtime', b: 'Pick a time you can keep most nights, weekends too. Beauty, patience and clear decisions all start with sleep.', habit: { text: 'In bed at my time', slot: 'evening' } },
    ],
    short: { title: 'When you only have 10 minutes', steps: ['Write down tomorrow', 'Wash your face', 'One beautiful thing from today', 'Phone in another room', 'One affirmation in the dark'] },
    affirmation: 'I did enough today. I am allowed to rest.',
    prompts: ['The time my day is over', 'The three I am starting with', 'What I am leaving outside the bedroom'],
    note: care,
  },
  {
    id: 'sunday', title: 'Sunday reset essentials', line: 'One slow afternoon that holds the whole week.', look: ['#E1EDDD', '#F6EFD0', '#FCE0CE'],
    intro: ['It is one thing to know who you are. Staying on the path is the harder part, and a weekly reset is what brings you back to it.', 'Put two hours in your calendar and protect them like a meeting with someone important. You are.'],
    items: [
      { t: 'Look back, kindly', b: 'What gave you energy this week? What took it? No judging, only noticing.', habit: { text: 'Look back at my week', slot: 'evening' } },
      { t: 'Put yourself in the calendar first', b: 'Movement, rest and your date with yourself go in before work and before everyone else.' },
      { t: 'Reset your home', b: 'Fresh sheets, clear surfaces, laundry done. Play music with words you want to be true.' },
      { t: 'Feed your week', b: 'Prepare two or three simple things: a protein, something green, your wellness shots.' },
      { t: 'Clean your other diet', b: 'Unfollow or mute three accounts that make you feel smaller. Delete the app you open without thinking.' },
      { t: 'The long beauty ritual', b: 'Hair mask, body scrub, nails, a bath. Take all the time you never have on a Tuesday.' },
      { t: 'Read your own words', b: 'Go back to your purpose and your "I am a woman who". Does next week look like her?' },
      { t: 'Choose three', b: 'Three things that matter next week. If everything matters, you get pulled in every direction.' },
    ],
    short: { title: 'When you only have 30 minutes', steps: ['Change your sheets', 'Put yourself in the calendar', 'Choose your three', 'Mute one account', 'A long shower and early bed'] },
    affirmation: 'My week is built around the woman I am.',
    prompts: ['What gave me energy this week', 'What I am not carrying into next week', 'My three for next week'],
  },
  {
    id: 'quiet', title: 'Digital detox essentials', line: 'Turn the noise down until you can hear yourself.', look: ['#DDEBF3', '#E9E6F4', '#FBEFE0'],
    intro: ['So much of what we want was handed to us: by family, by exes, by the people we follow. You cannot hear your own voice while everyone else is talking.', 'You do not have to disappear. You only have to be quiet long enough to notice which thoughts are yours.'],
    items: [
      { t: 'Start with one hour', b: 'Same hour every day, phone in another room. It will feel strange first and peaceful later.', habit: { text: 'One hour offline', slot: 'evening' } },
      { t: 'Turn off everything that is not a person', b: 'Notifications from people you love can stay. The rest can wait until you decide to look.' },
      { t: 'Create before you consume', b: 'Write, move, cook or make something before you open an app. Your ideas first, theirs later.', habit: { text: 'Create before I consume', slot: 'morning' } },
      { t: 'Sit in silence', b: 'Ten minutes, no music, no guide. Watch your thoughts pass without following them. That is meditation.', habit: { text: '10 minutes of silence', slot: 'morning' } },
      { t: 'Walk without headphones', b: 'Let your mind wander. Most answers come when you stop asking for them.', habit: { text: 'Walk without headphones', slot: 'midday' } },
      { t: 'Ask the honest question', b: 'If nobody could ever see it, would I still want it? Ask it about your goals, your clothes, your plans.' },
      { t: 'Expect the doubt', b: 'You will think: is this really my voice? That is normal. Your own voice is usually the calm one that keeps coming back.' },
      { t: 'Take one full day', b: 'Once a month, 24 hours offline. Tell the people who need to know, then go and live.' },
    ],
    short: { title: 'Your first quiet evening', steps: ['Phone in a drawer at 8', 'A slow dinner', 'Ten minutes of silence', 'Write what comes up', 'Sleep without a screen'] },
    affirmation: 'My inner voice is clear, and I trust her.',
    prompts: ['What I reach for my phone to avoid', 'What I heard when it was quiet', 'Something I thought I wanted that was never mine'],
  },
  {
    id: 'diet', title: 'Your full diet essentials', line: 'Not only what you eat. Everything you let in.', look: ['#FCE2CB', '#F9D5DA', '#F1E3F3'],
    intro: ['Your diet is what you eat, what you watch, what you listen to and who you sit with. All of it becomes you.', 'Words are powerful, also the ones in the background. So this is a clean diet for your whole life, not a set of food rules.'],
    items: [
      { t: 'Your music', b: 'Read the lyrics of the song you play most. Would you say those words about yourself? If not, change the song.', habit: { text: 'Music with words I want to be true', slot: 'midday' } },
      { t: 'Your feed', b: 'Follow people who leave you calm, curious or inspired. Mute the ones who leave you comparing.' },
      { t: 'Your shows and news', b: 'Stay informed, then stop. Choose a time for it and keep it away from your mornings and nights.' },
      { t: 'Your friends', b: 'Notice how you feel an hour after you leave them. Bigger or smaller? Give more time to the first group.' },
      { t: 'Your own mouth', b: 'Stop the jokes where you are the punchline. Catch it, and say it again in a kinder way.', habit: { text: 'Speak well of myself', slot: 'midday' } },
      { t: 'Your food', b: 'Mostly fresh, enough protein, enough water, and the cake when you truly want it. Without guilt, and never as a punishment.', habit: { text: 'Two litres of water', slot: 'midday' } },
      { t: 'Your room', b: 'What do you see when you wake up? Let it be something beautiful and something true.' },
    ],
    short: { title: 'A clean start this week', steps: ['Make one playlist you believe in', 'Mute five accounts', 'Call the friend who makes you bigger', 'One meal a day without a screen', 'One kind sentence about yourself, daily'] },
    affirmation: 'I choose what I let in.',
    prompts: ['What I am removing this week', 'What I am adding', 'The person I feel most like myself with'],
    note: care,
  },
  {
    id: 'moon', title: 'Moon ritual essentials', line: 'A new moon to begin, a full moon to let go.', look: ['#DCD8F0', '#EADFF2', '#FBE9DC'],
    intro: ['The moon gives you two dates a month to stop and check in with yourself. That is the beauty of it. It comes back, and so do you.', 'You do not need anything special. A candle, a pen, a quiet half hour. The app shows you when the next moon is.'],
    items: [
      { t: 'Set the space', b: 'Clean the room, light a candle, put your phone away. You can use flowers, crystals or incense if you love them.' },
      { t: 'Arrive', b: 'Hand on your heart, ten slow breaths. Wait until your shoulders drop.' },
      { t: 'New moon: begin', b: 'Write up to three intentions in the present tense, as if they are already true. Fewer is stronger.' },
      { t: 'New moon: one small step', b: 'Next to each intention, write what you will do in the next 48 hours. Manifestation needs your hands too.' },
      { t: 'Full moon: be grateful', b: 'Write what has grown since the new moon. Count the quiet things as well.' },
      { t: 'Full moon: release', b: 'Write what you are done carrying: a story, a habit, an old version of you. Read it aloud, then tear it up.' },
      { t: 'Close it', b: 'Say your affirmation three times, blow out the candle, and go to bed early.' },
    ],
    short: { title: 'When you only have 10 minutes', steps: ['One candle', 'Ten breaths', 'One thing to begin or release', 'Say it out loud', 'Blow out the candle'] },
    affirmation: 'I release what is not mine. I make space for what is.',
    prompts: ['What I am beginning', 'What I am releasing', 'My first small step'],
    note: 'Never leave a candle burning on its own.',
  },
];
