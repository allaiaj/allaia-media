// Goddess Creator Program — the tools that turn the program into results.
// My results (a weekly check-in and her growth since day 1), her 30-day
// content plan, and her media kit with what to charge. All in Allaia's voice.

// ----------------------------------------------------------------- results
export const resultsIntro = {
  eyebrow: 'My results',
  title: 'Proof that it is',
  accent: 'working.',
  lead: 'Write down where you are starting, then check in every Sunday. In twelve weeks you will be able to see exactly how far she has come.',
};

export const resultsCheckinNote = 'Five minutes, every Sunday. Be honest. Small numbers are still proof.';

// ------------------------------------------------------------ content plan
export const planIntro = {
  eyebrow: 'Your content plan',
  title: 'Thirty days of',
  accent: 'showing up as her.',
  lead: 'A post for every day, made from your pillars and your niche. Post it, tick it, and watch the account become hers.',
};

// The week has a rhythm: teach, live, show your face, sell softly.
// 0 = Sunday. Each day of the week gets one kind of post.
export const planRhythm: Record<number, PostKind> = { 0: 'sell', 1: 'teach', 2: 'life', 3: 'face', 4: 'teach', 5: 'life', 6: 'face' };

export type PostKind = 'life' | 'teach' | 'face' | 'sell';

export const planKinds: Record<PostKind, { label: string; why: string }> = {
  life: { label: 'Live it', why: 'Show the life, so she can see herself in it.' },
  teach: { label: 'Teach it', why: 'Give something useful, so she saves it and comes back.' },
  face: { label: 'Be seen', why: 'Your face and your voice, so she trusts you.' },
  sell: { label: 'Invite', why: 'A soft invitation to work with you, buy, or join.' },
};

