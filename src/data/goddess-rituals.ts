// Goddess Creator Program — rituals, wellness and community content.
// Voice: Allaia's. Sentence case, period-stopped, no exclamation marks.
// Never: journey, vibes, manifest (as a verb), queen, sis, bestie.

import { spoilRitual, spoilAffirmations, spoilCategory } from './goddess-spoiled';

export type Ritual = {
  id: string;
  title: string;
  kind: 'moon' | 'daily' | 'weekly' | 'self-love' | 'abundance';
  when: string;
  minutes: number;
  intro: string;
  need: string[];
  steps: string[];
  prompts: string[];
  close: string;
};

export const ritualKinds: Record<Ritual['kind'], string> = {
  moon: 'Moon',
  daily: 'Daily',
  weekly: 'Weekly',
  'self-love': 'Self-love',
  abundance: 'Abundance',
};

export const rituals: Ritual[] = [
  {
    id: 'full-moon',
    title: 'Full moon release',
    kind: 'moon',
    when: 'The night of the full moon, or the night either side',
    minutes: 30,
    intro: 'The full moon is the end of a cycle. What you planted at the new moon has had two weeks to grow, and what is not hers is easier to see in full light. Tonight you let it go.',
    need: ['A candle', 'Paper and a pen', 'A fireproof bowl, or a bowl of water', 'A glass of water to leave out overnight', 'Something you love wearing'],
    steps: [
      'Clear one surface. Open a window. Put your phone on do not disturb.',
      'Light the candle and sit where you can see the moon, or close your eyes and picture it.',
      'Breathe in for four, hold for four, and out for six. Five times.',
      'Write everything you are ready to release: the habits, the stories, the patterns and the people she no longer carries.',
      'Read each line out loud and end it with: I release this. It is done.',
      'Burn the paper safely in the bowl, or tear it up and let the water take it.',
      'Now write three things you are proud of since the last new moon.',
      'Leave the glass of water in the moonlight overnight. Drink it tomorrow morning, before anything else, as the first act of a new cycle.',
    ],
    prompts: [
      'What am I still carrying that does not belong to her?',
      'Where did I lower my standards this cycle, and what will I do instead?',
      'What did the last two weeks prove to me?',
    ],
    close: 'What you release makes room. Go to bed early. Tomorrow you are lighter.',
  },
  {
    id: 'new-moon',
    title: 'New moon intentions',
    kind: 'moon',
    when: 'The day of the new moon, or the two days after',
    minutes: 30,
    intro: 'The new moon is a blank page. The sky is dark, nothing is decided yet, and that is the point. Tonight you decide.',
    need: ['A candle', 'Your journal', 'Your 2027 vision from the workbook', 'A pen you love'],
    steps: [
      'Clear your space and light the candle.',
      'Feet flat on the floor. Three slow breaths. Feel the ground hold you.',
      'Read your 2027 vision out loud, slowly, as if it is already your life.',
      'Write three to five intentions for this cycle in the present tense, as if they have already happened. Date the page.',
      'Under each one, write the single action you will take this week to meet it.',
      'Choose one word for this cycle. Write it at the top of the page.',
      'Stand at the mirror and say your intentions out loud, looking into your own eyes.',
      'Put the page where you will see it every morning until the full moon.',
    ],
    prompts: [
      'If the next two weeks go perfectly, what is true by the full moon?',
      'What would she do this week that I keep postponing?',
      'What am I ready to receive?',
    ],
    close: 'Plant it. Then act like it has already grown.',
  },
  {
    id: 'morning',
    title: 'The goddess morning',
    kind: 'daily',
    when: 'Every morning, before your phone',
    minutes: 15,
    intro: 'The first hour decides the day. She does not start hers inside someone else\'s inbox.',
    need: ['A glass of water', 'Ten minutes of daylight', 'A mirror'],
    steps: [
      'Do not touch your phone. Drink a full glass of water.',
      'Step into daylight for five to ten minutes. A balcony counts.',
      'Move for five minutes: stretch, walk, dance in the kitchen.',
      'Say your three affirmations in the mirror, out loud, eyes open.',
      'Write the one brave thing you will do today.',
      'Get ready like she would. Even on a day at home.',
    ],
    prompts: ['How does she feel this morning?', 'What is the one brave thing today?'],
    close: 'You have already kept a promise to yourself, and it is not even 9am.',
  },
  {
    id: 'evening',
    title: 'Evening wind-down',
    kind: 'daily',
    when: 'The last hour before sleep',
    minutes: 20,
    intro: 'Rest is part of the work. A woman who sleeps well makes better decisions, glows without trying and does not chase.',
    need: ['Your skincare', 'Your journal', 'Low light'],
    steps: [
      'Phone on charge, outside the bedroom if you can, one hour before sleep.',
      'Dim the lights. Put on something soft.',
      'Do your skincare slowly. Every product is a promise you keep to yourself.',
      'Write three wins from today, however small.',
      'Write one thing you are grateful for and one thing you are proud of.',
      'Play your evening subliminal or sleep in silence.',
    ],
    prompts: ['What were my three wins today?', 'What will I do differently tomorrow?'],
    close: 'Close the day on purpose. She does not drift into sleep scrolling.',
  },
  {
    id: 'mirror',
    title: 'Mirror work',
    kind: 'self-love',
    when: 'Any morning, and any day you feel small',
    minutes: 5,
    intro: 'You are the first person who has to believe it. Five minutes, one mirror, no filter.',
    need: ['A mirror', 'Five quiet minutes'],
    steps: [
      'Look into your own eyes for one full minute without fixing anything.',
      'Say your name, then: I see you.',
      'Name three things you love about yourself: one about your body, one about your character, one thing you have done.',
      'Say your hardest affirmation slowly, three times.',
      'Notice the flinch if it comes. Breathe through it. Say it again.',
    ],
    prompts: ['Which affirmation made me flinch, and why?'],
    close: 'The flinch gets smaller every time. That is the becoming.',
  },
  {
    id: 'camera',
    title: 'Before the camera',
    kind: 'self-love',
    when: 'Before you film, go live or join a call',
    minutes: 3,
    intro: 'Three minutes between hiding and being seen.',
    need: ['A mirror or your front camera'],
    steps: [
      'Stand tall with your hands on your hips for one minute.',
      'Hum, then say your name out loud three times to warm your voice.',
      'Say: I am the woman they are waiting to hear from.',
      'Smile with your eyes before you press record.',
      'Press record before you feel ready.',
    ],
    prompts: [],
    close: 'Confidence comes after the action, never before. Press record.',
  },
  {
    id: 'bath',
    title: 'The self-love bath',
    kind: 'self-love',
    when: 'Once a week, ideally Sunday evening',
    minutes: 45,
    intro: 'Not a bath. A ceremony. The week washes off and you come back to yourself.',
    need: ['A handful of sea salt or Epsom salt', 'Dried flowers or rose petals', 'A body oil', 'A candle', 'Music you love', 'A glass of water or herbal tea'],
    steps: [
      'Make the bathroom feel like a five-star spa. Clear the surfaces, light the candle, start the music.',
      'Run the bath. As you add the salt, name out loud what you are washing off this week.',
      'Add the flowers. Set one intention for the week ahead.',
      'Soak for twenty minutes. No phone. Breathe slowly and let your shoulders drop.',
      'Before you get out, say: I let the water take what is not mine.',
      'Rinse, then oil your body slowly. Thank each part of you as you go.',
      'Rest for ten minutes afterwards. Do not rush back into the world.',
    ],
    prompts: ['What did I wash off tonight?', 'What do I want to feel this week?'],
    close: 'You are the most luxurious thing in your life. Treat her that way.',
  },
  {
    id: 'venus',
    title: 'Friday Venus ritual',
    kind: 'abundance',
    when: 'Fridays, Venus\'s day: beauty, love and money',
    minutes: 20,
    intro: 'Friday belongs to Venus, the planet of beauty, love and money. This is the ritual that teaches you to receive.',
    need: ['Something that makes you feel expensive', 'Your wallet or purse', 'Your banking app', 'Your journal', 'Fresh flowers, if you can'],
    steps: [
      'Wear something that makes you feel expensive. Perfume included.',
      'Clean out your wallet or purse. Old receipts out, notes facing the same way.',
      'Open your accounts with calm eyes. Know your numbers. She is never afraid of her own bank balance.',
      'Write everything you received this week: money, gifts, compliments, help, a free coffee.',
      'Read the list out loud and say thank you for each one.',
      'Write your receiving yes: one thing you will accept next week without refusing or apologising.',
      'Buy yourself flowers, or something small that feels like her.',
    ],
    prompts: [
      'Where do I block receiving?',
      'What would I charge if I fully believed my worth?',
      'What would I do with double my income, and can I start one part of that now?',
    ],
    close: 'Know your worth. Then charge it.',
  },
  spoilRitual,
  {
    id: 'script',
    title: 'Script her day',
    kind: 'abundance',
    when: 'Any morning, and every new moon',
    minutes: 15,
    intro: 'Manifestation starts on paper. You write one day of her life in so much detail that your body believes it, then you live one piece of it today.',
    need: ['Your journal', 'Fifteen quiet minutes'],
    steps: [
      'Write the date one year from today at the top of the page.',
      'Describe that day from the moment you wake up, in the present tense. Where are you? What do you see first?',
      'Write what you wear, what you eat, who messages you, what you create, and what lands in your account.',
      'Write how it feels. The calm. The certainty. The ease.',
      'Read it back out loud.',
      'Underline one detail you can live today, and do it before tonight.',
    ],
    prompts: ['Which detail did I underline, and how will I live it today?'],
    close: 'Act from the end. The evidence follows.',
  },
  {
    id: 'sunday',
    title: 'Sunday reset',
    kind: 'weekly',
    when: 'Sunday, afternoon or evening',
    minutes: 60,
    intro: 'Monday is decided on Sunday. One hour, and the week works for you.',
    need: ['Your calendar', 'Fresh sheets', 'Your journal'],
    steps: [
      'Reset your space: fresh sheets, clear surfaces, fresh flowers if you have them.',
      'Look back: write three wins from this week. Share one in the community.',
      'Plan the week in your calendar: the live call, your content hour, your workouts and your pitches.',
      'Prepare what you can: lunches, outfits, your filming list.',
      'Self-care: nails, hair, brows, a mask. Whatever makes you feel like her.',
      'Set three intentions for the week and write them on the page you will see tomorrow.',
    ],
    prompts: ['What were my three wins?', 'What are my three intentions for this week?'],
    close: 'She does not start Monday catching up. She starts it ready.',
  },
  {
    id: 'nye',
    title: 'New Year\'s Eve ritual',
    kind: 'moon',
    when: '31 December, before midnight',
    minutes: 60,
    intro: 'The night you close one year on purpose and walk into the next one as her.',
    need: ['A candle', 'Paper, a pen and an envelope', 'A fireproof bowl', 'Your 2027 vision'],
    steps: [
      'Light the candle. Phone away until midnight.',
      'Go month by month through the year and write one highlight from each.',
      'Write what you leave in this year: the habits, the fears, the version of you that played small.',
      'Burn that page safely.',
      'Write a letter from the woman you are on 31 December 2027, telling you how the year went. Present tense, every detail.',
      'Seal it in the envelope and write on the front: open on day 90.',
      'Choose the first thing you will do in the new year, and do it first.',
    ],
    prompts: ['What am I leaving in this year?', 'Who am I in 2027?'],
    close: 'You are not starting in 2027. You are already her.',
  },
];

