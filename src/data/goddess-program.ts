// Goddess Creator Program — member app content.
// Source of truth: "Goddess Creator Program: offer and launch plan".
// Everything the app shows lives here, so updating a link, a call time or
// a prompt never means touching the app code.
//
// Voice: Allaia's. Sentence case, period-stopped, no exclamation marks.

export type Tier = 'rising' | 'creator' | 'inner';

export const tiers: Record<Tier, { name: string; short: string; rank: number }> = {
  rising: { name: 'Goddess Rising', short: 'Self-study', rank: 1 },
  creator: { name: 'Goddess Creator', short: 'Live group', rank: 2 },
  inner: { name: 'Divine Inner Circle', short: 'VIP', rank: 3 },
};

// ---------------------------------------------------------------------------
// Program settings. Fill the empty strings in as they are ready: anything left
// blank shows as "arriving soon" in the app instead of a broken link.
// ---------------------------------------------------------------------------
export const program = {
  name: 'Goddess Creator Program',
  cohort: 'Cohort 1',
  // Day 1 of the 90 days: Monday 4 January 2027, the first live call. Live
  // calls are on Mondays, 4 January to 8 February 2027. Day 90 is 3 April 2027.
  startDate: '2027-01-04',
  // The group calls are not running yet: 1:1 first. Set to true to show the
  // call dates, the call room and the group chat in the app again.
  groupCalls: false,
  liveWeeks: 6,
  totalDays: 90,
  // Shown next to every live call. e.g. '7pm Dubai (GST)'.
  callTime: '',
  callLength: '90 minutes',
  links: {
    liveCall: '', // Zoom or Google Meet link, the same room every week
    groupChat: '', // WhatsApp or Telegram invite
    driveFolder: '', // Google Drive folder with recordings and files
    workbookPdf: '',
    vipBooking: '', // Calendly link for the three 45-minute VIP calls
    profileReviewForm: '', // optional form for the live profile review
    support: 'mailto:allaiapower@gmail.com?subject=Goddess%20Creator%20Program',
  },
};

// ---------------------------------------------------------------------------
// The 6 live weeks
// ---------------------------------------------------------------------------
export type Week = {
  n: number;
  part: string; // which of the four parts of becoming her
  title: string;
  focus: string;
  walkAway: string;
  callDate: string; // ISO date of the live call
  recording: string; // link to the call recording once it exists
  lessons: { title: string; body: string }[];
  actions: string[];
};

