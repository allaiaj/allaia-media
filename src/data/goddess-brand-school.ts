// Goddess Creator Program — Build your brand.
// A step-by-step course inside the app: each step teaches one part of the
// brand, asks her the questions that find it, reads her chart for it, and
// ends in one line she keeps. Those lines fill "My brand" (and so every AI
// prompt and the creator bank) and become her brand bible.
//
// Written in Allaia's voice: short sentences, sentence case, no exclamation
// marks, none of the words in docs/STYLE-GUIDE.md.

export type SchoolQuestion = { id: string; q: string; hint?: string; long?: boolean };
export type SchoolStep = {
  id: string;
  n: number;
  title: string;
  accent: string; // the italic word in the title
  minutes: number;
  intro: string;
  lesson: { h: string; p: string }[];
  examples?: { bad: string; good: string }[];
  exampleLabel?: string;
  chart?: { planet: string; field: string; label: string }[];
  questions: SchoolQuestion[];
  checks?: string[];
  output: { field: string; label: string; formula: string; placeholder: string; long?: boolean; compose?: string };
  ai: string;
  homework: string;
};

export const schoolSteps: SchoolStep[] = [
  {
    id: 'her',
    n: 1,
    title: 'Start with',
    accent: 'her',
    minutes: 15,
    intro: 'Before a niche, a bio or a colour palette, there is a woman. Brands that last are built on a person, not on a trend. So we start with who you are becoming, and why you want to be seen.',
    lesson: [
      { h: 'You are the brand', p: 'People do not follow topics. They follow a woman whose life, taste and way of speaking they want more of. Your brand is you, edited and made easy to recognise.' },
      { h: 'Your story is the spine', p: 'Every brand that grows has a before and an after. Where you were, where you are going, and the fact that you are doing it in public. That arc is what makes a stranger stay.' },
      { h: 'You already have material', p: 'What people ask you about, what you could talk about for an hour without notes, what your camera roll is full of. Your content is already in your life. We are only choosing.' },
    ],
    questions: [
      { id: 'becoming', q: 'Who are you becoming in 2027?', hint: 'Write her in the present tense. Where she lives, how her days feel, what she is paid for.', long: true },
      { id: 'before', q: 'Where are you starting from, honestly?', hint: 'Your job, your city, your followers, what you are tired of.', long: true },
      { id: 'asked', q: 'What do people always ask you about?', hint: 'Your skin, your routine, how you travel, how you stay calm, what you eat.' },
      { id: 'hour', q: 'What could you talk about for an hour without notes?' },
      { id: 'roll', q: 'What is your camera roll full of?' },
      { id: 'never', q: 'What do you never want your page to become?' },
    ],
    output: {
      field: 'story',
      label: 'Your story in one line',
      formula: 'From [where you are] to [who you are becoming], in public.',
      placeholder: 'From a 9-to-5 in Bucharest to a slow, beautiful life in Bali, built online',
    },
    ai: 'I am building a personal brand on Instagram. Here is what I know about myself so far:\n\n{{answers}}\n\nWrite 10 versions of my brand story in one line, in the shape "From [where I am] to [who I am becoming]". Keep them short, specific and in my own words. No clichés, no exclamation marks.',
    homework: 'Post one story today that shows where you are starting from. No filter on the truth.',
  },
  {
    id: 'niche',
    n: 2,
    title: 'Your niche is your life,',
    accent: 'edited',
    minutes: 20,
    intro: 'A niche is not a topic. It is a decision about who you speak to and what you help her feel or have. You do not need a new personality. You need to choose which parts of your real life you show.',
    lesson: [
      { h: 'Where the three circles meet', p: 'The best niche for a woman like you sits where three things overlap: what you live, what you know, and what she wants. Live it so you never run out of content. Know it so she trusts you. She wants it so she follows, saves and pays.' },
      { h: 'Not too wide, not too small', p: '"Lifestyle" is too wide: nobody knows why to follow you. "Vegan breakfasts in Ubud on Tuesdays" is too small: you will run out in a month. Aim for something you could post about every day for a year.' },
      { h: 'Your face is part of it', p: 'A page of tips can be copied. A page of your life, your opinions and your face cannot. Your niche should need you in it.' },
      { h: 'It can change later', p: 'Choose the niche that is true for the next 90 days. Brands evolve once there is an audience to evolve with. Waiting for the perfect niche is the most common reason women never start.' },
    ],
    exampleLabel: 'From vague to a niche',
    examples: [
      { bad: 'Lifestyle and travel', good: 'Slow luxury travel for women who work from their laptop' },
      { bad: 'Wellness', good: 'Soft morning routines for women who want calm and glowing skin' },
      { bad: 'Fashion', good: 'Quiet, elegant dressing on a real budget, for women in their twenties' },
      { bad: 'Mindset', good: 'Becoming her: identity and self-image for women starting over' },
    ],
    chart: [
      { planet: 'Sun', field: 'essence', label: 'What your Sun says your brand is' },
      { planet: 'Midheaven', field: 'known', label: 'What your Midheaven says you will be known for' },
    ],
    questions: [
      { id: 'live', q: 'What you live', hint: 'What your days, your city, your routines and your camera roll are full of.', long: true },
      { id: 'know', q: 'What you know', hint: 'What you could teach a friend over coffee. Skills, experiences, things you did the hard way.', long: true },
      { id: 'wants', q: 'What she wants', hint: 'What women ask you about, or what you had to learn alone that she wants too.', long: true },
      { id: 'overlap', q: 'Where do all three meet?', hint: 'Write two or three options. Do not choose yet.', long: true },
    ],
    checks: [
      'I could post about this every day for a year',
      'I would follow this page if it were not mine',
      'Brands, or she herself, would pay for something here',
      'It needs my face and my life in it',
    ],
    output: {
      field: 'niche',
      label: 'Your niche',
      formula: '[What you show or teach] for [who she is]',
      placeholder: 'slow living and wellness in Bali, for women who want a softer, richer life',
    },
    ai: 'I am choosing my Instagram niche. Here is what I live, what I know and what my audience wants:\n\n{{answers}}\n\nMy chart: {{chart}}\n\nGive me 10 niche options where all three overlap. For each: the niche in one line, who it is for, three example posts, and one honest weakness. Then tell me which one you would choose for me and why. No clichés.',
    homework: 'Look at your last 12 posts. Mark the ones that fit your niche. That ratio is where you are starting.',
  },
  {
    id: 'audience',
    n: 3,
    title: 'Her, the one you',
    accent: 'speak to',
    minutes: 15,
    intro: 'When you speak to everyone, nobody stops scrolling. Write every post to one woman. Very often she is you, two or three years ago.',
    lesson: [
      { h: 'One woman, not a crowd', p: 'Give her an age, a city and a Tuesday. When you can picture her reading, your captions change. They get warmer, more specific and more useful.' },
      { h: 'Know what she saves', p: 'She saves what she wants to become. Routines, outfits, scripts, places, the words for something she feels. Saves tell Instagram to show you to more women like her.' },
      { h: 'Know what keeps her stuck', p: 'Fear of being seen, no time, no money, no idea where to start. Your content answers these one by one. Your offer answers them all at once.' },
    ],
    questions: [
      { id: 'who', q: 'How old is she, and where does she live?' },
      { id: 'tuesday', q: 'What does her Tuesday look like right now?', long: true },
      { id: 'desire', q: 'What does she want so much that she saves posts about it?', long: true },
      { id: 'stuck', q: 'What keeps her stuck?', long: true },
      { id: 'follows', q: 'Who does she already follow, and what does she buy?' },
      { id: 'words', q: 'What words does she use to describe her problem?', hint: 'Her words, not yours. Read your DMs and comments.' },
    ],
    output: {
      field: 'audience',
      label: 'Who you speak to',
      formula: 'Women in their [age] who [where she is now] and want [what she saves posts about]',
      placeholder: 'women in their 20s who feel stuck in a 9-to-5 and want a softer, richer life',
    },
    ai: 'Help me describe the one woman my Instagram is for. Here is what I know:\n\n{{answers}}\n\nMy niche: {{niche}}\n\nWrite: a one-paragraph portrait of her, 10 things she would save, 10 sentences she would say about her problem in her own words, and 5 hooks that would stop her scrolling.',
    homework: 'Reply to three women in your DMs or comments and ask them one question about what they want. Write down their exact words.',
  },
  {
    id: 'position',
    n: 4,
    title: 'Why you, not',
    accent: 'anyone else',
    minutes: 15,
    intro: 'There are thousands of pages in your niche. Positioning is the reason she follows you instead. It is not about being better. It is about being unmistakably you.',
    lesson: [
      { h: 'Where difference comes from', p: 'Your story, your opinion, your method, your aesthetic or your results. You need one strong one, not all five.' },
      { h: 'Have an opinion', p: 'Say what you believe that others in your niche do not. "You do not need to wake up at 5am." "Luxury is a feeling, not a price." Opinions get shared. Agreement gets scrolled past.' },
      { h: 'Say what you are not', p: 'Positioning is also refusal. No hustle. No fake glamour. No twenty-step routines. What you refuse tells her she is in the right place.' },
    ],
    exampleLabel: 'Positioning lines',
    examples: [
      { bad: 'I post about wellness', good: 'I am the slow-wellness girl for women who are tired of being told to hustle' },
      { bad: 'Travel creator', good: 'I show you how to live like a guest of the hotel on a local budget' },
    ],
    chart: [{ planet: 'Jupiter', field: 'growth', label: 'Where your Jupiter says luck meets you' }],
    questions: [
      { id: 'belief', q: 'What do you believe that others in your niche do not say?', long: true },
      { id: 'lived', q: 'What have you lived that they have not?', long: true },
      { id: 'girl', q: 'Friends say you are "the girl for..." what?' },
      { id: 'refuse', q: 'What do you refuse to do, show or say?' },
    ],
    output: {
      field: 'positioning',
      label: 'Your positioning',
      formula: 'I am the [what] for [who] who want [result], without [what they are tired of].',
      placeholder: 'I am the slow-living creator for women who want a beautiful life online, without hustling for it',
    },
    ai: 'Help me position my Instagram brand. My niche: {{niche}}. My audience: {{audience}}.\n\n{{answers}}\n\nWrite 10 positioning lines in the shape "I am the [what] for [who] who want [result], without [what they are tired of]". Then list 10 opinions I could post that would make my position clear. No clichés.',
    homework: 'Post one opinion from this step as a story or a reel. Notice who replies.',
  },
  {
    id: 'voice',
    n: 5,
    title: 'Sound like you on your',
    accent: 'best day',
    minutes: 20,
    intro: 'Your voice is how a stranger would know a caption is yours with your name covered. It is not a style you invent. It is how you already talk, made a little more deliberate.',
    lesson: [
      { h: 'Three words', p: 'Choose three words for how you want to sound. Calm, direct, warm. Playful, sharp, generous. Every caption, story and reel passes through those three words.' },
      { h: 'The voice note test', p: 'Say the caption out loud first, as a voice note to a friend. Then write down what you said. It will sound more like you than anything you write from scratch.' },
      { h: 'Words you own, words you never use', p: 'Every strong voice has phrases it returns to and words it would never say. Write both lists. They protect you from sounding like everyone else.' },
      { h: 'Rhythm', p: 'Short sentences read as confident. One idea per line. Cut the warm-up: start with the point, not with "So I wanted to talk about".' },
    ],
    chart: [{ planet: 'Mercury', field: 'voice', label: 'How your Mercury speaks' }],
    questions: [
      { id: 'three', q: 'Three words for how you want to sound' },
      { id: 'friends', q: 'How do your friends describe the way you talk?' },
      { id: 'own', q: 'Words and phrases you use all the time' },
      { id: 'never', q: 'Words you will never use' },
      { id: 'love', q: 'A creator whose voice you love, and what exactly you love about it' },
      { id: 'test', q: 'Write one caption about your morning, the way you would say it to a friend', long: true },
    ],
    output: {
      field: 'voice',
      label: 'How you sound',
      formula: '[Three words]. I say [phrases you own]. I never say [words you avoid].',
      placeholder: 'Calm, direct, warm, a little cheeky. Short sentences. I never say "hustle"',
    },
    ai: 'Help me define my brand voice. Here are my answers:\n\n{{answers}}\n\nMy chart: {{chart}}\n\nWrite: a voice guide in 6 short rules, 10 phrases that sound like me, 10 words I should avoid, and rewrite my sample caption three ways (calmer, sharper, warmer) so I can hear the difference.',
    homework: 'Record three voice notes this week about your day. Turn one into a caption without changing the words.',
  },
  {
    id: 'pillars',
    n: 6,
    title: 'Three to four',
    accent: 'pillars',
    minutes: 15,
    intro: 'Content pillars are the topics you return to. They stop you staring at a blank screen, and they teach Instagram and her exactly what your page is about.',
    lesson: [
      { h: 'The four I use', p: 'Your life: shows her what she wants. Teach: gives her something to save. Face: your opinions and your story, so she trusts you. Sell: your offer, brand work and results. Every post belongs to one.' },
      { h: 'The first 90 days', p: 'Mostly life and teach, with your face in both. Sell about one post in five. Nobody buys from a page that only sells, and nobody buys from a page that never asks.' },
      { h: 'One pillar, a hundred posts', p: 'A pillar is wide enough for a reel, a carousel, a story, a talking video and a photo dump. If you can only think of three posts for it, it is a topic, not a pillar.' },
    ],
    chart: [{ planet: 'Mars', field: 'action', label: 'How your Mars likes to post' }],
    questions: [
      { id: 'life', q: 'Your life pillar', hint: 'The part of your life she wants. Morning rituals, Bali days, dressing for dinner.' },
      { id: 'teach', q: 'Your teach pillar', hint: 'What you help her do. Skin, routines, travelling well, building a page.' },
      { id: 'face', q: 'Your face pillar', hint: 'Your story and opinions. Becoming her, starting over, what you believe.' },
      { id: 'sell', q: 'Your sell pillar', hint: 'What makes money. Your offer, brand partnerships, results.' },
    ],
    output: {
      field: 'pillars',
      label: 'Your content pillars',
      formula: '[life], [teach], [face], [sell]',
      placeholder: 'morning rituals, soft wellness, becoming her, my guide',
      compose: 'pillars',
    },
    ai: 'My niche is {{niche}} and I speak to {{audience}}. My content pillars:\n\n{{answers}}\n\nFor each pillar, give me 10 post ideas, each with a hook and the best format (reel, carousel, story, photo). Then build me a simple weekly rhythm for posting 4 times a week.',
    homework: 'Sort your next 10 post ideas into your four pillars. If one pillar is empty, that is next week.',
  },
  {
    id: 'aesthetic',
    n: 7,
    title: 'Make it look like',
    accent: 'her',
    minutes: 20,
    intro: 'Before she reads a word, she sees your grid. Your aesthetic is a promise: this is the feeling of the life you are inviting her into.',
    lesson: [
      { h: 'Three words for the feeling', p: 'Soft, golden, slow. Clean, sharp, luxe. Choose the feeling first. Colours, light and places follow from it.' },
      { h: 'A palette you can keep', p: 'Three to five colours that show up in your clothes, your rooms, your edits and your story text. Not every photo needs all of them. Every photo should look at home next to them.' },
      { h: 'Your light, your places', p: 'Choose your light: golden hour, soft daylight or night. Choose three places you film often. Consistency in light and place does more than any preset.' },
      { h: 'What never appears', p: 'Write your off-brand list. Clutter in the frame, harsh overhead light, a colour that fights your palette. Leaving things out is half of looking expensive.' },
    ],
    chart: [{ planet: 'Rising', field: 'aesthetic', label: 'The first impression your Rising gives' }],
    questions: [
      { id: 'feel', q: 'Three words for how your page should feel' },
      { id: 'colours', q: 'Your colours', hint: 'Your chart palette is a good place to start. Name 3 to 5.' },
      { id: 'light', q: 'Your light', hint: 'Golden hour, soft daylight, candlelight, night.' },
      { id: 'places', q: 'Three places you will film often' },
      { id: 'wardrobe', q: 'What she wears on your page' },
      { id: 'off', q: 'What never appears on your grid' },
    ],
    output: {
      field: 'aesthetic',
      label: 'Your aesthetic',
      formula: '[Three words]. [Colours]. [Light]. Never [what is off-brand].',
      placeholder: 'Soft, golden, slow. Cream, sand and terracotta. Golden hour. Never clutter or harsh light',
    },
    ai: 'Help me define my Instagram aesthetic. My niche: {{niche}}.\n\n{{answers}}\n\nMy chart: {{chart}}\n\nGive me: a mood in one paragraph, a 5-colour palette with hex codes, editing settings to match, 10 shots for my next content day, story text and font choices, and a list of what to keep out of frame.',
    homework: 'Plan one content day: three places, two outfits, your light. Shoot 20 photos and 10 clips in one go.',
  },
  {
    id: 'bio',
    n: 8,
    title: 'A bio that',
    accent: 'does a job',
    minutes: 15,
    intro: 'Your profile has five seconds. In that time it answers three questions: who you are, who it is for, and what to do next. Everything else is decoration.',
    lesson: [
      { h: 'The name field is searchable', p: 'Put your name and your niche keyword there: "Allaia | Slow living Bali". It is the only part of your bio Instagram search reads.' },
      { h: 'Three lines', p: 'Line one: what you do, for whom. Line two: proof or personality. Line three: what to do next, pointing at your link. Short lines, one idea each.' },
      { h: 'Highlights and pinned posts', p: 'Highlights: Start here, My life, Free guide, Work with me. Pin three posts: who you are, your most saved post, and proof or your offer.' },
      { h: 'Your photo', p: 'Your face, close, in good light, in your colours. She should recognise you in a tiny circle in her comments.' },
    ],
    questions: [
      { id: 'name', q: 'Your name field', hint: 'Your name | your niche keyword' },
      { id: 'line1', q: 'Line one: what you do, for whom' },
      { id: 'line2', q: 'Line two: proof or personality' },
      { id: 'line3', q: 'Line three: what to do next' },
      { id: 'highlights', q: 'Your highlight covers' },
      { id: 'pinned', q: 'Your three pinned posts' },
    ],
    output: {
      field: 'bio',
      label: 'Your bio',
      formula: 'Line one\nLine two\nLine three',
      placeholder: 'Slow living and soft wellness in Bali\nFrom a 9-to-5 to the life I prayed for\nFree morning ritual guide below',
      long: true,
      compose: 'bio',
    },
    ai: 'Write my Instagram bio. My niche: {{niche}}. My audience: {{audience}}. My positioning: {{positioning}}. My voice: {{voice}}.\n\n{{answers}}\n\nGive me 10 bios of three short lines each (under 150 characters), 5 name field options with a search keyword, and names for 4 highlight covers. No hashtags, no exclamation marks.',
    homework: 'Change your bio, name field and profile photo today. Then pin your three posts.',
  },
  {
    id: 'offer',
    n: 9,
    title: 'How she gets',
    accent: 'paid',
    minutes: 20,
    intro: 'A brand is a business the moment you decide it is. You do not need a big following to earn. You need one clear way to be paid, and the courage to say it.',
    lesson: [
      { h: 'The money ladder', p: 'Start with one: brand deals and UGC (possible from your first month, even under 5K), a small digital product between $17 and $47 (a guide, a preset, a template), affiliate links for what you already use, and later a service or a higher offer.' },
      { h: 'Sell what they already ask for', p: 'Your first offer is the answer to the question in your DMs. If three women have asked how you do something, that is a product.' },
      { h: 'Say the price out loud', p: 'Choose a price that feels exciting and slightly scary. Say it on a story before you feel ready. Undercharging does not make you kind. It makes you tired.' },
    ],
    chart: [{ planet: 'Venus', field: 'receive', label: 'How your Venus receives' }],
    questions: [
      { id: 'asked', q: 'What do people already ask you how to do?', long: true },
      { id: 'weekend', q: 'What could you turn into a guide in one weekend?' },
      { id: 'brands', q: 'Five brands you already use and love' },
      { id: 'first', q: 'Your first way to be paid', hint: 'Brand deals, UGC, a digital product, affiliate, a service.' },
      { id: 'price', q: 'The price that feels exciting and slightly scary' },
    ],
    output: {
      field: 'offer',
      label: 'Your offer',
      formula: '[What it is] for [who], at [price]',
      placeholder: 'a 30-day morning ritual guide for women starting over, at $27',
    },
    ai: 'Help me create my first offer. My niche: {{niche}}. My audience: {{audience}}.\n\n{{answers}}\n\nMy chart: {{chart}}\n\nGive me 5 offer ideas I could make in a weekend, each with a name, what is inside, a price and why she would buy it. Then a 7-day story plan to launch the best one, and a list of 10 brands to pitch that fit my niche.',
    homework: 'Tell your audience on a story what you are making. Ask them one question about it.',
  },
];

export const schoolBible = {
  title: 'Your brand',
  accent: 'bible',
  intro: 'Everything you decided, on one page. Keep it open when you write, film and pitch. Brands that grow are brands that stay the same long enough to be recognised.',
  ai: 'Here is my brand bible. Read it as a brand strategist and tell me, honestly: what is strong, what is unclear, and the three changes that would make the biggest difference. Then write me a 30-day content plan that follows it.\n\n{{bible}}',
};