// ---------------------------------------------------------------------------
// Wellness
// ---------------------------------------------------------------------------
export type Slot = 'morning' | 'midday' | 'evening';
export const slots: { id: Slot; label: string; hint: string }[] = [
  { id: 'morning', label: 'Morning', hint: 'Before the world gets you' },
  { id: 'midday', label: 'Midday', hint: 'Keep your energy up' },
  { id: 'evening', label: 'Evening', hint: 'Close the day on purpose' },
];

export const wellnessMethod = [
  { title: 'Start with three', body: 'Choose three habits, not twelve. A routine you keep beats a perfect one you quit on day four.' },
  { title: 'Anchor every habit', body: 'Attach each one to something you already do. After I make coffee, I step outside. After I brush my teeth, skincare. The anchor does the remembering for you.' },
  { title: 'Decide your minimum', body: 'Know the smallest version you will do on your worst day. Ten minutes of movement still counts. The minimum keeps the streak, and the streak builds the identity.' },
  { title: 'Track it for 21 days', body: 'Tick it off here every day. Do not add anything new until your three feel automatic.' },
  { title: 'Add one at a time', body: 'Every two weeks, add one habit from a pillar you have been neglecting. By day 90 you have a full routine and you never had to force it.' },
  { title: 'Review every Sunday', body: 'What felt easy? What felt forced? Adjust it in your Sunday reset. Your routine should fit the life you are building, not the one you are leaving.' },
];