export const weeks: Week[] = [
  {
    n: 1,
    part: 'The foundation',
    title: 'Become Her',
    focus: 'Identity, confidence, standards, and embodying the woman who already has it.',
    walkAway: 'Your morning routine and non-negotiables',
    callDate: '2027-01-04',
    recording: '',
    lessons: [
      {
        title: 'She already exists',
        body: 'The woman you want to become is not a future version of you. She is a set of decisions you have not made yet. This week you meet her on paper: how she wakes, what she wears, what she will no longer tolerate.',
      },
      {
        title: 'Standards over moods',
        body: 'Discipline is choosing the woman you are becoming. Not the mood you are in. Your standards are the few things you do whether you feel like it or not. Keep the list short enough to keep.',
      },
      {
        title: 'The morning that makes her',
        body: 'Your morning is the first proof of who you are. Build a routine of five to seven steps that takes under an hour. Write it down. Do it tomorrow. Tick it off on your home screen every day for the next 90.',
      },
    ],
    actions: [
      'Write a one-page description of her: her day, her home, her income, her standards',
      'Choose your 3 to 5 non-negotiables',
      'Build your morning routine in the Wellness tab',
      'Do your morning routine 5 days this week',
      'Introduce yourself in the group chat',
    ],
  },
  {
    n: 2,
    part: 'The manifestation',
    title: 'Manifest Like She Already Has It',
    focus: 'Your manifestation method, affirmations, subliminals.',
    walkAway: 'A written 2027 vision and manifestation plan',
    callDate: '2027-01-11',
    recording: '',
    lessons: [
      {
        title: 'Act from the end',
        body: 'You do not wait for the life to arrive before you behave like the woman who has it. You decide, you act as her, and the evidence follows. This week we write the end first.',
      },
      {
        title: 'Affirmations that land',
        body: 'An affirmation works when your body believes it. Write yours in the present tense, keep them specific, and say them out loud in the mirror. If one makes you flinch, soften it until it does not, then build up.',
      },
      {
        title: 'Receiving',
        body: 'Most women are not blocked from wanting. They are blocked from receiving. Notice where you deflect a compliment, refuse help, or discount your price. That is the work this week.',
      },
    ],
    actions: [
      'Write your 2027 vision in the workbook, in the present tense',
      'Write 10 affirmations and record them as a voice note',
      'Listen to the morning ritual audio daily',
      'Listen to the evening subliminal 4 nights this week',
      'Receive one thing you would normally refuse, and note how it felt',
    ],
  },
  {
    n: 3,
    part: 'The building',
    title: 'Brand From Zero',
    focus: 'Niche, positioning, bio, content pillars, aesthetic.',
    walkAway: 'A profile that looks like a brand, plus 30 content ideas',
    callDate: '2027-01-18',
    recording: '',
    lessons: [
      {
        title: 'Your niche is your life, edited',
        body: 'You do not need a new personality to build a brand. You need to choose which parts of your real life you show, and say them with intention. A niche is a decision about who you are speaking to. Work through Build your brand, step by step, before the call.',
      },
      {
        title: 'Three to four pillars',
        body: 'Content pillars are the topics you return to. Pick three or four: one that shows your life, one that teaches, one that shows your face and your opinions, one that sells. Every post belongs to a pillar.',
      },
      {
        title: 'A bio that does a job',
        body: 'Your bio answers three questions in under five seconds: who you are, who it is for, and what to do next. Step 8 of Build your brand walks you through it line by line.',
      },
    ],
    actions: [
      'Finish Build your brand, steps 1 to 4: story, niche, audience, positioning',
      'Finish steps 5 to 8: voice, pillars, aesthetic, bio',
      'Pick 3 to 4 content pillars',
      'Rewrite your bio, name and highlight covers',
      'Generate and save 30 content ideas',
      'Post 3 times this week',
    ],
  },
  {
    n: 4,
    part: 'The building',
    title: 'Content That Grows',
    focus: 'Hooks, reels, carousels, posting rhythm.',
    walkAway: '10 posts filmed or scheduled',
    callDate: '2027-01-25',
    recording: '',
    lessons: [
      {
        title: 'The first second',
        body: 'Nobody decides to watch your reel. They decide not to scroll. Your hook, on screen and in your voice, has to earn the next second. Write the hook before you film anything.',
      },
      {
        title: 'Reels for reach, carousels for trust',
        body: 'Reels bring new women to your page. Carousels and stories make them stay. A healthy week has both. Stories are where the selling happens later.',
      },
      {
        title: 'A rhythm you can keep',
        body: 'Consistency beats intensity. Choose a posting rhythm you can hold on a bad week, not on your best one. Four posts a week for 90 days beats fourteen in one week and silence after.',
      },
    ],
    actions: [
      'Write 20 hooks with the hook prompt',
      'Batch-film 10 posts in one afternoon',
      'Schedule your next 2 weeks of posts',
      'Choose your weekly posting rhythm and write it in the workbook',
      'Post a face-to-camera story every day',
    ],
  },
  {
    n: 5,
    part: 'The building',
    title: 'The AI Goddess System',
    focus: 'Prompts for captions, scripts, and planning, plus keyword DM automations.',
    walkAway: 'Your AI content system, set up and working',
    callDate: '2027-02-01',
    recording: '',
    lessons: [
      {
        title: 'AI does the heavy lifting, you keep the voice',
        body: 'AI drafts. You decide. Give it your brand profile, three captions you love, and the words you never use. Then it writes like you, faster than you, and you edit for the last 10 percent.',
      },
      {
        title: 'Your weekly content hour',
        body: 'Once a week: plan the week with the content plan prompt, draft hooks and captions, write scripts, schedule. One hour, done. The rest of the week you live the life you are posting.',
      },
      {
        title: 'Keyword DMs',
        body: 'A comment keyword ("comment GLOW") sends a link automatically and starts a conversation you can take over. Set up one keyword with ManyChat this week and tie it to something you give away for free.',
      },
    ],
    actions: [
      'Save your brand profile and voice rules in your AI tool',
      'Run the content plan prompt for next week',
      'Draft 7 captions and 3 reel scripts with AI, then edit them into your voice',
      'Set up one comment keyword DM automation',
      'Do your first weekly content hour',
    ],
  },
  {
    n: 6,
    part: 'The building',
    title: 'The Vacation Life',
    focus: 'Receiving, first offer, pricing, brand deals, working on her own schedule.',
    walkAway: 'Your first offer or media kit',
    callDate: '2027-02-08',
    recording: '',
    lessons: [
      {
        title: 'The universe is your sugar daddy',
        body: 'This is a mindset, not a promise. You let yourself be paid, supported and gifted, and you build the systems that make it repeatable. Receiving is a skill. You practise it like one.',
      },
      {
        title: 'Your first offer',
        body: 'Your first offer is small and specific: a guide, a session, a template, a stay for content. Price it so a yes is easy and you still feel respected. Know your worth. Then charge it.',
      },
      {
        title: 'Your own schedule',
        body: 'The vacation life is not doing nothing. It is deciding when you work. Block your content hour, your outreach hour, and your off days, and protect them like a booking.',
      },
    ],
    actions: [
      'Decide your first offer or build your media kit',
      'Set your price and say it out loud 10 times',
      'Pitch 5 brands from your outreach tracker',
      'Block your working hours for the next 4 weeks',
      'Record your week 6 testimonial',
    ],
  },
];

