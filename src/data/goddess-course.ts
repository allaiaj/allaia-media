// Goddess Creator Program — the course.
// Three separate parts: identity (understanding herself), goddess frequency
// (building the woman: habits, routines, receiving), personal brand (putting
// it out there). Parts 1 and 2 never mention her brand, posting or content.
// Ten modules, one screen at a time.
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
  | (Base & { type: 'do'; body: string; link?: { href: string; label: string }; tasks?: string[] });

export type CourseModule = { id: string; n: number; part: 1 | 2 | 3; title: string; promise: string; have: string; steps: CourseStep[] };

export const courseParts: { n: 1 | 2 | 3; title: string; line: string }[] = [
  { n: 1, title: 'Identity', line: 'Understanding yourself. Your story, what lights you up, and your purpose.' },
  { n: 2, title: 'Tapping into goddess frequency', line: 'Building the woman. Your habits, your routines, your confidence, and how you live every day.' },
  { n: 3, title: 'Personal brand', line: 'Putting it out there. Your brand, your content, and getting paid for being you.' },
];

export const courseModules: CourseModule[] = [
  // ------------------------------------------------------------- PART 1
  {
    id: 'm1', n: 1, part: 1,
    title: 'The woman you have been',
    promise: 'See the old story clearly, so it stops deciding for you.',
    have: 'You know the story you have been living, and you have decided what stays in 2026.',
    steps: [
      { id: 'm1-welcome', type: 'lesson', title: 'We start with you', min: 2, body: [
        'This program has three parts, and the order matters. Part one is identity. You understand who you are, where you come from and what lights you up.',
        'Part two is tapping into goddess frequency. You build the woman, with habits and routines that belong to her. Only then comes part three, your personal brand, where you put her out there.',
        'So for now, forget about being seen. There is nothing to show anyone yet. This part is only for you.',
        'Take it one screen at a time. Press Next when you are ready and Back whenever you want. Everything you write saves by itself.',
      ], key: 'Understand her. Become her. Then show her.' },
      { id: 'm1-quiz', type: 'quiz', title: 'Which story have you been living?', min: 2, intro: 'Five questions. Go with your first answer.', questions: [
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
        giver: { title: 'The one who gives', body: 'You learned that love is something you earn by looking after people. So you are generous, warm and tired. Everyone gets the best of you, and you get what is left.', next: 'Your work this month is receiving. You are allowed to be on your own list.' },
        good: { title: 'The good girl', body: 'You learned to read the room and become what it wanted. You are easy to love and hard to know. Your choices are often made for the people watching.', next: 'Your work this month is choosing without asking first. Start small. Start today.' },
        perfect: { title: 'The one who is almost ready', body: 'You learned that mistakes cost you something. So you prepare, improve and wait. You have beautiful standards, and most of your best work has never been seen.', next: 'Your work this month is finishing. Done and seen is worth more than perfect and hidden.' },
        hidden: { title: 'The hidden one', body: 'You learned that it was safer not to be noticed. You see everything and say very little. There is a whole woman in there that most people have never met.', next: 'Your work this month is being seen, a little more every week, at your pace.' },
      } },
      { id: 'm1-story', type: 'lesson', title: 'It was a story, not a personality', min: 2, body: [
        'Whatever your quiz said, it is not who you are. It is how you learned to stay safe and loved. It made sense at the time.',
        'But you cannot build a new year on an old story. If you do not look at it, it will choose your habits, your relationships and what you believe you deserve.',
        'So we look at it once, kindly. Then we put it down.',
      ], key: 'You are not fixing yourself. You are returning to yourself.' },
      { id: 'm1-journal', type: 'journal', title: 'Write it down, then let it go', min: 10, intro: 'Be honest. Nobody sees this unless you share it. Go gently, and if something feels too heavy to hold alone, stop there and talk to someone you trust or a professional.', prompts: [
        { id: 'c-m1-story', q: 'What have you been telling yourself about who you are?', hint: 'I am not the kind of woman who. I always. I never.' },
        { id: 'w1-gap', q: 'What is the biggest difference between how you live today and how you want to live?' },
        { id: 'c-m1-leave', q: 'What are you leaving in 2026?', hint: 'A habit, a pattern, a way of speaking to yourself, a yes you keep giving.' },
      ] },
      { id: 'm1-affirm', type: 'affirm', title: 'Say it out loud', text: 'I am allowed to be someone new.', note: 'Stand in front of a mirror if you can. Say it three times, slowly.' },
    ],
  },
  {
    id: 'm2', n: 2, part: 1,
    title: 'What lights you up',
    promise: 'Find what gives you energy, because your whole life gets built around it.',
    have: 'You know what lights you up from within, and what quietly drains you.',
    steps: [
      { id: 'm2-lesson', type: 'lesson', title: 'Follow the energy', min: 2, body: [
        'There are things that make you lose track of time. Things you did as a little girl before anyone told you what was useful. Things people thank you for that feel like nothing to you.',
        'That is not a coincidence, and it is not a hobby. It is information about who you are.',
        'When you know what lights you up, you know how to structure your day, what to say no to, and what to build your life around.',
      ], key: 'What lights you up is a direction, not a distraction.' },
      { id: 'm2-pick', type: 'pick', title: 'What makes you feel most alive?', min: 2, intro: 'Choose up to five. Not what you should love. What you actually love.', max: 5, options: [
        'Travelling somewhere new', 'Being by the sea', 'Moving my body', 'Dancing', 'Dressing up', 'Beauty and skincare', 'Making a home beautiful', 'Cooking for people',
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
      { id: 'm2-journal', type: 'journal', title: 'Go a little deeper', min: 10, prompts: [
        { id: 'c-m2-girl', q: 'What did you love as a little girl, before you cared what anyone thought?' },
        { id: 'c-m2-time', q: 'When do you lose track of time?' },
        { id: 'c-m2-drain', q: 'What drains you, even if you are good at it?' },
      ] },
      { id: 'm2-do', type: 'do', title: 'One hour for you this week', min: 1, body: 'Take one thing from your list and give it a full hour this week. No reason, no result. Just to remember how it feels.', tasks: ['I chose what I will do', 'It is in my calendar'] },
      { id: 'm2-affirm', type: 'affirm', title: 'Say it out loud', text: 'What I love is leading me somewhere.', note: 'Three times. Let the third one be the slowest.' },
    ],
  },
  {
    id: 'm3', n: 3, part: 1,
    title: 'Your purpose',
    promise: 'Put into one sentence why you are here.',
    have: 'You have your values, and one sentence that says what you are here to do.',
    steps: [
      { id: 'm3-lesson', type: 'lesson', title: 'Purpose is simpler than you think', min: 2, body: [
        'Purpose sounds like something you find on a mountain. Most of the time it is already in your life, and you have been calling it something smaller.',
        'It sits where three things meet: what lights you up, what you have lived through, and who you feel called to help.',
        'It does not have to be big. It has to be true. And it is allowed to grow with you.',
      ], key: 'What lights you up, what you have lived, who you want to help.' },
      { id: 'm3-values', type: 'pick', title: 'What do you stand for?', min: 3, intro: 'Choose the five values you would keep if you lost everything else. These will make your decisions for you.', max: 5, options: [
        'Freedom', 'Beauty', 'Peace', 'Love', 'Honesty', 'Family', 'Faith', 'Growth', 'Adventure', 'Health', 'Abundance', 'Loyalty', 'Creativity', 'Independence', 'Softness', 'Courage', 'Discipline', 'Joy', 'Wisdom', 'Generosity', 'Respect', 'Sisterhood', 'Excellence', 'Presence',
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
    id: 'm4', n: 4, part: 2,
    title: 'Meet her',
    promise: 'Decide who you are in 2027, in detail.',
    have: 'You know exactly who she is, what she no longer accepts, and how she introduces herself.',
    steps: [
      { id: 'm4-frequency', type: 'lesson', title: 'What goddess frequency is', min: 2, body: [
        'You know who you are now. That was understanding. This part is embodying it.',
        'Goddess frequency is the state you live in when how you think, how you speak to yourself and how you spend your day all match the woman you are. You feel it in your body. You are calm, you are magnetic, and you stop chasing.',
        'It is not a mood you wait for. You tap into it with small things you repeat: how you wake up, what you say in the mirror, how you move, what you let in, what you say no to.',
      ], key: 'You do not find the frequency. You practise it.' },
      { id: 'm4-lesson', type: 'lesson', title: 'She already exists', min: 2, body: [
        'The woman you want to become is not a future version of you. She is a set of decisions you have not made yet.',
        'You do not wait for the life to arrive before you behave like the woman who has it. You decide, you act as her, and the evidence follows.',
        'So now we meet her on paper: how she wakes, what she wears, what she says yes to, what she will no longer tolerate.',
      ], key: 'Becoming her is a decision you make every morning.' },
      { id: 'm4-her', type: 'journal', title: 'Describe her', min: 10, intro: 'Write in the present tense, as if you are watching her live her day.', prompts: [
        { id: 'w1-her', q: 'Describe her. How does she wake up, what does she wear, where does she live, how does she earn?' },
        { id: 'c-m4-room', q: 'How does she walk into a room? How does she speak?' },
        { id: 'w1-standards', q: 'What will she no longer tolerate? Write her non-negotiables.' },
      ] },
      { id: 'm4-vision', type: 'journal', title: 'December 31, 2027', min: 10, prompts: [
        { id: 'w2-vision', q: 'Write December 31, 2027, in the present tense, as if it has already happened.', hint: 'Where are you, who is with you, what are you proud of, what does your bank account feel like, what are you no longer worried about.' },
      ] },
      { id: 'm4-word', type: 'pick', title: 'Your word for 2027', min: 1, intro: 'Choose one. When you do not know what to do this year, you come back to this word.', max: 1, options: ['Goddess', 'Devotion', 'Receive', 'Expansion', 'Softness', 'Visible', 'Rooted', 'Abundance', 'Freedom', 'Radiance', 'Trust', 'Discipline', 'Pleasure', 'Power', 'Home', 'Rebirth'] },
      { id: 'm4-declare', type: 'compose', title: 'I am a woman who', min: 5, kind: 'declaration', intro: 'Three things that are true about her. This will greet you every time you open the app.', lead: 'Who I am in 2027', parts: [
        { id: 'c-dec-1', before: 'I am a woman who', label: 'I am a woman who', placeholder: 'keeps her promises to herself' },
        { id: 'c-dec-2', before: ', who', label: 'Who', placeholder: 'trusts herself completely' },
        { id: 'c-dec-3', before: 'and who', label: 'And who', placeholder: 'lives slowly, by the sea' },
      ] },
      { id: 'm4-affirm', type: 'affirm', title: 'Say it out loud', text: 'I am already her.', note: 'Read your declaration in the mirror. Then this, three times.' },
    ],
  },
  {
    id: 'm5', n: 5, part: 2,
    title: 'Design your life',
    promise: 'Look at your whole life honestly, then decide what she changes first.',
    have: 'You can see your life clearly, and you know the two areas to start with.',
    steps: [
      { id: 'm5-lesson', type: 'lesson', title: 'Your life should fit you', min: 2, body: [
        'Most women try to fit themselves into a life they never chose. Then they buy a planner and wonder why they cannot stick to it.',
        'We do the opposite. You know who you are now. So we take each part of your life and ask one question: does this match her?',
        'You will not change everything at once. You will choose two areas, and let the rest wait.',
      ], key: 'A life that fits you does not need willpower to maintain.' },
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
      { id: 'm5-journal', type: 'journal', title: 'What she changes first', min: 10, intro: 'Look at your two lowest areas. If you had her standards, what would be different by the end of January?', prompts: [
        { id: 'c-m5-one', q: 'The first area I am changing, and what it looks like when it is a 9.' },
        { id: 'c-m5-two', q: 'The second area, and what it looks like when it is a 9.' },
        { id: 'c-m5-no', q: 'What do you need to stop, end or say no to, to make room?' },
      ] },
      { id: 'm5-week', type: 'journal', title: 'Your ideal week', min: 5, prompts: [
        { id: 'w6-schedule', q: 'Your ideal week. When you work, when you create, when you are off.', hint: 'Put rest and what lights you up in first. Then the work.' },
      ] },
      { id: 'm5-affirm', type: 'affirm', title: 'Say it out loud', text: 'I am designing a life that feels like mine.', note: 'Three times. Picture one ordinary Tuesday in it.' },
    ],
  },
  {
    id: 'm6', n: 6, part: 2,
    title: 'What she does every day',
    promise: 'Turn who you are into small things you do every day.',
    have: 'You have a daily routine that belongs to you. It is on your home screen from today.',
    steps: [
      { id: 'm6-lesson', type: 'lesson', title: 'Habits are proof', min: 2, body: [
        'You do not become her by thinking about her. You become her in small things nobody sees. Water before your phone. The walk you said you would take. Going to bed when you said you would.',
        'Every time you keep a promise to yourself, you give yourself evidence. Enough evidence, and you stop having to believe in her. You just are her.',
        'Keep the list short enough to keep on a bad day. Five things done beat fifteen things planned.',
      ], key: 'Ask: what would a woman like me do today?' },
      { id: 'm6-check', type: 'check', title: 'A quick check', q: 'You missed two days of your routine. What does she do on the third day?', options: ['Starts again on Monday', 'Does one small thing today, without punishing herself', 'Adds more habits to catch up'], right: 1, why: 'She does not start over. She continues. One small thing today keeps the promise alive.' },
      { id: 'm6-habits', type: 'habits', title: 'Build your day', min: 5, intro: 'Tap what belongs to her. It goes straight into your daily routine on your home screen, and you can change it any time.', groups: [
        { title: 'Her morning', slot: 'morning', items: ['Water and sunlight before my phone', 'Affirmations in the mirror', 'Move my body for 20 minutes', 'Five minutes of silence or prayer', 'Write one page in my journal', 'Get ready like she would'] },
        { title: 'Her day', slot: 'midday', items: ['20-minute walk', 'A real lunch, sitting down', 'One hour on what lights me up', 'One brave thing', 'Two litres of water'] },
        { title: 'Her evening', slot: 'evening', items: ['Skincare, morning and night', 'Write three things I received today', 'Phone out of the bedroom', 'Choose tomorrow’s outfit', 'In bed by the time I chose'] },
      ] },
      { id: 'm6-journal', type: 'journal', title: 'Make it easy for her', min: 5, prompts: [
        { id: 'c-m6-why', q: 'Finish this: I keep my routine because I am a woman who' },
        { id: 'c-m6-bad', q: 'What is the smallest version of your routine, for a bad day?' },
      ] },
      { id: 'm6-affirm', type: 'affirm', title: 'Say it out loud', text: 'I keep my promises to myself.', note: 'Three times. Then keep one today.' },
    ],
  },
  {
    id: 'm7', n: 7, part: 2,
    title: 'Confidence and receiving',
    promise: 'Learn to take up space, and let good things in without shrinking.',
    have: 'You know where you block good things, and you have started letting them in.',
    steps: [
      { id: 'm7-lesson', type: 'lesson', title: 'Receiving is a skill', min: 2, body: [
        'Most women are not blocked from wanting. They are blocked from receiving.',
        'Notice where you deflect a compliment, refuse help, or say you are fine when you are not. Each time, you are telling life that it is too much for you.',
        'You practise receiving in small moments first. A compliment. A door held open. A coffee someone else pays for. Say thank you, and stop talking.',
      ], key: 'Say thank you. Then say nothing else.' },
      { id: 'm7-check', type: 'check', title: 'A quick check', q: 'Someone says: you look beautiful today. What does she say?', options: ['Oh, this old thing', 'No, you look beautiful', 'Thank you'], right: 2, why: 'Two words. When you let a compliment land, you teach yourself that good things are safe.' },
      { id: 'm7-journal', type: 'journal', title: 'Where do you block it?', min: 10, prompts: [
        { id: 'w2-receive', q: 'Where do you refuse to receive? Compliments, help, money, rest.' },
        { id: 'c-m7-seen', q: 'What are you afraid will happen if you are fully seen?' },
        { id: 'w2-affirm', q: 'Your 10 affirmations.', hint: 'Present tense, specific, and yours. If one makes you flinch, soften it until it does not.' },
      ] },
      { id: 'm7-lesson2', type: 'lesson', title: 'Confidence comes after', min: 2, body: [
        'You are waiting to feel confident before you speak up, ask or begin. It does not work in that order.',
        'You do the thing while your voice shakes. Then you see that you survived. That is where confidence comes from.',
        'So choose something slightly uncomfortable, and do it as her.',
      ], key: 'Courage first. Confidence after.' },
      { id: 'm7-do', type: 'do', title: 'Three small dares', min: 2, body: 'Do them this week, in any order. Come back and tick them.', tasks: ['Accept a compliment with only a thank you', 'Say what you want out loud, without softening it', 'Wear the thing you have been saving for a special day'] },
      { id: 'm7-affirm', type: 'affirm', title: 'Say it out loud', text: 'I am safe to be seen, and I am safe to receive.', note: 'Shoulders down. Three times.' },
    ],
  },
  // ------------------------------------------------------------- PART 3
  {
    id: 'm8', n: 8, part: 3,
    title: 'Your brand foundation',
    promise: 'Turn who you are into a brand people understand.',
    have: 'You have your brand story, your niche, and the woman you are speaking to.',
    steps: [
      { id: 'm8-bridge', type: 'lesson', title: 'Your brand is already here', min: 2, body: [
        'Look at what you have. You understand who you are, what lights you up and what you stand for. And you are living as her, every day. Now it is time to put her out there.',
        'That is a personal brand. All we do now is put it into words, so a stranger understands it in five seconds.',
        'If something in this part feels fake, stop and go back to the first two parts. Your brand should feel like taking a mask off, not putting one on.',
      ], key: 'We are not inventing a brand. We are showing one.' },
      { id: 'm8-assess', type: 'do', title: 'Take the brand quiz', min: 3, body: 'Three minutes. You tell it what you love and how you like to be on camera, and it suggests niches and content ideas that suit you. When you are done, use the button at the top to come back here.', link: { href: '#brand', label: 'Open the brand quiz' } },
      { id: 'm8-her', type: 'brand-lesson', title: 'Your story', school: 'her', min: 3 },
      { id: 'm8-her-a', type: 'brand-answer', title: 'Your story in one line', school: 'her', min: 10 },
      { id: 'm8-niche', type: 'brand-lesson', title: 'Your niche', school: 'niche', min: 3 },
      { id: 'm8-niche-a', type: 'brand-answer', title: 'Choose your niche', school: 'niche', min: 15 },
      { id: 'm8-aud', type: 'brand-lesson', title: 'Who you speak to', school: 'audience', min: 3 },
      { id: 'm8-aud-a', type: 'brand-answer', title: 'Describe her', school: 'audience', min: 10 },
      { id: 'm8-affirm', type: 'affirm', title: 'Say it out loud', text: 'I am the brand, and I am enough.', note: 'Three times.' },
    ],
  },
  {
    id: 'm9', n: 9, part: 3,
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
      { id: 'm9-look', type: 'brand-lesson', title: 'How your page looks', school: 'aesthetic', min: 3 },
      { id: 'm9-look-a', type: 'brand-answer', title: 'Your look', school: 'aesthetic', min: 10 },
      { id: 'm9-bio', type: 'brand-lesson', title: 'Your bio', school: 'bio', min: 3 },
      { id: 'm9-bio-a', type: 'brand-answer', title: 'Write your bio', school: 'bio', min: 10 },
      { id: 'm9-affirm', type: 'affirm', title: 'Say it out loud', text: 'My brand looks, sounds and feels like me.', note: 'Three times. Then update your bio today.' },
    ],
  },
  {
    id: 'm10', n: 10, part: 3,
    title: 'Get seen and get paid',
    promise: 'Post with a rhythm you can keep, and make your first offer.',
    have: 'You have 30 days of content, your first offer, and a way of showing up that lasts.',
    steps: [
      { id: 'm10-lesson', type: 'lesson', title: 'The first second', min: 2, body: [
        'Nobody decides to watch your reel. They decide not to scroll. Your hook, on screen and in your voice, has to earn the next second. Write it before you film anything.',
        'Reels bring new women to your page. Carousels and stories make them stay. A healthy week has both.',
        'Choose a posting rhythm you can hold on a bad week, not on your best one.',
      ], key: 'Consistency beats intensity.' },
      { id: 'm10-check', type: 'check', title: 'A quick check', q: 'Which rhythm is best for your first 90 days?', options: ['Twice a day for two weeks, then a break', 'Four posts a week, every week', 'Whenever you feel inspired'], right: 1, why: 'Four a week for 90 days beats fourteen in one week and silence after. People trust what keeps showing up.' },
      { id: 'm10-journal', type: 'journal', title: 'Your content', min: 15, prompts: [
        { id: 'w4-rhythm', q: 'Your posting rhythm, the one you can keep on a bad week.' },
        { id: 'w3-ideas', q: 'Your 30 content ideas.', hint: 'Stuck? The Creator bank in Tools has hundreds you can copy.' },
        { id: 'w4-hooks', q: 'Your 20 hooks.' },
        { id: 'w5-hour', q: 'When is your weekly content hour, and what happens in it?' },
      ] },
      { id: 'm10-plan', type: 'do', title: 'Make your 30-day content plan', min: 5, body: 'One idea for every day, made from the brand you just built. You can change any of it. When you are done, use the button at the top to come back here.', link: { href: '#plan', label: 'Open my content plan' } },
      { id: 'm10-offer', type: 'brand-lesson', title: 'How you get paid', school: 'offer', min: 3 },
      { id: 'm10-offer-a', type: 'brand-answer', title: 'Your first offer', school: 'offer', min: 15 },
      { id: 'm10-end', type: 'journal', title: 'Look how far you have come', min: 10, prompts: [
        { id: 'd90-reflect', q: 'Who were you on day 1, and who are you now?' },
        { id: 'd90-next', q: 'Your next 90 days.' },
      ] },
      { id: 'm10-affirm', type: 'affirm', title: 'Say it out loud', text: 'I know my worth. Then I charge it.', note: 'One last time, as her. Three times.' },
    ],
  },
];

// The 1:1: three sessions with Allaia, one for each part of the course.
export const sessions: { n: number; part: 1 | 2 | 3; title: string; about: string; prep: { id: string; q: string }[] }[] = [
  { n: 1, part: 1, title: 'Identity', about: 'We go through your story, what lights you up and your purpose, until you really understand who you are.', prep: [{ id: 'c-s1-prep', q: 'What do you most want to understand about yourself?' }] },
  { n: 2, part: 2, title: 'Tapping into goddess frequency', about: 'We build the woman. Your habits, your routines, your confidence, and a life that matches her.', prep: [{ id: 'c-s2-prep', q: 'Where does your life not match who you are yet?' }] },
  { n: 3, part: 3, title: 'Personal brand', about: 'We put you out there. We go through your brand together: your niche, your page, your content and your first way to be paid.', prep: [{ id: 'c-s3-prep', q: 'What feels unclear or scary about being visible?' }] },
];

// Journal prompts from the live weeks that are not in a module.
export const courseNoteIds = new Set(courseModules.flatMap((m) => m.steps.flatMap((s) => (s.type === 'journal' ? s.prompts.map((p) => p.id) : []))));