export const pillars: {
  id: string;
  title: string;
  line: string;
  minimum: string;
  standard: string;
  habits: { text: string; slot: Slot }[];
}[] = [
  {
    id: 'rest',
    title: 'Rest',
    line: 'Everything she does well starts the night before.',
    minimum: 'The same bedtime every night, and seven hours.',
    standard: 'Eight hours in a cool, dark room, with the phone sleeping somewhere else.',
    habits: [
      { text: 'Phone out of the bedroom', slot: 'evening' },
      { text: 'In bed by 10.30', slot: 'evening' },
      { text: 'Lights low after 9pm', slot: 'evening' },
      { text: 'No caffeine after 2pm', slot: 'midday' },
      { text: 'Calming tea before bed', slot: 'evening' },
    ],
  },
  {
    id: 'nourish',
    title: 'Nourish',
    line: 'You cannot glow on coffee and leftovers.',
    minimum: 'Protein at breakfast, and one meal a day you are proud of.',
    standard: 'Real food at every meal, eaten slowly, at a table, without a screen.',
    habits: [
      { text: 'Protein with breakfast', slot: 'morning' },
      { text: 'Two litres of water', slot: 'midday' },
      { text: 'Greens with lunch', slot: 'midday' },
      { text: 'One meal eaten slowly, no screen', slot: 'evening' },
      { text: 'Cook one beautiful meal', slot: 'evening' },
    ],
  },
  {
    id: 'move',
    title: 'Move',
    line: 'Move because you love your body, not because you are punishing it.',
    minimum: 'A 20-minute walk.',
    standard: 'Strength training three times a week, a daily walk and something that makes you feel graceful.',
    habits: [
      { text: '20-minute walk', slot: 'midday' },
      { text: 'Strength training', slot: 'morning' },
      { text: 'Pilates or yoga', slot: 'morning' },
      { text: 'Stretch for 10 minutes', slot: 'evening' },
      { text: '8,000 steps', slot: 'midday' },
    ],
  },
  {
    id: 'glow',
    title: 'Glow',
    line: 'Caring for your skin and body is a daily vote for the woman you are becoming.',
    minimum: 'SPF every morning, and cleanse every night.',
    standard: 'A morning and evening skincare ritual, body oil after every shower, nails and brows kept.',
    habits: [
      { text: 'SPF every morning', slot: 'morning' },
      { text: 'Skincare, morning and night', slot: 'evening' },
      { text: 'Body oil after the shower', slot: 'morning' },
      { text: 'Dry brushing', slot: 'morning' },
      { text: 'Hair, nails and brows kept', slot: 'evening' },
    ],
  },
  {
    id: 'calm',
    title: 'Calm',
    line: 'A regulated woman is a magnetic woman. She does not chase, rush or react.',
    minimum: 'Five slow breaths whenever you feel rushed.',
    standard: 'Daylight every morning, ten minutes of stillness every day and a journal that knows everything.',
    habits: [
      { text: 'Daylight within an hour of waking', slot: 'morning' },
      { text: '5 minutes of breathwork', slot: 'morning' },
      { text: 'Journal for 10 minutes', slot: 'evening' },
      { text: '10 minutes of silence', slot: 'midday' },
      { text: 'Cold water on the face', slot: 'morning' },
    ],
  },
  {
    id: 'protect',
    title: 'Protect your energy',
    line: 'Your attention is the most valuable thing you own. Guard it like money.',
    minimum: 'No phone for the first 30 minutes of the day.',
    standard: 'Screen time under three hours, one evening a week fully offline and a feed that only feeds you.',
    habits: [
      { text: 'No phone for the first 30 minutes', slot: 'morning' },
      { text: 'Screen time under 3 hours', slot: 'evening' },
      { text: 'Unfollow one account that drains me', slot: 'midday' },
      { text: 'Say no to one thing', slot: 'midday' },
      { text: 'One evening offline', slot: 'evening' },
    ],
  },
];