// ---------------------------------------------------------------------------
// 90-day roadmap: what to do each week from day 1 to day 90
// ---------------------------------------------------------------------------
export const roadmap: { week: number; theme: string; tasks: string[] }[] = [
  { week: 1, theme: 'Become her', tasks: ['Morning routine 5 of 7 days', 'Non-negotiables written', 'Vision page written', 'Introduce yourself in the group'] },
  { week: 2, theme: 'Vision and receiving', tasks: ['2027 vision written in the present tense', '10 affirmations recorded', 'Morning audio daily', 'Evening subliminal 4 nights'] },
  { week: 3, theme: 'Brand foundations', tasks: ['My brand filled in', 'Niche and positioning chosen', 'Bio, name and highlights updated', '30 content ideas saved', '3 posts published'] },
  { week: 4, theme: 'Content engine', tasks: ['20 hooks written', '10 posts filmed', '2 weeks scheduled', 'Daily face-to-camera story'] },
  { week: 5, theme: 'AI system', tasks: ['AI tool set up with your voice', 'Content plan for the week', 'Keyword DM automation live', 'First weekly content hour done'] },
  { week: 6, theme: 'First offer', tasks: ['First offer or media kit done', 'Price decided', '5 brands pitched', 'Week 6 testimonial recorded'] },
  { week: 7, theme: 'Rhythm', tasks: ['Post to your rhythm all week', 'Weekly content hour', '5 new brands added to your tracker', 'Follow-ups sent on time'] },
  { week: 8, theme: 'Showing up', tasks: ['One talking reel', 'One carousel that teaches', 'Reply to every comment for 7 days', '5 pitches sent'] },
  { week: 9, theme: 'Review and refine', tasks: ['Find your 3 best posts and why they worked', 'Make 3 more posts in that format', 'Update your bio if your niche has sharpened', '5 pitches sent'] },
  { week: 10, theme: 'Selling with ease', tasks: ['Talk about your offer in stories 3 days this week', 'Share one result or win publicly', 'Ask for the sale once', 'Follow-ups sent on time'] },
  { week: 11, theme: 'Deals', tasks: ['Negotiate one gifted collab into a paid one', 'Update your media kit with new numbers', '5 pitches sent', 'Content day: shoot 2 weeks of photos'] },
  { week: 12, theme: 'Systems', tasks: ['Batch next month\'s content plan', 'Refresh your AI prompts with what worked', 'Clear your outreach tracker', 'Morning routine 7 of 7 days'] },
  { week: 13, theme: 'Day 90', tasks: ['Write your day 90 reflection in the workbook', 'Compare your profile with day 1', 'Set your next 90-day vision', 'Celebrate. Then raise your standards.'] },
];

// ---------------------------------------------------------------------------
// Daily practices (home screen)
// ---------------------------------------------------------------------------
export const defaultMorningRoutine = [
  'Water and sunlight before my phone',
  'Move my body for 20 minutes',
  'Morning ritual audio',
  'Affirmations in the mirror',
  'Get ready like she would',
];

export const confidenceRitual = [
  'Stand tall, shoulders back, for one full minute',
  'Look yourself in the eye in the mirror and say your three affirmations out loud',
  'Say your price out loud, once, without softening it',
  'Name one thing you did yesterday that she would be proud of',
  'Decide the one brave thing you will do today',
];

export const affirmations = [
  'I am already her.',
  'I receive with ease.',
  'My brand pays for my life.',
  'I am allowed to be seen.',
  'I know my worth. Then I charge it.',
  'Money, brands and opportunities find me.',
  'I keep my standards on the days I do not feel like it.',
  'My life feels like a vacation and I still get paid.',
];

// ---------------------------------------------------------------------------
// Workbook: reflection prompts, saved on her device
// ---------------------------------------------------------------------------
export const workbook: { section: string; prompts: { id: string; q: string }[] }[] = [
  {
    section: 'Week 1 · Become Her',
    prompts: [
      { id: 'w1-her', q: 'Describe her. How does she wake up, what does she wear, where does she live, how does she earn?' },
      { id: 'w1-standards', q: 'What will she no longer tolerate? Write her non-negotiables.' },
      { id: 'w1-gap', q: 'What is the biggest difference between how you live today and how she lives?' },
    ],
  },
  {
    section: 'Week 2 · Your 2027 vision',
    prompts: [
      { id: 'w2-vision', q: 'Write December 31, 2027, in the present tense, as if it has already happened.' },
      { id: 'w2-affirm', q: 'Your 10 affirmations.' },
      { id: 'w2-receive', q: 'Where do you refuse to receive? Compliments, help, money, rest.' },
    ],
  },
  {
    section: 'Week 3 · Brand from zero',
    prompts: [
      { id: 'w3-position', q: 'Your positioning sentence: I help [who] [do what] so they can [result].' },
      { id: 'w3-pillars', q: 'Your 3 to 4 content pillars, and why each one matters to her.' },
      { id: 'w3-ideas', q: 'Your 30 content ideas.' },
    ],
  },
  {
    section: 'Week 4 · Content that grows',
    prompts: [
      { id: 'w4-hooks', q: 'Your 20 hooks.' },
      { id: 'w4-rhythm', q: 'Your posting rhythm, the one you can keep on a bad week.' },
    ],
  },
  {
    section: 'Week 5 · The AI Goddess System',
    prompts: [
      { id: 'w5-voice', q: 'Your voice rules: words you use, words you never use, how you sound.' },
      { id: 'w5-hour', q: 'When is your weekly content hour, and what happens in it?' },
    ],
  },
  {
    section: 'Week 6 · The Vacation Life',
    prompts: [
      { id: 'w6-offer', q: 'Your first offer: what it is, who it is for, what it costs.' },
      { id: 'w6-schedule', q: 'Your ideal week. When you work, when you create, when you are off.' },
      { id: 'w6-win', q: 'What changed in these 6 weeks? This becomes your testimonial.' },
    ],
  },
  {
    section: 'Day 90',
    prompts: [
      { id: 'd90-reflect', q: 'Who were you on day 1, and who are you now?' },
      { id: 'd90-next', q: 'Your next 90 days.' },
    ],
  },
];

