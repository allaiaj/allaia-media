// Goddess Creator Program — the course.
// Three separate parts: identity (understanding herself), goddess frequency
// (building the woman: habits, routines, receiving), personal brand (putting
// it out there). Parts 1 and 2 never mention her brand, posting or content.
// Twelve modules, one screen at a time. The beliefs behind the words are in
// docs/GODDESS-VOICE.md. Read that before you write or change a lesson.
// The course player (src/scripts/goddess-course.ts) shows whatever is here,
// so a lesson, a quiz or a prompt is edited in this file only.
//
// Voice: Allaia's. Sentence case, short sentences, no exclamation marks,
// none of the words in docs/STYLE-GUIDE.md.
//
// Step ids and journal ids are saved on her phone. Never rename one: it would
// lose her place or her answer. Add new ones instead.

type Base = { id: string; title: string; min?: number };
export type CourseStep =
  | (Base & { type: 'lesson'; body: string[]; key?: string })
  | (Base & { type: 'quiz'; intro: string; questions: { q: string; options: { label: string; to: string }[] }[]; results: Record<string, { title: string; body: string; next: string }> })
  | (Base & { type: 'check'; q: string; options: string[]; right: number; why: string })
  | (Base & { type: 'journal'; intro?: string; prompts: { id: string; q: string; hint?: string }[] })
  | (Base & { type: 'pick'; intro: string; max: number; options: string[] })
  | (Base & { type: 'compose'; intro: string; kind: 'purpose' | 'declaration'; lead: string; parts: { id: string; before: string; label: string; placeholder: string }[] })
  | (Base & { type: 'affirm'; text: string; note: string })
  | (Base & { type: 'rate'; intro: string; areas: { id: string; label: string; hint: string }[] })
  | (Base & { type: 'habits'; intro: string; groups: { title: string; slot: 'morning' | 'midday' | 'evening'; items: string[] }[] })
  | (Base & { type: 'brand-lesson'; school: string })
  | (Base & { type: 'brand-answer'; school: string })
  // Read from her natal chart: who she is, her rituals, or how she is seen.
  | (Base & { type: 'chart'; view: 'self' | 'rituals' | 'life' | 'look'; intro: string })
  | (Base & { type: 'do'; body: string; link?: { href: string; label: string }; tasks?: string[] });

export type CourseModule = { id: string; n: number; part: 1 | 2 | 3; title: string; promise: string; have: string; steps: CourseStep[] };

export const courseParts: { n: 1 | 2 | 3; title: string; line: string }[] = [
  { n: 1, title: 'Identity', line: 'Finding out who you are underneath the programming. Your inner voice, what lights you up, and what you are here for.' },
  { n: 2, title: 'Tapping into goddess frequency', line: 'Embodying your goddess, and staying on her path. Your words, your habits, your rituals, and a life you love.' },
  { n: 3, title: 'Personal brand', line: 'Putting it out there. A brand based on who you really are, and the systems that make it easy.' },
];