export const routineTemplates: { id: string; title: string; note: string; routine: Record<Slot, string[]> }[] = [
  {
    id: 'soft',
    title: 'Soft start',
    note: 'Three habits. Start here if you are rebuilding.',
    routine: {
      morning: ['Water and daylight before my phone'],
      midday: ['20-minute walk'],
      evening: ['Phone out of the bedroom'],
    },
  },
  {
    id: 'glow',
    title: 'The glow',
    note: 'Six habits for the woman who already has a rhythm.',
    routine: {
      morning: ['Water and daylight before my phone', 'Protein with breakfast', 'SPF every morning'],
      midday: ['20-minute walk', 'Two litres of water'],
      evening: ['Skincare, morning and night'],
    },
  },
  {
    id: 'goddess',
    title: 'Full goddess',
    note: 'Ten habits. Build up to this one.',
    routine: {
      morning: ['No phone for the first 30 minutes', 'Daylight within an hour of waking', 'Strength training', 'Protein with breakfast', 'Affirmations in the mirror'],
      midday: ['Two litres of water', '20-minute walk'],
      evening: ['Skincare, morning and night', 'Journal for 10 minutes', 'Phone out of the bedroom'],
    },
  },
];

export const moods = ['Radiant', 'Calm', 'Steady', 'Tired', 'Low'];