// ---------------------------------------------------------------------------
// AI prompt library. {{tokens}} are filled from "My brand".
// ---------------------------------------------------------------------------
export const brandFields: { id: string; label: string; placeholder: string; long?: boolean }[] = [
  { id: 'name', label: 'Your name', placeholder: 'Sofia' },
  { id: 'handle', label: 'Instagram handle', placeholder: '@sofia.becoming' },
  { id: 'story', label: 'Your story in one line', placeholder: 'From a 9-to-5 in Bucharest to a slow life in Bali, built online' },
  { id: 'niche', label: 'Your niche', placeholder: 'slow living and wellness in Bali' },
  { id: 'audience', label: 'Who you speak to', placeholder: 'women in their 20s who want a softer, richer life' },
  { id: 'positioning', label: 'Your positioning', placeholder: 'I am the slow-living creator for women who want a beautiful life, without hustling for it' },
  { id: 'pillars', label: 'Content pillars', placeholder: 'morning rituals, travel, self-image, building my brand' },
  { id: 'voice', label: 'How you sound', placeholder: 'calm, direct, warm, a little cheeky' },
  { id: 'aesthetic', label: 'Your aesthetic', placeholder: 'Soft, golden, slow. Cream, sand and terracotta. Golden hour' },
  { id: 'bio', label: 'Your bio', placeholder: 'Slow living and soft wellness in Bali', long: true },
  { id: 'offer', label: 'Your offer (if you have one)', placeholder: 'a 30-day morning ritual guide' },
];

export type PromptItem = {
  id: string;
  category: string;
  title: string;
  use: string;
  prompt: string;
  tier?: Tier; // minimum tier, default rising
};