export const courseModules: CourseModule[] = [
  // ------------------------------------------------------------- PART 1
  {
    id: 'm1', n: 1, part: 1,
    title: 'What was never yours',
    promise: 'See what you were taught to want, so you can find out what you actually want.',
    have: 'You can tell the difference between what was handed to you and what is yours. That is where everything starts.',
    steps: [
      { id: 'm1-welcome', type: 'lesson', title: 'We start with you', min: 2, body: [
        'I believe the most important thing you can do with your life is live it authentically. So that is where we start. Before habits, before goals, before anyone sees anything.',
        'There are three parts. First we find out who you are. Then we design your days, so you can stay on her path. Then, and only then, we build your personal brand on top of that.',
        'I am not here to turn you into me. I am here to guide you back to the woman you are here to become.',
        'Take it one screen at a time. Press Next when you are ready and Back whenever you want. Everything you write saves by itself.',
      ], key: 'Not me. Not anyone you follow. You.' },
      { id: 'm1-program', type: 'lesson', title: 'It is all programming', min: 2, body: [
        'Most of us would say we live authentically. We are not lying to anyone. We are being real. But a lot of what feels like us was put there by someone else.',
        'Your family. Your childhood. Maybe your religion. Your oldest friends, your partner, your exes. The influencers you follow, the news, whatever you scrolled past this morning. All of it told you who to be and what to want.',
        'It does not feel like programming. It feels like your own opinion. That is why so few people ever question it.',
        'You do not have to blame anyone, and you do not have to throw it all away. Some of it you will keep. But you will keep it because you checked, not because it was there.',
      ], key: 'A lot of what you think you want was never yours.' },
      { id: 'm1-quiz', type: 'quiz', title: 'Which programming runs the loudest?', min: 2, intro: 'Five questions. Go with your first answer.', questions: [
        { q: 'Someone asks you for a favour you have no energy for.', options: [
          { label: 'I say yes and sort it out somehow', to: 'giver' }, { label: 'I say yes so they are not disappointed in me', to: 'good' },
          { label: 'I say yes, then make sure I do it perfectly', to: 'perfect' }, { label: 'I hope they ask someone else', to: 'hidden' } ] },
        { q: 'You have an idea you are excited about.', options: [
          { label: 'I plan it for months before I start', to: 'perfect' }, { label: 'I ask a few people if it is a good idea', to: 'good' },
          { label: 'I keep it to myself', to: 'hidden' }, { label: 'I will do it once everyone else is okay', to: 'giver' } ] },
        { q: 'Someone gives you a big compliment.', options: [
          { label: 'I give one straight back', to: 'giver' }, { label: 'I think of what I could have done better', to: 'perfect' },
          { label: 'I feel uncomfortable being looked at', to: 'hidden' }, { label: 'I feel relieved that they approve', to: 'good' } ] },
        { q: 'What stops you from going after what you want?', options: [
          { label: 'What people I know will think', to: 'good' }, { label: 'I do not feel ready yet', to: 'perfect' },
          { label: 'I have no time left for me', to: 'giver' }, { label: 'I do not like being seen', to: 'hidden' } ] },
        { q: 'What are you most tired of?', options: [
          { label: 'Looking after everyone', to: 'giver' }, { label: 'Being who they expect', to: 'good' },
          { label: 'Never feeling ready', to: 'perfect' }, { label: 'Feeling invisible', to: 'hidden' } ] },
      ], results: {
        giver: { title: 'The one who gives', body: 'You learned that love is something you earn by looking after people. So you are generous, warm and tired. Everyone gets the best of you, and you get what is left.', next: 'Your work here is receiving. You are allowed to be on your own list.' },
        good: { title: 'The good girl', body: 'You learned to read the room and become what it wanted. You are easy to love and hard to know. Your choices are often made for the people watching.', next: 'Your work here is choosing without asking first. Start small. Start today.' },
        perfect: { title: 'The one who is almost ready', body: 'You learned that mistakes cost you something. So you prepare, improve and wait. You have beautiful standards, and most of your best work has never been seen.', next: 'Your work here is finishing. Done and seen is worth more than perfect and hidden.' },
        hidden: { title: 'The hidden one', body: 'You learned that it was safer not to be noticed. You see everything and say very little. There is a whole woman in there that most people have never met.', next: 'Your work here is being seen, a little more every week, at your pace.' },
      } },
      { id: 'm1-story', type: 'lesson', title: 'Inspired, or programmed?', min: 2, body: [
        'Whatever your quiz said, it is not who you are. It is how you learned to be safe and loved. It made sense at the time.',
        'Now look at what you want. You see a woman with a beautiful life. Her hobbies, her home, her mornings. You feel something, and you decide you want that too.',
        'That can be inspiration. But if you take her life as your own without ever checking inside, without asking what your deepest desires are, it is still programming. It is just prettier.',
        'So here is the question we use from now on. If nobody could ever see it, and nobody would ever clap for it, would I still want it?',
      ], key: 'Inspiration shows you what is possible. Only you can say if it is yours.' },
      { id: 'm1-sources', type: 'pick', title: 'Where did yours come from?', min: 2, intro: 'Whose voice do you hear when you make a decision? Choose up to four. This is not about blame. It is about noticing.', max: 4, options: [
        'My mother', 'My father', 'My childhood', 'My religion', 'My culture', 'School', 'My oldest friends', 'My partner', 'An ex', 'My work', 'Social media', 'Influencers I follow', 'The news', 'What people my age are supposed to have',
      ] },
      { id: 'm1-check', type: 'check', title: 'A quick check', q: 'You see a woman online with a slow life by the sea, and you want it. What do you do first?', options: ['Start planning to move, because it felt so strong', 'Ask yourself if you would still want it if nobody could see it', 'Tell yourself it is not for someone like you'], right: 1, why: 'The feeling is worth listening to. It might be your path, or it might be a very good video. You only find out by checking inside.' },
      { id: 'm1-journal', type: 'journal', title: 'Yours, or handed to you?', min: 10, intro: 'Be honest. Allaia can read this so she can help you, and nobody else can. Go gently, and if something feels too heavy to hold alone, stop there and talk to someone you trust or a professional.', prompts: [
        { id: 'c-m1-story', q: 'What have you been telling yourself about who you are?', hint: 'I am not the kind of woman who. I always. I never.' },
        { id: 'c-m1-handed', q: 'What do you want, or believe, that might not be yours? Who did it come from?', hint: 'The job, the timeline, the body, the kind of love, the idea of a perfect life.' },
        { id: 'w1-gap', q: 'What is the biggest difference between how you live today and how you want to live?' },
        { id: 'c-m1-leave', q: 'What are you leaving in 2026?', hint: 'A belief that was never yours, a habit, a way of speaking to yourself, a yes you keep giving.' },
      ] },
      { id: 'm1-affirm', type: 'affirm', title: 'Say it out loud', text: 'I am allowed to want what I actually want.', note: 'Stand in front of a mirror if you can. Say it three times, slowly.' },
    ],
  },
  {
    id: 'voice', n: 2, part: 1,
    title: 'Your inner voice',
    promise: 'Get quiet enough to hear yourself, underneath everyone else.',
    have: 'You know how to get quiet, and what your own voice sounds like when you do.',
    steps: [
      { id: 'v-lesson', type: 'lesson', title: 'It is there. It is just quiet.', min: 2, body: [
        'You have an inner voice that knows what you want to do in this life, what you are here for, and what your path is.',
        'I will be honest with you. It is hard to find. The programming is loud, and it has had years of practice.',
        'And when you start to hear yourself, you will doubt it. Is this really me? Am I making this up? That is normal. It does not mean you are doing it wrong. It means you are finally listening.',
      ], key: 'Doubt is part of it. Keep listening.' },
      { id: 'v-quiet', type: 'lesson', title: 'Turn the noise down', min: 2, body: [
        'This is why wellness is such an important part of this program. It is not about looking good. It is how you connect to yourself.',
        'You connect so deeply that every distraction becomes background noise, and your inner voice becomes so loud you cannot ignore it anymore.',
        'What helps me is meditation, yoga, working out, journaling, and time away from my phone. I stop consuming. I create, or I am silent, and I watch my thoughts without chasing them. That is all meditation is.',
        'There are many ways. You only need the one that makes you feel like you are home.',
      ], key: 'Stop consuming. Start listening.' },
      { id: 'v-pick', type: 'pick', title: 'How will you get quiet this week?', min: 1, intro: 'Choose up to three. Pick what you are curious about, not what looks good.', max: 3, options: [
        'Meditation', 'Yoga', 'Working out', 'Journaling', 'A walk with no headphones', 'A day off social media', 'A morning without my phone', 'Sitting in silence', 'Being in nature', 'Swimming or a long bath', 'Drawing, painting or making something', 'Dancing alone', 'Prayer', 'Breathwork', 'A solo date',
      ] },
      { id: 'v-do', type: 'do', title: 'One quiet hour', min: 1, body: 'Before you go on, take one hour with nothing coming in. No phone, no music, no podcast. Sit, walk, stretch or stare at the ceiling. The first twenty minutes might be uncomfortable. Stay. Then come back and write down what came up.', tasks: ['I put my phone in another room', 'I stayed for the whole hour'] },
      { id: 'v-journal', type: 'journal', title: 'What did you hear?', min: 10, intro: 'Write fast and do not fix it. Your first answer is usually yours. The second one is usually polite.', prompts: [
        { id: 'c-v-heard', q: 'What came up when it was quiet?' },
        { id: 'c-v-know', q: 'What do you already know, but keep asking other people about?' },
        { id: 'c-v-desire', q: 'What do you want so deeply that you have never said it out loud?' },
        { id: 'c-v-doubt', q: 'When you doubt yourself, whose voice does it sound like?' },
      ] },
      { id: 'v-check', type: 'check', title: 'A quick check', q: 'You wrote something down, and now you are thinking: is this really me? What does that mean?', options: ['That it was not your inner voice', 'That you should ask a friend what she thinks', 'Nothing bad. Doubt is normal, so you stay with it and listen again tomorrow'], right: 2, why: 'Second guessing yourself is part of learning to hear yourself. What is really yours keeps coming back, even on the days you ignore it.' },
      { id: 'v-affirm', type: 'affirm', title: 'Say it out loud', text: 'I hear myself clearly, and I trust what I hear.', note: 'Close your eyes for this one. Three times, slowly.' },
    ],
  },
  {
    id: 'm2', n: 3, part: 1,
    title: 'What lights you up',
    promise: 'Find what gives you energy from within, because your whole life gets built around it.',
    have: 'You know what lights you up, what drains you, and where your strengths are.',
    steps: [
      { id: 'm2-lesson', type: 'lesson', title: 'Follow the energy', min: 2, body: [
        'Now that you can hear yourself, we ask better questions. Not what should I do. What lights me up from within?',
        'There are things that make you lose track of time. Things you did as a little girl, before anyone told you what was useful. Things people thank you for that feel like nothing to you.',
        'That is information about who you are. When you know it, you know how to structure your days, what to say no to, and what to build your life around.',
        'I can work eight to ten hours on what I love and it never feels like work. That is not discipline. That is knowing it is my purpose.',
      ], key: 'When it is yours, it does not feel like work.' },
      { id: 'm2-pick', type: 'pick', title: 'What makes you feel most alive?', min: 2, intro: 'Choose up to five. Not what is trending, and not what looks good. What you actually love.', max: 5, options: [
        'Travelling somewhere new', 'Being by the sea', 'Moving my body', 'Lifting heavy weights', 'Martial arts', 'Dancing', 'Dressing up', 'Beauty and skincare', 'Making a home beautiful', 'Cooking for people',
        'Deep conversations', 'Helping someone heal', 'Teaching what I know', 'Writing', 'Taking photos and video', 'Building something of my own', 'Money and business', 'Spirituality and astrology',
        'Nature and animals', 'Music', 'Art and design', 'Being with children', 'Learning and reading', 'Hosting and bringing people together', 'Quiet time alone', 'Being on stage',
      ] },
      { id: 'm2-quiz', type: 'quiz', title: 'What is your natural gift?', min: 2, intro: 'Four questions about how you already are with people.', questions: [
        { q: 'A friend calls you in the middle of a hard week. You', options: [
          { label: 'Listen until she feels lighter', to: 'healer' }, { label: 'Give her a plan', to: 'builder' }, { label: 'Explain what you learned when it happened to you', to: 'teacher' }, { label: 'Get her dressed and take her out', to: 'muse' } ] },
        { q: 'People often tell you', options: [
          { label: 'You make everything look beautiful', to: 'muse' }, { label: 'You explain things so well', to: 'teacher' }, { label: 'I feel calm around you', to: 'healer' }, { label: 'I do not know how you get so much done', to: 'builder' } ] },
        { q: 'A perfect free day is', options: [
          { label: 'Starting something new', to: 'builder' }, { label: 'Slow, quiet, by the water', to: 'healer' }, { label: 'A beautiful place and a great outfit', to: 'muse' }, { label: 'Reading and going deep on one subject', to: 'teacher' } ] },
        { q: 'You feel proudest when', options: [
          { label: 'Someone understands something because of me', to: 'teacher' }, { label: 'Someone feels better because of me', to: 'healer' }, { label: 'Something exists because of me', to: 'builder' }, { label: 'Someone feels inspired by how I live', to: 'muse' } ] },
      ], results: {
        healer: { title: 'The healer', body: 'People exhale around you. Your gift is making others feel safe enough to be honest. Your presence does more than your advice.', next: 'Your days need softness and space. Protect your energy first, then give.' },
        muse: { title: 'The muse', body: 'You turn ordinary life into something people want to step into. Your gift is beauty, taste and showing what is possible.', next: 'Your days need beauty and movement. It is not extra. It is what keeps you alive.' },
        teacher: { title: 'The teacher', body: 'You take what was hard for you and make it simple for someone else. Your gift is clarity.', next: 'Your days need quiet time to learn and think. Put it in your calendar like a meeting.' },
        builder: { title: 'The builder', body: 'You see how things could be, and then you make them. Your gift is turning an idea into something real.', next: 'Your days need focus and freedom. Choose one thing to build, and let the others wait.' },
      } },
      { id: 'm2-astro', type: 'lesson', title: 'Why astrology?', min: 2, body: [
        'You might be wondering why there is astrology in here. Because your natal chart is the blueprint of your soul’s mission.',
        'It holds your strengths and your weaknesses. How you deal with people, with the world, with your goals, and with conflict.',
        'Most of us beat ourselves up. Why am I not like this? Why am I not like her? But you are a unique soul. You have your own strengths, your own weaknesses, and your own way of moving through the world.',
        'When you know that about yourself, you stop fighting it. You start to accept yourself, and then you embrace it. That is why we look at your chart. Not to put you in a box. To let you out of one.',
      ], key: 'You were never meant to be like her. You were meant to be you.' },
      { id: 'm2-chart', type: 'chart', view: 'self', title: 'What your chart says about you', min: 5, intro: 'This is the sky at the moment you were born, and what it says about you. Read it with kindness, the weak spots too. If a line does not feel true, trust yourself first.' },
      { id: 'm2-journal', type: 'journal', title: 'Go a little deeper', min: 10, prompts: [
        { id: 'c-m2-girl', q: 'What did you love as a little girl, before you cared what anyone thought?' },
        { id: 'c-m2-time', q: 'When do you lose track of time?' },
        { id: 'c-m2-drain', q: 'What drains you, even if you are good at it?' },
        { id: 'c-m2-accept', q: 'What have you been beating yourself up for that is simply how you are made?' },
        { id: 'c-m2-chart', q: 'What did your quiz and your chart get right? What did they get wrong?', hint: 'Strengths you recognise. Weak spots you already know about. You have the last word.' },
      ] },
      { id: 'm2-do', type: 'do', title: 'One hour for you this week', min: 1, body: 'Take one thing from your list and give it a full hour this week. No reason, no result. Just to remember how it feels.', tasks: ['I chose what I will do', 'It is in my calendar'] },
      { id: 'm2-affirm', type: 'affirm', title: 'Say it out loud', text: 'What I love is leading me somewhere.', note: 'Three times. Let the third one be the slowest.' },
    ],
  },
  {
    id: 'm3', n: 4, part: 1,
    title: 'Your purpose',
    promise: 'Put into one sentence what you are here for.',
    have: 'You have your values, and one sentence that says what you are here for.',
    steps: [
      { id: 'm3-lesson', type: 'lesson', title: 'What you are here for', min: 2, body: [
        'Purpose sounds like something you find on a mountain. Most of the time it is already in your life, and you have been calling it something smaller.',
        'You are not choosing it from a list, and you are not borrowing it from someone who looks happy. You are listening for it. It sits where three things meet: what lights you up, what you have lived through, and who you feel called to help.',
        'It does not have to be big. It has to come from the heart. And it is allowed to grow with you.',
      ], key: 'What lights you up, what you have lived, who you want to help.' },
      { id: 'm3-values', type: 'pick', title: 'What do you stand for?', min: 3, intro: 'Choose the five you would keep if you lost everything else. Yours, not the ones you were raised to say. These will make your decisions for you.', max: 5, options: [
        'Freedom', 'Beauty', 'Peace', 'Love', 'Honesty', 'Family', 'Faith', 'Growth', 'Adventure', 'Health', 'Abundance', 'Loyalty', 'Creativity', 'Sovereignty', 'Independence', 'Softness', 'Courage', 'Discipline', 'Joy', 'Wisdom', 'Generosity', 'Respect', 'Sisterhood', 'Excellence', 'Presence',
      ] },
      { id: 'm3-journal', type: 'journal', title: 'Look at what you have lived', min: 10, prompts: [
        { id: 'c-m3-lived', q: 'What have you been through that taught you something other women need?' },
        { id: 'c-m3-her', q: 'Who do you feel called to help? Describe her.' },
        { id: 'c-m3-feel', q: 'How do you want people to feel after spending time with you?' },
      ] },
      { id: 'm3-purpose', type: 'compose', title: 'Your purpose in one sentence', min: 5, kind: 'purpose', intro: 'Fill in the three lines. Do not try to make it impressive. Make it yours.', lead: 'My purpose', parts: [
        { id: 'c-purpose-what', before: 'I am here to', label: 'I am here to', placeholder: 'show women a softer way to live' },
        { id: 'c-purpose-who', before: 'for', label: 'For whom', placeholder: 'women who are tired of proving themselves' },
        { id: 'c-purpose-so', before: 'so that', label: 'So that', placeholder: 'they can feel at home in their own life' },
      ] },
      { id: 'm3-check', type: 'check', title: 'A quick check', q: 'You are offered something that pays well and goes against two of your five values. What does the woman with a purpose do?', options: ['Takes it, because money is money', 'Asks five people what they would do', 'Says no, and trusts there is something better aligned'], right: 2, why: 'Your values are only values when they cost you something. Every no like this makes the next yes clearer.' },
      { id: 'm3-affirm', type: 'affirm', title: 'Say it out loud', text: 'My life has a direction, and I trust it.', note: 'Read your purpose sentence once first. Then say this three times.' },
    ],
  },
  // ------------------------------------------------------------- PART 2
  {
    id: 'm4', n: 5, part: 2,
    title: 'The goddess in you',
    promise: 'Decide who you are in 2027. There is no blueprint.',
    have: 'You know who she is, what she stands for, and what she will never shrink for.',
    steps: [
      { id: 'm4-frequency', type: 'lesson', title: 'The harder part', min: 2, body: [
        'Finding out who you are is one thing. Staying on that path is the harder part.',
        'Life will pull you in different directions. When that happens, you lose your purpose a little at a time, and you do not notice until you feel far away from yourself.',
        'Goddess frequency is what keeps you close. It is the state you live in when how you think, how you speak to yourself and how you spend your day all match the woman you are.',
        'You do not wait for it like a mood. You build it, with habits, routines and rituals that are yours. That is what this whole part is for.',
      ], key: 'Knowing who you are is the start. Living as her is the work.' },
      { id: 'm4-goddess', type: 'lesson', title: 'There is no blueprint for a goddess', min: 2, body: [
        'I call it goddess for a reason. Athena is wisdom. Aphrodite is love and beauty. Lakshmi is abundance. Kali is destruction, the one who ends what needs to end.',
        'They have nothing in common on the surface. No shared look, no list of qualities you need before you are allowed in.',
        'What they share is that they are sovereign. They own themselves. Nobody dictates who they are or what they do. They are strong, they are resilient, and they believe in themselves completely.',
        'Your chart is the only blueprint in here, and it belongs to you alone. So I will not tell you who to be. If there are rules, there are only three. Be consistent. Be authentic. Never shrink for anyone.',
      ], key: 'You are sovereign. You own yourself.' },
      { id: 'm4-which', type: 'pick', title: 'Who do you feel close to right now?', min: 1, intro: 'Choose one or two. It can change with every season of your life.', max: 2, options: [
        'Athena: wisdom', 'Aphrodite: love and beauty', 'Lakshmi: abundance', 'Kali: ending what needs to end', 'Artemis: independence', 'Persephone: transformation', 'Isis: devotion and magic', 'None of them. I am my own',
      ] },
      { id: 'm4-lesson', type: 'lesson', title: 'She is already in you', min: 2, body: [
        'The goddess is not a future version of you. She is in you now, underneath everything you were told to be.',
        'So you do not wait for the life to arrive before you behave like the woman who has it. You decide, you act as her, and the evidence follows.',
        'You will keep evolving. She is not a finish line. But you need to know her well enough to recognise her, so now we put her on paper.',
      ], key: 'You are not becoming someone else. You are embodying who you are.' },
      { id: 'm4-manifest', type: 'lesson', title: 'Manifestation starts in your mouth', min: 2, body: [
        'Words are powerful. What you say about yourself, again and again, becomes what you believe. What you believe decides how you act, what you ask for, and what you let in.',
        'So we speak about the life as if it is already ours. In affirmations, in scripting, in the way you answer when someone asks how you are.',
        'And then you live like the woman who has it. That is what embodying your goddess means. You say it, you feel it in your body, and you act as her today.',
      ], key: 'Speak about yourself like someone you love.' },
      { id: 'm4-her', type: 'journal', title: 'Describe her', min: 10, intro: 'Write in the present tense, as if you are watching her live her day. If a detail comes from someone you follow, ask if it is yours before you keep it.', prompts: [
        { id: 'w1-her', q: 'Describe her. How does she wake up, what does she wear, where does she live, how does she earn?' },
        { id: 'c-m4-room', q: 'How does she walk into a room? How does she speak?' },
        { id: 'w1-standards', q: 'What will she no longer tolerate? Write her non-negotiables.' },
        { id: 'c-m4-shrink', q: 'Where do you still shrink, and for whom?' },
      ] },
      { id: 'm4-vision', type: 'journal', title: 'December 31, 2027', min: 10, intro: 'This is scripting. Write it as if it is done, and let yourself feel it while you write.', prompts: [
        { id: 'w2-vision', q: 'Write December 31, 2027, in the present tense, as if it has already happened.', hint: 'Where are you, who is with you, what are you proud of, what does your bank account feel like, what are you no longer worried about.' },
      ] },
      { id: 'm4-goals', type: 'do', title: 'Your goals for 2027', min: 10, body: 'You just wrote your December 31. Now turn it into a list you can live by. For every goal, ask: if nobody could ever see it, would I still want it? If the answer is no, it was never yours, so leave it out. Give the ones that stay a month and one small first step.', link: { href: '#my-2027', label: 'Open my goals' }, tasks: ['Every goal is truly mine', 'My three most important goals have a first step'] },
      { id: 'm4-board', type: 'do', title: 'Make your vision board', min: 10, body: 'You wrote her. Now let yourself see her. Choose photos of the life you described: where she wakes up, how she dresses, who she loves, how she feels. If a picture is there because it looks good on someone else, leave it out. Your board stays on your home screen, so you see her every day.', link: { href: '#board', label: 'Open my vision board' }, tasks: ['Every photo is something I truly want', 'I added one to three words'] },
      { id: 'm4-word', type: 'pick', title: 'Your word for 2027', min: 1, intro: 'Choose one. When you do not know what to do this year, you come back to this word.', max: 1, options: ['Goddess', 'Sovereign', 'Devotion', 'Receive', 'Expansion', 'Softness', 'Visible', 'Rooted', 'Abundance', 'Freedom', 'Radiance', 'Trust', 'Discipline', 'Pleasure', 'Power', 'Home', 'Rebirth'] },
      { id: 'm4-declare', type: 'compose', title: 'I am a woman who', min: 5, kind: 'declaration', intro: 'Three things that are true about her. This will greet you every time you open the app.', lead: 'Who I am in 2027', parts: [
        { id: 'c-dec-1', before: 'I am a woman who', label: 'I am a woman who', placeholder: 'keeps her promises to herself' },
        { id: 'c-dec-2', before: ', who', label: 'Who', placeholder: 'trusts herself completely' },
        { id: 'c-dec-3', before: 'and who', label: 'And who', placeholder: 'lives slowly, by the sea' },
      ] },
      { id: 'm4-affirm', type: 'affirm', title: 'Say it out loud', text: 'I am sovereign. I never shrink for anyone.', note: 'Read your declaration in the mirror. Then this, three times.' },
    ],
  },
  {
    id: 'm5', n: 6, part: 2,
    title: 'Design your life',
    promise: 'Design a life you never need a vacation from.',
    have: 'You can see your life clearly, you know the two areas to start with, and you know where you are going.',
    steps: [
      { id: 'm5-lesson', type: 'lesson', title: 'A life you never need a vacation from', min: 2, body: [
        'Most women try to fit themselves into a life they never chose. Then they buy a planner and wonder why they cannot stick to it.',
        'We do the opposite. You know who you are now. So we take each part of your life and ask one question. Does this match her?',
        'It is all based on you. Maybe you want slow mornings and a small home. Maybe you want to live on the other side of the world. Neither one is the right answer. Yours is.',
        'You will not change everything at once. You choose two areas, and let the rest wait.',
      ], key: 'Design it around who you are, not around what looks good.' },
      { id: 'm5-rate', type: 'rate', title: 'Where is your life right now?', min: 3, intro: 'Give each area a number from 1 to 10. Be honest, not harsh.', areas: [
        { id: 'body', label: 'Body and energy', hint: 'Sleep, food, movement, how you feel in your skin' },
        { id: 'mind', label: 'Mind and peace', hint: 'How calm it is in your head' },
        { id: 'love', label: 'Love', hint: 'Your relationship, or your relationship with being single' },
        { id: 'people', label: 'Friends and family', hint: 'Who is around you, and how you feel after seeing them' },
        { id: 'home', label: 'Home', hint: 'Whether your space feels like her space' },
        { id: 'work', label: 'Work and purpose', hint: 'How much of your day matches your purpose' },
        { id: 'money', label: 'Money', hint: 'How safe and how free you feel' },
        { id: 'joy', label: 'Joy and spirit', hint: 'Play, pleasure, prayer, beauty' },
      ] },
      { id: 'm5-life', type: 'chart', view: 'life', title: 'Your life design chart', min: 10, intro: 'Your whole life in twelve areas, read from your natal chart. Each one tells you how you are made to live it. Tap an area, read it, and write what you are designing there. You do not have to fill in all twelve today.' },
      { id: 'm5-journal', type: 'journal', title: 'What she changes first', min: 10, intro: 'Dream first. Then look at your two lowest areas, and choose what is different by the end of January.', prompts: [
        { id: 'c-m5-love', q: 'What would a life you never need a vacation from look like? Where in the world is it?' },
        { id: 'c-m5-one', q: 'The first area I am changing, and what it looks like when it is a 9.' },
        { id: 'c-m5-two', q: 'The second area, and what it looks like when it is a 9.' },
        { id: 'c-m5-no', q: 'What pulls you in different directions? What do you need to stop, end or say no to?' },
      ] },
      { id: 'm5-week', type: 'journal', title: 'Your ideal week', min: 5, prompts: [
        { id: 'w6-schedule', q: 'Your ideal week. When you work, when you create, when you are off.', hint: 'Put rest and what lights you up in first. A weekly date with yourself. A weekly date with your girlfriends. Then the work.' },
      ] },
      { id: 'm5-affirm', type: 'affirm', title: 'Say it out loud', text: 'I am designing a life that feels like mine.', note: 'Three times. Picture one ordinary Tuesday in it.' },
    ],
  },
  {
    id: 'm6', n: 7, part: 2,
    title: 'Your habits and rituals',
    promise: 'Build the days that keep you on your path, and keep your full diet clean.',
    have: 'You have habits, a routine and rituals that are yours. Your routine is on your home screen from today.',
    steps: [
      { id: 'm6-lesson', type: 'lesson', title: 'Habits keep you on the path', min: 2, body: [
        'You can know exactly who you are and still lose her by Thursday. A message, a bad night, someone else’s emergency, an hour of scrolling.',
        'Habits are how you turn the noise down every day, without having to decide it every day. They hold you on your path when your mood does not.',
        'Every time you keep a promise to yourself, you give yourself evidence. Enough evidence, and you stop having to believe in her. You just are her.',
        'Keep the list short enough for a bad day. The only thing I ask is that you are consistent, and that it is yours.',
      ], key: 'Consistent and yours. That is the whole rule.' },
      { id: 'm6-diet', type: 'lesson', title: 'Your full diet', min: 3, body: [
        'Your diet is not only what you eat. It is everything you consume. What you watch, what you listen to, who you follow, who your friends are, who you sit with on a Tuesday night.',
        'All of it goes in, and all of it becomes the voice in your head. Remember the programming? This is how it gets in.',
        'Take music. I do not listen to negative lyrics, because words are powerful, and you would be repeating them to yourself all day with a good melody underneath. I would rather have affirmations playing.',
        'So keep your full diet clean. Food that makes you feel alive. Words that speak well of you. People you leave feeling lighter.',
      ], key: 'Everything you let in is feeding someone. Feed the goddess.' },
      { id: 'm6-diet-pick', type: 'pick', title: 'What will you clean up first?', min: 1, intro: 'Choose up to three. Start with the one you thought of straight away.', max: 3, options: [
        'Music with negative lyrics', 'Accounts that make me feel less', 'Watching the news all day', 'Shows full of drama', 'Gossip', 'Friends who drain me', 'How I talk about my body', 'Complaining out loud', 'Food that makes me feel heavy', 'Alcohol', 'Scrolling before I sleep', 'Jokes at my own expense',
      ] },
      { id: 'm6-diet-journal', type: 'journal', title: 'What are you feeding yourself?', min: 5, prompts: [
        { id: 'c-m6-in', q: 'What did you watch, listen to and scroll through this week? How did you feel after?' },
        { id: 'c-m6-people', q: 'Who do you feel more like yourself around? Who do you feel smaller around?' },
        { id: 'c-m6-swap', q: 'What will you put in its place?', hint: 'An affirmation playlist, a podcast that lifts you, a friend who claps for you, a walk.' },
      ] },
      { id: 'm6-check', type: 'check', title: 'A quick check', q: 'You missed two days of your routine. What does she do on the third day?', options: ['Starts again on Monday', 'Does one small thing today, without punishing herself', 'Adds more habits to catch up'], right: 1, why: 'She does not start over. She continues. One small thing today keeps the promise alive.' },
      { id: 'm6-habits', type: 'habits', title: 'Build your day', min: 5, intro: 'Tap what belongs to you. Skip what does not, even if everyone is doing it. It goes straight into the daily routine on your home screen, and you can change it any time.', groups: [
        { title: 'Her morning', slot: 'morning', items: ['Water and sunlight before my phone', 'Affirmations in the mirror', 'Affirmations playing while I get ready', 'Meditate', 'Five minutes of silence or prayer', 'Pilates or yoga', 'Strength training', 'Move my body for 20 minutes', 'Write one page in my journal', 'Get ready like she would'] },
        { title: 'Her day', slot: 'midday', items: ['20-minute walk', 'A real lunch, sitting down', 'Only music that speaks well to me', 'One hour on what lights me up', 'An hour of creating, not consuming', 'Martial arts, dance or a class I love', 'One brave thing', 'Two litres of water'] },
        { title: 'Her evening', slot: 'evening', items: ['Skincare, morning and night', 'Write three things I received today', 'Journal for 10 minutes', 'One evening offline', 'Phone out of the bedroom', 'Choose tomorrow’s outfit', 'In bed by the time I chose'] },
      ] },
      { id: 'm6-chart', type: 'chart', view: 'rituals', title: 'The rituals I recommend for you', min: 3, intro: 'A habit keeps you steady. A ritual brings you back to yourself. These are chosen from your Moon sign, which is the part of you that needs care.' },
      { id: 'm6-rituals', type: 'pick', title: 'Your rituals for 2027', min: 2, intro: 'Choose up to four to keep this year. All the ritual guides are in Tools, under Rituals.', max: 4, options: [
        'Affirmations in the mirror', 'Full moon release', 'New moon intentions', 'Scripting my day before it happens', 'A self-love bath', 'A Friday Venus ritual', 'A Sunday reset', 'A weekly date with myself', 'A weekly date with my girlfriends', 'A monthly day offline', 'Before I speak or perform, a ritual for calm',
      ] },
      { id: 'm6-week', type: 'do', title: 'Put it in your week', min: 10, body: 'If it is not in your week, something else will take its place. Open your calendar, start from a ready week or build your own, and give your habits, your rituals and your dates a real time. Rest and what lights you up go in first. When you are done, use the button at the top to come back here.', link: { href: '#wellness', label: 'Open my calendar' }, tasks: ['My movement is in there', 'My rituals and rest are in there', 'My date with myself is in there'] },
      { id: 'm6-journal', type: 'journal', title: 'Make it easy for her', min: 5, prompts: [
        { id: 'c-m6-why', q: 'Finish this: I keep my routine because I am a woman who' },
        { id: 'c-m6-bad', q: 'What is the smallest version of your routine, for a bad day?' },
      ] },
      { id: 'm6-affirm', type: 'affirm', title: 'Say it out loud', text: 'I keep my promises to myself.', note: 'Three times. Then keep one today.' },
    ],
  },
  {
    id: 'm7', n: 8, part: 2,
    title: 'Never shrink',
    promise: 'Take up space, trust yourself, and let good things in.',
    have: 'You know where you make yourself smaller, and you have started to stop.',
    steps: [
      { id: 'm7-lesson', type: 'lesson', title: 'You make yourself smaller in small ways', min: 2, body: [
        'Shrinking is rarely dramatic. You say it is fine when it is not. You soften the thing you wanted to say. You push away a compliment, or refuse help you needed.',
        'Each time, you are telling life that it is too much for you.',
        'A sovereign woman lets good things in. You practise it in small moments first. A compliment. A door held open. A coffee someone else pays for. Say thank you, and stop talking.',
      ], key: 'Say thank you. Then say nothing else.' },
      { id: 'm7-words', type: 'lesson', title: 'Speak well of her', min: 2, body: [
        'Listen to how you talk about yourself for one day. The little jokes. I am so bad at this. I look terrible. I never have money. I always choose the wrong men.',
        'You are listening. Your body is listening. You would never let someone speak to a woman you love like that.',
        'You do not need to be perfect at this. When you catch one, stop, and say the true and kind version out loud. That is already an affirmation.',
      ], key: 'Words are powerful. Use them for you.' },
      { id: 'm7-check', type: 'check', title: 'A quick check', q: 'Someone says: you look beautiful today. What does she say?', options: ['Oh, this old thing', 'No, you look beautiful', 'Thank you'], right: 2, why: 'Two words. When you let a compliment land, you teach yourself that good things are safe.' },
      { id: 'm7-journal', type: 'journal', title: 'Where do you block yourself?', min: 10, prompts: [
        { id: 'w2-receive', q: 'Where do you refuse to receive? Compliments, help, money, rest.' },
        { id: 'c-m7-seen', q: 'What are you afraid will happen if you are fully seen?' },
        { id: 'w2-affirm', q: 'Your 10 affirmations.', hint: 'Present tense, specific, and yours. If one makes you flinch, soften it until it does not.' },
      ] },
      { id: 'm7-lesson2', type: 'lesson', title: 'Believe in yourself first', min: 2, body: [
        'You are waiting to feel confident before you speak up, ask or begin. It does not work in that order.',
        'You do the thing while your voice shakes. Then you see that you survived. That is where confidence comes from.',
        'So choose something slightly uncomfortable, and do it as her.',
      ], key: 'Courage first. Confidence after.' },
      { id: 'm7-do', type: 'do', title: 'Four small dares', min: 2, body: 'Do them this week, in any order. Come back and tick them.', tasks: ['Accept a compliment with only a thank you', 'Go one full day without a bad word about yourself', 'Say what you want out loud, without softening it', 'Wear the thing you have been saving for a special day'] },
      { id: 'm7-affirm', type: 'affirm', title: 'Say it out loud', text: 'I am safe to be seen, and I am safe to receive.', note: 'Shoulders down. Three times.' },
    ],
  },
  // ------------------------------------------------------------- PART 3
  {
    id: 'm8', n: 9, part: 3,
    title: 'A brand based on you',
    promise: 'Build your brand on who you are, not on what is trending.',
    have: 'You have your brand story, your niche, and the woman you are speaking to.',
    steps: [
      { id: 'm8-bridge', type: 'lesson', title: 'Not a trend. You.', min: 2, body: [
        'You found who you are. You built the days that keep you there. Now we put her out into the world.',
        'A personal brand should be based on you. Not on a trend, not on another creator, not on someone else’s idea of the perfect personal brand.',
        'Pilates is trending. Matcha is trending. I love them both, and that is the only reason they are in my brand. If you hate the taste of matcha and you would rather lift heavy or do martial arts, then that is your brand. Do not touch the matcha.',
        'People will love you for being real. You find your people by being yourself where they can see it.',
      ], key: 'Create from the heart, not from the trend.' },
      { id: 'm8-assess', type: 'do', title: 'Take the brand quiz', min: 3, body: 'Three minutes. You tell it what you love and how you like to be on camera, and it suggests niches and content ideas that suit you. When you are done, use the button at the top to come back here.', link: { href: '#brand', label: 'Open the brand quiz' } },
      { id: 'm8-her', type: 'brand-lesson', title: 'Your story', school: 'her', min: 3 },
      { id: 'm8-her-a', type: 'brand-answer', title: 'Your story in one line', school: 'her', min: 10 },
      { id: 'm8-niche', type: 'brand-lesson', title: 'Your niche', school: 'niche', min: 3 },
      { id: 'm8-niche-a', type: 'brand-answer', title: 'Choose your niche', school: 'niche', min: 15 },
      { id: 'm8-aud', type: 'brand-lesson', title: 'Who you speak to', school: 'audience', min: 3 },
      { id: 'm8-aud-a', type: 'brand-answer', title: 'Describe her', school: 'audience', min: 10 },
      { id: 'm8-affirm', type: 'affirm', title: 'Say it out loud', text: 'I create from who I am. My people find me.', note: 'Three times.' },
    ],
  },
  {
    id: 'm9', n: 10, part: 3,
    title: 'How your brand looks and sounds',
    promise: 'Make your page feel like you the second someone lands on it.',
    have: 'Your positioning, voice, content pillars, look and bio are decided.',
    steps: [
      { id: 'm9-pos', type: 'brand-lesson', title: 'What makes you different', school: 'position', min: 3 },
      { id: 'm9-pos-a', type: 'brand-answer', title: 'Your positioning', school: 'position', min: 10 },
      { id: 'm9-voice', type: 'brand-lesson', title: 'How you sound', school: 'voice', min: 3 },
      { id: 'm9-voice-a', type: 'brand-answer', title: 'Your voice', school: 'voice', min: 10 },
      { id: 'm9-pillars', type: 'brand-lesson', title: 'What you post about', school: 'pillars', min: 3 },
      { id: 'm9-pillars-a', type: 'brand-answer', title: 'Your content pillars', school: 'pillars', min: 10 },
      { id: 'm9-chart', type: 'chart', view: 'look', title: 'How you are meant to be seen', min: 4, intro: 'The same chart that showed you who you are also shows how you come across. Your rising sign is how people meet you. Your Venus is your taste. Your Midheaven is what you become known for in public. Together they are my starting point for your look. Keep what feels like you.' },
      { id: 'm9-look', type: 'brand-lesson', title: 'How your page looks', school: 'aesthetic', min: 3 },
      { id: 'm9-look-a', type: 'brand-answer', title: 'Your look', school: 'aesthetic', min: 10 },
      { id: 'm9-bio', type: 'brand-lesson', title: 'Your bio', school: 'bio', min: 3 },
      { id: 'm9-bio-a', type: 'brand-answer', title: 'Write your bio', school: 'bio', min: 10 },
      { id: 'm9-affirm', type: 'affirm', title: 'Say it out loud', text: 'My brand looks, sounds and feels like me.', note: 'Three times. Then update your bio today.' },
    ],
  },
  {
    id: 'content', n: 11, part: 3,
    title: 'Make your content',
    promise: 'Learn how to plan, script, film and post, even if you have never done it.',
    have: 'You know how to script, film and post, and you have 30 days of content planned.',
    steps: [
      { id: 'm10-lesson', type: 'lesson', title: 'The hook comes first', min: 2, body: [
        'Nobody decides to watch your reel. They decide not to scroll. Your hook, on screen and in your voice, has to earn the next second. Write it before you film anything.',
        'A good hook makes one woman feel that you are talking about her. Say what she is thinking, or say the thing she does not expect.',
        'Reels bring new women to your page. Carousels and stories make them stay. A healthy week has both.',
      ], key: 'Write the hook before you pick up your phone.' },
      { id: 'ct-script', type: 'lesson', title: 'Scripting a talking video', min: 3, body: [
        'Four lines are enough. The hook. Why it matters to her. The one thing you want her to know. What to do next.',
        'Say it out loud as if you are sending a voice note to a friend, then write down what you said. If a sentence is hard to say, cut it.',
        'Film it line by line. You do not need to remember the whole thing. Look into the lens, not at yourself, and leave out the hello.',
        'One video, one idea. If you have two, you have two videos.',
      ], key: 'Hook. Why. The one thing. What next.' },
      { id: 'ct-length', type: 'lesson', title: 'How long it should be', min: 2, body: [
        'As long as it stays interesting, and not one second more.',
        'A beautiful moment with text on screen: around 7 to 15 seconds. A talking video with one idea: around 30 to 60. A story or a lesson she will want to save can go longer, if every line earns the next one.',
        'Watch it back once before you post. The moment you get bored is where you cut.',
      ], key: 'Cut it where you get bored.' },
      { id: 'ct-camera', type: 'lesson', title: 'Camera settings and light', min: 3, body: [
        'Wipe your lens. Use the back camera when you can. Film upright, in 4K at 30 frames a second. Use 60 when you want to slow it down.',
        'Turn the grid on. Then press and hold on your face to lock the focus and the light, so the picture does not change while you move.',
        'Face a window, or film in the hour after sunrise and before sunset. Good light does more than a better phone.',
        'In Instagram, open your settings, find media quality, and turn on uploading at the highest quality. There is a full photo guide with poses and a shot list in Tools, under Bonuses.',
      ], key: 'Clean lens, soft light, locked focus.' },
      { id: 'ct-time', type: 'lesson', title: 'When to post', min: 2, body: [
        'There is no magic hour that works for everyone. There is the hour your people are on their phones.',
        'With a professional account, open your Instagram insights, then your followers, and look at their most active times. Post a little before the peak.',
        'If you are new and there is nothing to see yet, choose one time that fits your life and keep it for four weeks. Then compare.',
        'Choose a rhythm you can hold on a bad week, not on your best one. The right time never saved a post that said nothing.',
      ], key: 'Consistency beats the perfect hour.' },
      { id: 'm10-check', type: 'check', title: 'A quick check', q: 'Which rhythm is best for your first 90 days?', options: ['Twice a day for two weeks, then a break', 'Four posts a week, every week', 'Whenever you feel inspired'], right: 1, why: 'Four a week for 90 days beats fourteen in one week and silence after. People trust what keeps showing up.' },
      { id: 'm10-journal', type: 'journal', title: 'Your content', min: 15, prompts: [
        { id: 'w4-rhythm', q: 'Your posting rhythm, the one you can keep on a bad week.' },
        { id: 'w3-ideas', q: 'Your 30 content ideas.', hint: 'Stuck? The Creator bank in Tools has hundreds you can copy.' },
        { id: 'w4-hooks', q: 'Your 20 hooks.' },
        { id: 'w5-hour', q: 'When is your weekly content hour, and what happens in it?' },
      ] },
      { id: 'm10-plan', type: 'do', title: 'Make your 30-day content plan', min: 5, body: 'One idea for every day, made from the brand you just built. You can change any of it. When you are done, use the button at the top to come back here.', link: { href: '#plan', label: 'Open my content plan' } },
      { id: 'ct-affirm', type: 'affirm', title: 'Say it out loud', text: 'I show up as myself, and that is enough.', note: 'Three times. Then film one thing today, even if you never post it.' },
    ],
  },
  {
    id: 'm10', n: 12, part: 3,
    title: 'Get paid, and make it easy',
    promise: 'Make your first offer, reach out to brands, and let AI carry the heavy parts.',
    have: 'You have your first offer, a way to reach brands, and systems that fit around your real life.',
    steps: [
      { id: 'm10-offer', type: 'brand-lesson', title: 'How you get paid', school: 'offer', min: 3 },
      { id: 'm10-offer-a', type: 'brand-answer', title: 'Your first offer', school: 'offer', min: 15 },
      { id: 'sy-lesson', type: 'lesson', title: 'It should not feel like another job', min: 2, body: [
        'Maybe you have a 9 to 5. Maybe you run a business, or you have children, a husband, a family. You do not have ten free hours a day, and you should not need them.',
        'So we build systems. One hour a week to plan. One time to film. Templates for what you write again and again. AI for the parts that do not need your heart.',
        'AI can plan, sort, draft and remember. It cannot be you. Your story, your opinion and your face stay yours, and you read everything before it goes out.',
      ], key: 'Let AI do the work. Keep the soul.' },
      { id: 'sy-brands', type: 'lesson', title: 'Reaching out to brands with AI', min: 3, body: [
        'You do not have to wait for brands to find you. You reach out first, and AI makes it possible to do that at a level you could never do by hand.',
        'It finds brands that fit you, writes the first draft of each email, and reminds you to follow up. With the system set up, 30 to 50 brands a day is possible.',
        'Start with 5 a day and build up slowly, or your emails land in spam. Write to the partnerships or press contact, say who you are, and stop when someone says no.',
        'Only pitch brands you would use if nobody paid you. It is your name on the email.',
      ], key: 'Reach out first. Stay yourself.' },
      { id: 'sy-site', type: 'lesson', title: 'Your website and offer page', min: 2, body: [
        'You can build a website or an offer page with AI in a day. You do not need to know how to code.',
        'Give it what you already wrote here. Your story, your niche, the woman you speak to, your voice, your palette and your offer. That is why we did all of that first.',
        'One page is enough. Who it is for, what changes for her, what she gets, the price, one button. Then read it out loud, and change every line that does not sound like you.',
      ], key: 'One page. One offer. One button.' },
      { id: 'sy-do', type: 'do', title: 'Set up one system', min: 10, body: 'Open the AI prompts. Your brand is already filled in, so you only copy one and paste it into ChatGPT or Claude. Start with the one that teaches the AI your voice. When you are done, use the button at the top to come back here.', link: { href: '#prompts', label: 'Open the AI prompts' }, tasks: ['I taught the AI my voice', 'I chose one thing AI will do for me every week'] },
      { id: 'sy-journal', type: 'journal', title: 'Make it fit your life', min: 5, prompts: [
        { id: 'c-sy-time', q: 'How many hours a week do you really have? Where are they?' },
        { id: 'c-sy-hand', q: 'What will you hand to AI, and what will always be you?' },
        { id: 'c-sy-brands', q: 'Ten brands you already love and use.' },
      ] },
      { id: 'm10-end', type: 'journal', title: 'Look how far you have come', min: 10, prompts: [
        { id: 'd90-reflect', q: 'Who were you on day 1, and who are you now?' },
        { id: 'd90-next', q: 'Your next 90 days.' },
      ] },
      { id: 'm10-go', type: 'lesson', title: 'Now I let you go', min: 2, body: [
        'You went looking for who you are. You built the days that hold her. You put her out into the world. Nobody did that for you.',
        'Come back to the first two parts whenever it gets noisy. It will get noisy. You will keep evolving, and some of your answers will change. That is how it should be.',
        'You always have a place in the Goddess Creator Club. Bring your wins, and clap for the others.',
        'You did not become me. You became the woman you are here to be.',
      ], key: 'Consistent. Authentic. Never smaller.' },
      { id: 'm10-affirm', type: 'affirm', title: 'Say it out loud', text: 'I am the goddess I was looking for.', note: 'One last time, as her. Three times.' },
    ],
  },
];