// ---------------------------------------------------------------------------
// Community
// ---------------------------------------------------------------------------
export const postCategories: { id: string; label: string; placeholder: string }[] = [
  { id: 'win', label: 'Win', placeholder: 'Share a win, big or small. A post you were scared to publish counts.' },
  { id: 'intro', label: 'Introduce yourself', placeholder: 'Who are you, where are you, and who are you becoming this year?' },
  { id: 'question', label: 'Question', placeholder: 'Ask the group anything. Someone has been where you are.' },
  { id: 'accountability', label: 'Accountability', placeholder: 'Tell us what you will do this week. We will ask you about it.' },
  { id: 'gratitude', label: 'Gratitude', placeholder: 'What are you grateful for today?' },
  spoilCategory,
];

// The share prompt for each of the 13 weeks, shown at the top of the wall.
export const communityPrompts = [
  'Introduce yourself: your name, where you are, and the woman you are becoming in 2027.',
  'Share one line of your 2027 vision, written as if it already happened.',
  'Show us your new bio. We will tell you what we see.',
  'Share your first face-to-camera story or reel. Every first one counts.',
  'What did AI save you this week? Share the prompt that worked.',
  'Share your offer, your price, and how it felt to say it out loud.',
  'Your rhythm: what does your week look like now?',
  'Post your bravest piece of content this week.',
  'Which of your posts worked best, and why do you think it did?',
  'Share a result. A sale, a deal, a DM, a follower who said thank you.',
  'Gifted to paid: share how your negotiation went.',
  'Share your system: the one thing that saves you the most time.',
  'Day 90. Show us who you were, and who you are now.',
];

export const communityGuidelines = [
  'Celebrate every win, especially the small ones.',
  'Be kind and be honest. Both at once.',
  'What is shared here stays here. No screenshots outside the group.',
  'No selling to each other unless someone asks.',
];