export const prompts: PromptItem[] = [
  {
    id: 'voice',
    category: 'Set-up',
    title: 'Teach the AI your voice',
    use: 'Run this once at the start of every new chat.',
    prompt:
      'You are my content assistant. I am {{name}} ({{handle}}). My niche is {{niche}}. I speak to {{audience}}. My content pillars are {{pillars}}. I sound {{voice}}.\n\nRules: write in my voice, keep sentences short, no exclamation marks, no clichés like "journey" or "vibes", no hashtags unless I ask. Always give me options, not one answer. Reply "ready" when you understand.',
  },
  {
    id: 'niche',
    category: 'Brand',
    title: 'Sharpen your niche',
    use: 'Week 3. Find the angle only you can own.',
    prompt:
      'Here is my life and what I love: {{niche}}. I want to speak to {{audience}}.\n\nGive me 5 niche angles that combine what I live with what she wants. For each: one positioning sentence ("I help ... so they can ..."), the content she would save, and how this niche can earn through brand deals and a first offer.',
  },
  {
    id: 'bio',
    category: 'Brand',
    title: 'Write 10 bios',
    use: 'Week 3. Under 150 characters, three jobs: who, for whom, what next.',
    prompt:
      'Write 10 Instagram bios for {{handle}}. Niche: {{niche}}. Audience: {{audience}}. Voice: {{voice}}.\n\nEach bio must say who I am, who it is for, and what to do next (follow, download, DM a keyword). Under 150 characters. Max one emoji.',
  },
  {
    id: 'ideas',
    category: 'Content',
    title: '30 content ideas',
    use: 'Week 3. Ten per pillar, sorted by format.',
    prompt:
      'My content pillars are {{pillars}}. My audience is {{audience}}.\n\nGive me 30 content ideas, spread across my pillars. For each idea: the format (reel, carousel, story, talking reel), the hook, and one sentence on why she would save or share it.',
  },
  {
    id: 'hooks',
    category: 'Content',
    title: '20 scroll-stopping hooks',
    use: 'Week 4. The first second decides everything.',
    prompt:
      'Write 20 hooks for reels in my niche: {{niche}}, for {{audience}}.\n\nMix these types: a bold statement, a "nobody tells you" secret, a before and after, a mistake, a "how I", and a question. Max 12 words each. Lowercase is fine. Mark your top 3.',
  },
  {
    id: 'script',
    category: 'Content',
    title: '15-second reel script',
    use: 'Week 4. Turn one hook into a shot-by-shot script.',
    prompt:
      'Turn this hook into a 15-second reel script: "[paste hook]".\n\nFormat: 0 to 3s (hook on screen + shot), 3 to 10s (the value or the story), 10 to 13s (the turn), 13 to 15s (call to action). Suggest the shots I can film on my phone in my real life. Niche: {{niche}}.',
  },
  {
    id: 'carousel',
    category: 'Content',
    title: 'Carousel that teaches',
    use: 'Week 4. Carousels build trust and get saved.',
    prompt:
      'Write a 7-slide carousel on "[topic]" for {{audience}}. Slide 1 is the hook, slides 2 to 6 teach one idea each in under 25 words, slide 7 is the call to action for {{handle}}. Then write the caption in my voice ({{voice}}).',
  },
  {
    id: 'captions',
    category: 'Content',
    title: 'Captions in your voice',
    use: 'Week 5. Paste three captions you love first.',
    prompt:
      'Here are 3 captions I wrote that sound like me:\n[paste 3 captions]\n\nNow write 5 captions for this post: "[describe the post]". Match my voice ({{voice}}). Open with a strong first line, keep it under 120 words, end with one question or one call to action.',
  },
  {
    id: 'plan',
    category: 'Planning',
    title: 'Your week of content',
    use: 'Week 5. Your weekly content hour starts here.',
    prompt:
      'Plan my content for next week. I post [number] times a week. Pillars: {{pillars}}. Audience: {{audience}}. This week I am [what is happening in my life this week].\n\nGive me a table: day, pillar, format, hook, shot list, caption idea, and story to post that day. Use my real week as the content.',
  },
  {
    id: 'month',
    category: 'Planning',
    title: '30-day content calendar',
    use: 'Week 12. Batch a whole month.',
    prompt:
      'Build a 30-day content calendar for {{handle}} in a table. Pillars: {{pillars}}. Include 4 posts a week, daily stories, one offer post a week for {{offer}}, and one content day to shoot photos. Columns: date, pillar, format, hook, notes.',
  },
  {
    id: 'dm',
    category: 'Automation',
    title: 'Keyword DM flow',
    use: 'Week 5. The message ManyChat sends when someone comments your keyword.',
    prompt:
      'I am setting up a comment keyword "[KEYWORD]" that sends a free [freebie] to people who comment. Write: the call to action line for the end of my reel, the automated DM (warm, short, with the link), and one follow-up question that starts a real conversation. Voice: {{voice}}.',
  },
  {
    id: 'offer',
    category: 'Selling',
    title: 'Shape your first offer',
    use: 'Week 6. Small, specific, easy to say yes to.',
    prompt:
      'My audience is {{audience}} and my niche is {{niche}}. Give me 5 first-offer ideas I could sell within 30 days (digital products, sessions, services). For each: what it is, the promise, a price range, and how I would sell it in stories without feeling salesy.',
  },
  {
    id: 'leads',
    category: 'Brand deals',
    title: 'AI lead finder',
    use: 'Brand Outreach System. Builds your list of 50 brands. Check every lead before you pitch.',
    tier: 'creator',
    prompt:
      'Find 50 brands in my niche ({{niche}}) that already work with creators: hotels, wellness, beauty, fashion and lifestyle brands that fit {{audience}}.\n\nFor each brand: name, category, location, why it fits me, proof it works with creators (a campaign or creator post), and its public partnership, PR or press contact (email or form, only if it is published on their site). Put it in a table. Do not invent contacts: write "check site" if you cannot find one.',
  },
  {
    id: 'personalise',
    category: 'Brand deals',
    title: 'Personalise a pitch',
    use: 'Brand Outreach System. Every pitch should feel written for them.',
    tier: 'creator',
    prompt:
      'Here is a brand: [brand name, website, what I know about them].\n\nI am {{name}} ({{handle}}), I create content about {{niche}} for {{audience}}. Write 3 personalised opening lines that prove I know the brand, then one sentence on the content idea I would make for them. Voice: {{voice}}. No flattery that could apply to any brand.',
  },
  {
    id: 'mediakit',
    category: 'Brand deals',
    title: 'Media kit copy',
    use: 'Week 6. Paste into your Canva media kit.',
    tier: 'creator',
    prompt:
      'Write the copy for my media kit. I am {{name}} ({{handle}}). Niche: {{niche}}. Audience: {{audience}}. My numbers: [followers, average reel views, audience location, age, gender].\n\nSections: about me (60 words), what I create, who my audience is, collaboration options (stay for content, reels, story sets, UGC), and a short call to action.',
  },
  {
    id: 'chart-brand',
    category: 'Astrology',
    title: 'My brand, from my chart',
    use: 'Add your birth details in My profile first. Your chart fills in by itself.',
    prompt:
      'My natal chart: {{chart}}.\nMy niche is {{niche}} and I speak to {{audience}}.\n\nRead my chart as a personal brand. Give me: my brand essence in one sentence (from my Sun), my aesthetic and first impression (from my Rising), my caption voice (from Mercury), my visual palette and how I receive money (from Venus), how I should post (from Mars), and the work I can be known for (from my Midheaven). Then give me 3 content pillars that fit both my chart and my niche.',
  },
  {
    id: 'chart-bio',
    category: 'Astrology',
    title: 'A bio written in the stars',
    use: 'Five bios that carry your big three.',
    prompt:
      'My natal chart: {{chart}}. I am {{name}} ({{handle}}), in {{niche}}, speaking to {{audience}}.\n\nWrite 5 Instagram bios, under 150 characters each, that carry the energy of my Sun, Moon and Rising without naming the signs. Each ends with a reason to tap my link. My offer: {{offer}}.',
  },
  {
    id: 'chart-calendar',
    category: 'Astrology',
    title: 'A month planned with the moon',
    use: 'Plan your next month around the new and full moon.',
    prompt:
      'My natal chart: {{chart}}. My niche: {{niche}}. My pillars: {{pillars}}.\n\nPlan 4 weeks of content around the moon. New moon week: plant and tease. Waxing week: build and teach. Full moon week: launch, celebrate, share results. Waning week: reflect, repurpose, rest. For each week give me 3 reel ideas with hooks and 1 story sequence, in my voice ({{voice}}).',
  },
  {
    id: 'chart-offer',
    category: 'Astrology',
    title: 'The offer my chart is made for',
    use: 'Week 6. Find the offer that feels like you.',
    tier: 'creator',
    prompt:
      'My natal chart: {{chart}}. My niche: {{niche}}. My audience: {{audience}}.\n\nSuggest 3 first offers (a guide, a service or a small program) that fit my Midheaven, my Sun and my Venus. For each: the name, who it is for, what she gets, a price range, and the one sentence I would use to sell it.',
  },
  {
    id: 'hooks-20',
    category: 'Content',
    title: '20 hooks for my niche',
    use: 'Any day you need a first line.',
    prompt:
      'Write 20 hooks for short videos in my niche: {{niche}}, for {{audience}}. Mix five types: becoming her, money, lifestyle, teaching and honest story. Each under 12 words, said in the first second. My voice: {{voice}}. No exclamation marks, no clichés.',
  },
  {
    id: 'repurpose',
    category: 'Content',
    title: 'One video, seven posts',
    use: 'After every reel that does well.',
    prompt:
      'Here is the script or caption of a reel that did well: [paste it].\n\nTurn it into: 1 carousel (slide by slide), 1 story sequence (5 frames), 2 new reel angles with hooks, 1 caption-only post, 1 question for my audience, and 1 short newsletter paragraph. Keep my voice: {{voice}}.',
  },
  {
    id: 'carousel',
    category: 'Content',
    title: 'A carousel that gets saved',
    use: 'Teaching posts people keep.',
    prompt:
      'Write a 7-slide carousel for {{audience}} about [topic]. Slide 1 is a hook that promises something specific. Slides 2 to 6 give one idea each, in under 20 words. Slide 7 asks her to save and follow. Then write the caption in my voice ({{voice}}).',
  },
  {
    id: 'comments',
    category: 'Content',
    title: 'Replies that start conversations',
    use: 'When the comments come in.',
    prompt:
      'Here are comments on my latest post: [paste them].\n\nWrite a warm reply to each that sounds like me ({{voice}}), answers properly, and ends with a question so the conversation keeps going. Flag any comment I could turn into a new video.',
  },
  {
    id: 'stories-week',
    category: 'Planning',
    title: 'A week of stories',
    use: 'Sunday, for the week ahead.',
    prompt:
      'Plan 7 days of Instagram stories for my account in {{niche}}. Each day: a theme, 4 to 6 frames, one interactive sticker (poll, quiz or question), and the one feeling I want her to leave with. One day softly mentions my offer: {{offer}}.',
  },
  {
    id: 'trend',
    category: 'Content',
    title: 'Make any trend mine',
    use: 'When you see a trend you like.',
    prompt:
      'This is a trend I saw: [describe the format or paste the audio name and idea].\n\nGive me 5 ways to use it for {{niche}} that still look like my brand. For each: what I film, the on-screen text and the caption opening.',
  },
];