// The 1:1: one call a week for 6 weeks, after every two modules.
export const callMinutes = 45;
export const sessions: { n: number; part: 1 | 2 | 3; modules: [number, number]; title: string; about: string; prep: { id: string; q: string }[] }[] = [
  { n: 1, part: 1, modules: [1, 2], title: 'What was never yours', about: 'We look at what you were taught to want, and we listen for what your inner voice is saying underneath it.', prep: [{ id: 'c-s1-prep', q: 'What do you most want to understand about yourself?' }] },
  { n: 2, part: 1, modules: [3, 4], title: 'What you are here for', about: 'We read your natal chart together. Your strengths, your weak spots, what lights you up, and your purpose in one sentence.', prep: [{ id: 'c-w2-prep', q: 'What keeps coming back to you, even when you try to ignore it?' }] },
  { n: 3, part: 2, modules: [5, 6], title: 'Design your life', about: 'We decide who you are in 2027 and design a life around her. Your goals, your ideal week, and where in the world you want to live it.', prep: [{ id: 'c-s2-prep', q: 'Where does your life not match who you are yet?' }] },
  { n: 4, part: 2, modules: [7, 8], title: 'Your habits and rituals', about: 'We build your morning, your fitness, your evening and your rituals, so you stay on your path and stop shrinking for anyone.', prep: [{ id: 'c-w4-prep', q: 'Which habit do you always start, and then let go of?' }] },
  { n: 5, part: 3, modules: [9, 10], title: 'A brand based on you', about: 'We put into words what you want to be known for. Your story, your niche, your voice and your look.', prep: [{ id: 'c-s3-prep', q: 'What feels unclear or scary about being visible?' }] },
  { n: 6, part: 3, modules: [11, 12], title: 'Let her be seen', about: 'We plan your content, your first offer, and the AI systems that reach out to brands for you. Then we decide what you do after our six weeks.', prep: [{ id: 'c-w6-prep', q: 'What would make this easy to keep going once our calls end?' }] },
];

// Journal prompts from the live weeks that are not in a module.
export const courseNoteIds = new Set(courseModules.flatMap((m) => m.steps.flatMap((s) => (s.type === 'journal' ? s.prompts.map((p) => p.id) : []))));