// ---------------------------------------------------------------------------
// Goddess affirmations. A core of the program: on the home screen every day,
// in their own section, and in the mirror practice. Present tense, as if it
// is already true.
// ---------------------------------------------------------------------------
export const affirmationThemes: { id: string; title: string; line: string; items: string[] }[] = [
  {
    id: 'becoming',
    title: 'Becoming her',
    line: 'Identity first. The life follows.',
    items: [
      'I am already her.',
      'I am the woman I used to pray to become.',
      'I make decisions as the woman I am becoming.',
      'Every day I look more like the life I want.',
      'I keep my promises to myself.',
      'My standards are not up for negotiation.',
      'I am allowed to outgrow who I was.',
      'She is not my future. She is my now.',
    ],
  },
  {
    id: 'worth',
    title: 'Self-worth',
    line: 'Know your worth. Then charge it.',
    items: [
      'I know my worth. Then I charge it.',
      'I am enough exactly as I am, and I am still rising.',
      'I do not shrink to make anyone comfortable.',
      'My needs matter, and I meet them.',
      'I am worthy of the life I am building.',
      'Rest does not have to be earned.',
      'I choose myself, every time.',
      'I speak to myself like someone I love.',
    ],
  },
  {
    id: 'money',
    title: 'Money and receiving',
    line: 'Receiving is a skill. Practise it.',
    items: [
      'I receive with ease.',
      'Money, brands and opportunities find me.',
      'Money comes to me from expected and unexpected places.',
      'I am a magnet for paid opportunities.',
      'I say yes to what I deserve without apologising.',
      'My income grows while I live my life.',
      'It is safe for me to have more than enough.',
      'I am calm and confident with money.',
    ],
  },
  {
    id: 'beauty',
    title: 'Beauty and body',
    line: 'Your body is your home. Treat it like a palace.',
    items: [
      'I love the woman in the mirror.',
      'My body is my home, and I treat it like a palace.',
      'I glow because I take care of myself.',
      'My beauty is in how I carry myself.',
      'I am soft, strong and magnetic at the same time.',
      'I nourish my body because I love it.',
      'I am comfortable in my own skin.',
      'The more I care for myself, the more I shine.',
    ],
  },
  {
    id: 'confidence',
    title: 'Confidence and being seen',
    line: 'Confidence comes after the action. Never before.',
    items: [
      'I am allowed to be seen.',
      'I am the woman they are waiting to hear from.',
      'My voice deserves space.',
      'I show up before I feel ready.',
      'Being visible is safe for me.',
      'The right people are looking for exactly me.',
      'I trust myself to figure it out.',
      'Confidence follows my action. So I act.',
    ],
  },
  {
    id: 'love',
    title: 'Love',
    line: 'The way you love yourself teaches everyone else.',
    items: [
      'I attract love that feels safe and expansive.',
      'I give love from a full cup.',
      'I am adored, cherished and chosen.',
      'I only accept love that matches my standards.',
      'Soulmates are not similarity. They are resonance.',
      'I let myself be taken care of.',
      'Love comes easily to me.',
      'The way I love myself teaches others how to love me.',
    ],
  },
  {
    id: 'brand',
    title: 'Brand and business',
    line: 'Your brand pays for your life.',
    items: [
      'My brand pays for my life.',
      'My life feels like a vacation and I still get paid.',
      'Brands want to work with me.',
      'My content reaches the women who need it.',
      'I create with ease and post with confidence.',
      'My work is valuable, and I price it that way.',
      'Every post builds the life I want.',
      'I am building something that lasts.',
    ],
  },
  {
    id: 'calm',
    title: 'Calm and trust',
    line: 'She does not chase. She attracts.',
    items: [
      'I keep my standards on the days I do not feel like it.',
      'What is meant for me cannot miss me.',
      'I am exactly where I need to be.',
      'I release what I cannot control.',
      'I move slowly and still arrive first.',
      'Everything is working out for me.',
      'I trust the timing of my life.',
      'Peace is my priority.',
    ],
  },
  spoilAffirmations,
];

export const affirmationPractice = [
  'Stand at the mirror. Eyes open, on yours.',
  'Say each one out loud, three times, slowly.',
  'Feel it as already true. Notice where it lands in your body.',
  'If one makes you flinch, soften it until it does not. Then build back up.',
];