// ---------------------------------------------------------------------------
// Brand Outreach System (Goddess Creator and Divine Inner Circle)
// ---------------------------------------------------------------------------
export const outreachStatuses = ['To pitch', 'Pitched', 'Followed up', 'In talks', 'Gifted', 'Paid deal', 'No'] as const;

// Follow-up rhythm: day 0, day 4, day 10.
export const followUpDays = [4, 10];

export const pitchTemplates: { id: string; title: string; subject?: string; body: string }[] = [
  {
    id: 'cold-email',
    title: 'Cold email',
    subject: '{{name}} x {{brand}}: content idea',
    body:
      'Hi {{contact}},\n\nI am {{name}}, I create content about {{niche}} on Instagram ({{handle}}). [one line that proves you know the brand].\n\nI would love to create [content idea] for {{brand}}. My audience is {{audience}}, and they are exactly the women who [why they would love the brand].\n\nI have attached my media kit. Would you be open to a quick chat about a collaboration?\n\nWarmly,\n{{name}}',
  },
  {
    id: 'warm-dm',
    title: 'Warm DM',
    body:
      'Hi {{brand}} team, I have loved [product or place] for a while, [one specific detail]. I create content about {{niche}} for {{audience}} and I have an idea for a reel that I think your audience would save. Who is the best person to send it to?',
  },
  {
    id: 'hotel',
    title: 'Hotel stay request',
    subject: 'Content stay request: {{name}} ({{handle}})',
    body:
      'Hi {{contact}},\n\nI am {{name}}, a content creator ({{handle}}) sharing {{niche}} with {{audience}}.\n\nI will be in [location] from [dates] and would love to create content at {{brand}}. In exchange for a [number]-night stay I would deliver [2 reels, 1 story set, 15 edited photos] with usage rights for your own channels.\n\nMy media kit is attached. Happy to share recent results from similar stays.\n\nWarmly,\n{{name}}',
  },
  {
    id: 'follow-up',
    title: 'Follow-up (day 4 and day 10)',
    subject: 'Re: {{name}} x {{brand}}',
    body:
      'Hi {{contact}}, just bringing this back to the top of your inbox. I still think [content idea] would land beautifully with your audience. Would it help if I sent over a quick concept first?\n\n{{name}}',
  },
  {
    id: 'upgrade',
    title: 'Gifted to paid upgrade',
    subject: 'What we created together, and what is next',
    body:
      'Hi {{contact}},\n\nThank you again for [the gift or stay]. The content did beautifully: [views, saves, DMs, clicks].\n\nI would love to keep creating with {{brand}}. For our next collaboration my rate is [rate] for [deliverables], including [usage period] of usage rights. Would you like me to put a proposal together?\n\nWarmly,\n{{name}}',
  },
];