// {niche} is filled with her niche, or "your world" if she has not written it yet.
export const planIdeas: Record<PostKind, { format: string; idea: string; hook: string }[]> = {
  life: [
    { format: 'Reel', idea: 'A slow morning in your life, in 6 to 8 short clips. Coffee, light, skincare, the view.', hook: 'the morning routine that changed everything' },
    { format: 'Carousel', idea: 'Ten photos from your week that feel like her. No captions on the photos, the feeling does the work.', hook: 'a week in the life i manifested' },
    { format: 'Reel', idea: 'Get ready with me for something small: a coffee date, a walk, a dinner alone.', hook: 'get ready with me to take myself on a date' },
    { format: 'Story', idea: 'Three stories from your day as it happens. Ask a question sticker on the last one.', hook: 'come with me today' },
    { format: 'Reel', idea: 'Your evening wind-down: the candle, the journal, the phone going away.', hook: 'how i end every day now' },
    { format: 'Carousel', idea: 'What you eat in a day, styled beautifully. One line of why under each.', hook: 'what i eat in a day to feel like her' },
    { format: 'Reel', idea: 'A place you love in your city, filmed like a postcard. Say why it matters to you.', hook: 'my favourite place to become her' },
    { format: 'Reel', idea: 'Something that felt like being spoiled by the universe this week, and how it happened.', hook: 'the universe spoiled me again' },
  ],
  teach: [
    { format: 'Carousel', idea: 'Five things you wish you had known sooner about {niche}.', hook: '5 things nobody tells you about {niche}' },
    { format: 'Reel', idea: 'One mistake women make in {niche}, and what to do instead. Talk to camera, under 30 seconds.', hook: 'stop doing this if you want {niche} to work' },
    { format: 'Carousel', idea: 'Your step-by-step for one result in {niche}. Make it so clear she can do it today.', hook: 'how i do it, step by step' },
    { format: 'Reel', idea: 'Three tools, products or apps you use every week for {niche}, and why each one earns its place.', hook: '3 things i use every single week' },
    { format: 'Carousel', idea: 'Myth versus truth: five beliefs about {niche} that hold women back.', hook: 'the lies we were told about {niche}' },
    { format: 'Reel', idea: 'Answer the question you get asked most in your DMs, in under 45 seconds.', hook: 'you asked me this 100 times, so here it is' },
    { format: 'Carousel', idea: 'A checklist she can screenshot: your non-negotiables for {niche}.', hook: 'screenshot this' },
    { format: 'Reel', idea: 'A goddess affirmation for {niche}, said slowly to camera, with the text on screen.', hook: 'say this out loud every morning' },
  ],
  face: [
    { format: 'Reel', idea: 'Talk to camera: who you were a year ago, and who you are becoming. Keep it under 40 seconds.', hook: 'a year ago i would never have posted this' },
    { format: 'Story', idea: 'Introduce yourself again for everyone new: your name, where you are, what this page is for.', hook: 'hi, i am new here too, in a way' },
    { format: 'Reel', idea: 'Your honest opinion on something everyone in {niche} agrees with.', hook: 'unpopular opinion' },
    { format: 'Reel', idea: 'A belief you let go of to become her. Say it, then say the new one.', hook: 'the belief i had to let die' },
    { format: 'Carousel', idea: 'Then and now: a photo of you before and a photo of her, with three lines about what changed inside.', hook: 'she was always in me' },
    { format: 'Story', idea: 'A question box: ask me anything about {niche}. Answer five of them tomorrow.', hook: 'ask me anything' },
    { format: 'Reel', idea: 'Film yourself doing one thing that used to scare you. Say how it felt after.', hook: 'i did the thing i was scared of' },
    { format: 'Reel', idea: 'Three things about you that have nothing to do with {niche}. Let her know the whole woman.', hook: '3 things you do not know about me' },
  ],
  sell: [
    { format: 'Story', idea: 'Tell her what you are building or offering, in three stories. End with a link or a "DM me" sticker.', hook: 'something i have been working on' },
    { format: 'Reel', idea: 'A result someone got from your advice, or a win of your own, and how she can get it too.', hook: 'this is what happens when you do it' },
    { format: 'Carousel', idea: 'Who your offer is for, and who it is not for. Honest and warm.', hook: 'is this for you?' },
    { format: 'Story', idea: 'Behind the scenes of a brand collab or a gift you received, and how you got it.', hook: 'how i got this for free' },
    { format: 'Reel', idea: 'Invite her to comment a word to get your free guide or join your list.', hook: 'comment GODDESS and i will send it to you' },
    { format: 'Carousel', idea: 'Your favourite things this month, with links: the products you love and would buy again.', hook: 'everything i loved this month' },
  ],
};

export const planCaptionPrompt = `You are my content writer. Write an Instagram {format} caption for me.

Me: {name}, {handle}. My niche: {niche}. I speak to {audience}. My voice: {voice}.

The post: {idea}
Opening hook: "{hook}"

Write it in my voice, all lowercase, short lines, no hashtags in the body. End with one question that invites comments. Then give me 5 hashtags on a separate line, and 3 on-screen text options for the first second.`;

// ------------------------------------------------------- media kit & rates
export const kitIntro = {
  eyebrow: 'Media kit & rates',
  title: 'Know your',
  accent: 'worth.',
  lead: 'Put in your numbers and see what to charge. Then open your media kit, save it as a PDF, and attach it to every pitch.',
};

export const rateNotes = [
  'These are starting points, not rules. Brands with bigger budgets pay more, and your first deals can be a little lower.',
  'Always quote a price. If they say no budget, offer the gifted version once, then go back to paid.',
  'Usage rights (a brand running your video as an ad) cost extra: add 30 to 50% for every month they use it.',
  'Hotels: once your reel rate is over $500, ask for the stay plus a fee. Until then, a stay worth more than your reel rate is a fair trade.',
];

export const kitServices = ['1 Instagram reel', '3 Instagram stories', 'Reel + 3 stories package', 'UGC video (for their page, not yours)', 'Hotel or restaurant feature'];