export const negotiationScript = [
  { line: 'When they offer gifted only', say: '"I love that. For gifted collaborations I offer one story set. Reels and usage rights are part of my paid packages, starting at [rate]."' },
  { line: 'When they ask your rate', say: 'Say the number, then stop talking. "My rate for one reel with 30 days of usage is [rate]."' },
  { line: 'When they say the budget is lower', say: '"I can work with that budget for [smaller deliverable]. For the full package the rate stays the same."' },
  { line: 'Usage fees', say: '"If you would like to use the content in ads or on your own channels, usage is [percent] of the fee per month."' },
  { line: 'Longer partnerships', say: '"If we commit to three months, I can offer [small discount] and a content plan built around your launches."' },
];

// ---------------------------------------------------------------------------
// Bonus modules
// ---------------------------------------------------------------------------
export const aestheticModule: { title: string; points: string[] }[] = [
  { title: 'Find your aesthetic', points: ['Choose 3 to 5 colours and keep them in every frame', 'Make a mood board of 20 images you wish were yours', 'Write three words for how your page should feel'] },
  { title: 'Light', points: ['Golden hour: the hour after sunrise and before sunset', 'Window light: face the window, never stand with it behind you', 'Open shade on bright days', 'Avoid midday sun overhead and mixed warm and cool light'] },
  { title: 'Posing', points: ['Angle your body, not square to the camera', 'Give your hands a job: hair, coffee, a strap, a railing', 'Move between frames and shoot in burst', 'Look away, then back, for the caught-in-the-moment shot'] },
  { title: 'Composition', points: ['Leave negative space for text', 'Shoot the details: coffee, skin, outfits, rooms', 'Phone at chest height for a natural angle, lower to lengthen'] },
  { title: 'Self-shooting', points: ['Tripod plus timer, 10 seconds, burst mode', 'Film video and pull stills from it', 'A Bluetooth remote in your hand reads as a natural gesture'] },
  { title: 'Editing', points: ['One preset, used on everything', 'Lift shadows, keep skin warm, lower saturation slightly', 'AI tools only for clean-up, never to change your face'] },
];

export const shotList = [
  'Morning coffee, hands only',
  'Getting-ready mirror shot',
  'Walking away, looking back',
  'Outfit detail: shoes, bag, jewellery',
  'Laptop or journal at a beautiful table',
  'Room or view, no people',
  'Face to camera, natural smile',
  'Candid laugh, looking away',
  'Skincare or ritual close-up',
  'Golden hour silhouette',
  'Food from above',
  'Movement: spin, walk, hair flip',
];

export const confidenceModule: { title: string; body: string }[] = [
  { title: 'Self-image reset', body: 'Write the story you tell about yourself. Cross out every line she would not say. Rewrite it in her words and read it every morning in the mirror.' },
  { title: 'Presence', body: 'Posture, eye contact, a slower voice. Walk into every room as if you were expected. Practise it in the coffee shop before you practise it on camera.' },
  { title: 'Comparison and judgement', body: 'Old friends, family and strangers will watch you change. Some will comment. Your job is not to convince them. Your job is to keep posting.' },
  { title: 'Charging your worth', body: 'Say your price out loud without apologising. No "only", no "just", no explaining. Know your worth. Then charge it.' },
];

export const cameraChallenge = [
  'Day 1: a face-to-camera story, 5 seconds, no talking',
  'Day 2: a story where you say one sentence',
  'Day 3: a story telling them what you are doing today',
  'Day 4: three stories in a row, talking',
  'Day 5: a talking reel, 10 seconds, one tip',
  'Day 6: a talking reel, 20 seconds, your opinion',
  'Day 7: your first full talking reel. Post it.',
];

// ---------------------------------------------------------------------------
// Resources. Leave url empty until the file is uploaded.
// ---------------------------------------------------------------------------
export const resources: { group: string; items: { title: string; note: string; url: string; tier?: Tier }[] }[] = [
  {
    group: 'Audios',
    items: [
      { title: 'Goddess Morning Ritual', note: 'Affirmations for every morning', url: '' },
      { title: 'Evening subliminals', note: 'For sleep, 4 nights a week', url: '' },
    ],
  },
  {
    group: 'Workbook and roadmap',
    items: [
      { title: 'Goddess Creator workbook (PDF)', note: 'Print it, or fill it in here', url: '' },
      { title: '90-day brand roadmap (PDF)', note: 'The same roadmap as the Roadmap tab', url: '' },
    ],
  },
  {
    group: 'Bonus ebooks',
    items: [
      { title: 'The Hot Girl Sales Playbook', note: 'Selling without feeling salesy', url: '', tier: 'creator' },
      { title: 'Build From Zero', note: 'The foundations of a brand that pays', url: '', tier: 'creator' },
    ],
  },
  {
    group: 'Templates',
    items: [
      { title: 'Media kit (Canva)', note: 'Duplicate it and make it yours', url: '', tier: 'creator' },
      { title: 'Shot list template', note: 'For your content day', url: '' },
      { title: 'Content calendar', note: 'Plan a month in an hour', url: '' },
    ],
  },
];

// ---------------------------------------------------------------------------
// Sales page (/goddess-creator-program). Dates are Dubai time (+04:00).
// The page switches itself: waitlist before the cart opens, founding prices
// while doors are open, and "doors closed" once doors close (end of 2 January).
// ---------------------------------------------------------------------------
export const sales = {
  cartOpens: '2026-12-18T00:00:00+04:00',
  // Doors close at the end of 2 January (day 1 is 4 January), and every
  // seat is a founding seat.
  foundingEnds: '2027-01-03T00:00:00+04:00',
  cartCloses: '2027-01-03T00:00:00+04:00',
  fastActionEnds: '2026-12-22T00:00:00+04:00', // first 72 hours, Dec 18 to 21
  // Paste each Stan Store product link here. Blank falls back to your store.
  checkout: {
    rising: '',
    creator: '',
    inner: '',
  } as Record<Tier, string>,
  // Launch order (Dec 2026): the 1:1 opens first (cohort 1, 5 places, day 1 is
  // 4 January). The self-paced program launches mid-January. The live group
  // program has no price yet: waitlist only. status drives the page:
  // 'open' = apply, 'soon' = price shown + waitlist, 'later' = waitlist, no price.
  tiers: [
    {
      id: 'inner' as Tier,
      name: 'Divine Inner Circle',
      label: '1:1 with me · cohort 1',
      status: 'open' as const,
      founding: 1444,
      regular: 1444,
      plan: '',
      spots: '5 places',
      blurb: 'The program, one to one with me. Day 1 is 4 January.',
      term: 'One payment for the program one to one with me and the full 90-day roadmap. No monthly fees.',
      includes: [
        'The 12-module Goddess Creator course, in the app',
        'Three 45-minute 1:1 calls with me',
        'Your natal chart read as your brand blueprint',
        'Your 90-day content plan, built with me',
        'A personal profile audit',
        'My review of your first 10 brand pitches',
        'Weekday voice-note access for 6 weeks',
        'The workbook, the 90-day brand roadmap and the AI Goddess System prompts',
        'The Brand Outreach System',
        'The Goddess Aesthetic photo module and the Goddess Confidence Code',
        'Morning ritual and evening subliminal audios',
        'The Hot Girl Sales Playbook and Build From Zero ebooks',
        'A story feature on @allaia.power when your page is ready',
      ],
    },
    {
      id: 'rising' as Tier,
      name: 'Goddess Rising',
      label: 'Self-paced',
      status: 'soon' as const,
      launch: 'Launching mid-January',
      founding: 333,
      regular: 333,
      plan: '',
      spots: 'Mid-January',
      blurb: 'The whole program at your own pace.',
      term: 'One payment. The full course and the 90-day roadmap, at your own pace.',
      includes: [
        'The 12-module Goddess Creator course, in the app',
        'Your natal chart read as your brand blueprint',
        'The workbook and the 90-day brand roadmap',
        'The AI Goddess System prompts',
        'The Goddess Aesthetic photo module',
        'The Goddess Confidence Code',
        'Morning ritual and evening subliminal audios',
      ],
    },
    {
      id: 'creator' as Tier,
      name: 'Goddess Creator',
      label: 'Live group',
      status: 'later' as const,
      launch: 'Not launched yet',
      founding: 0,
      regular: 0,
      plan: '',
      spots: 'Waitlist',
      blurb: 'Live weeks with me in a small group. Coming later.',
      term: 'The group program is not open yet. Join the waitlist and you hear first, with the dates and the price.',
      includes: [
        'The 12-module Goddess Creator course, in the app',
        'Live group calls with me',
        'A private group chat',
        'A live review of your profile',
        'The Brand Outreach System',
      ],
    },
  ],
  valueStack: [
    ['6 live group calls with me', 1200],
    ['The Brand Outreach System', 497],
    ['90-day brand roadmap', 297],
    ['AI Goddess System: prompt library and templates', 297],
    ['Live profile review', 297],
    ['The Goddess Confidence Code', 197],
    ['The Goddess Aesthetic photo module', 197],
    ['Audio audit of your current brand', 97],
    ['Goddess Creator workbook', 97],
    ['Morning ritual and subliminal audios', 97],
  ] as [string, number][],
};
