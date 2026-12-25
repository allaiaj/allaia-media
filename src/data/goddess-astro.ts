// The Goddess Chart: each member's natal chart, read as a creator brand.
// Written in Allaia's voice (docs/STYLE-GUIDE.md): sentence case, no
// exclamation marks, no forbidden words.
//
// Each sign is read through the lens of the planet that sits in it:
//   Sun      -> essence    (the brand you are here to build)
//   Rising   -> aesthetic  (how they see you first) + palette
//   Moon     -> nourish    (what feeds you, so you can keep creating)
//   Mercury  -> voice      (how you write and speak)
//   Venus    -> receive    (your beauty, your pleasure, how money comes)
//   Mars     -> action     (how you show up and post)
//   Jupiter  -> growth     (where luck meets you)
//   Saturn   -> lesson     (the discipline that makes you)
//   Midheaven-> known      (the work you are known for)

export type SignRead = {
  keywords: [string, string, string];
  essence: string;
  aesthetic: string;
  palette: [string, string][]; // [name, hex]
  voice: string;
  receive: string;
  action: string;
  nourish: string;
  growth: string;
  lesson: string;
  known: string;
  affirmation: string;
  content: [string, string, string];
};

export const signReads: SignRead[] = [
  // Aries
  {
    keywords: ['Bold', 'First', 'Alive'],
    essence: 'Your brand is the woman who goes first. People follow you because you move before you are ready and make it look like a choice.',
    aesthetic: 'They see energy before they see anything else. Clean lines, strong colour, a face that looks straight into the lens.',
    palette: [['Lipstick red', '#B8323A'], ['Warm white', '#F7F1E8'], ['Gold', '#C9A15B']],
    voice: 'Short, direct, first line first. You do not warm up in a caption. You start with the point.',
    receive: 'You receive when you ask outright. Your beauty is in movement: the walk, the gym, the face after a run. Money comes when you name the number first.',
    action: 'You post in bursts of fire. Batch when you are on, rest when you are not, and never apologise for the gap.',
    nourish: 'Movement feeds you. A hard workout, a new place, a decision made today. Stillness for too long empties you.',
    growth: 'Luck meets you when you start before anyone gives permission. New projects, new niches, first to the trend.',
    lesson: 'Finishing. Your discipline is staying with one thing past the exciting part.',
    known: 'You are known for starting things. Launches, challenges, firsts. Your offer is the push.',
    affirmation: 'I go first, and the life I want follows me.',
    content: ['A 30-day challenge you start today, on camera', 'The first time you did something scary, told in one reel', 'Morning workout to coffee to work, no talking, just pace'],
  },
  // Taurus
  {
    keywords: ['Sensual', 'Steady', 'Rich'],
    essence: 'Your brand is pleasure with standards. You make slow, beautiful living look like the smartest decision a woman can make.',
    aesthetic: 'They see texture and calm. Linen, skin, soft light, good food on a heavy plate. Nothing rushed in the frame.',
    palette: [['Sage', '#9AA58A'], ['Cream', '#F3EBDD'], ['Rose clay', '#C8907A']],
    voice: 'Warm and unhurried. You describe how something feels, tastes and smells, and people stay to read it.',
    receive: 'You receive through the senses. Beauty for you is skin, scent and comfort. Money comes slowly and stays, so build what lasts.',
    action: 'Steady beats loud. Same days, same time, every week. Your consistency is your algorithm.',
    nourish: 'A long meal, a bath, clean sheets, your body touched by nature. Rush drains you.',
    growth: 'Luck meets you in what you build slowly: savings, assets, a body of work that compounds.',
    lesson: 'Change. Your discipline is moving when the comfortable thing stops working.',
    known: 'You are known for taste. Your offer is how to live beautifully and well.',
    affirmation: 'I am worth the slow, rich life I am building.',
    content: ['A sensory morning routine with sound turned up', 'The five things in your home that make you feel expensive', 'What you eat in a day, plated like a restaurant'],
  },
  // Gemini
  {
    keywords: ['Curious', 'Quick', 'Bright'],
    essence: 'Your brand is the woman who always knows something interesting. People come for the ideas and stay for how you say them.',
    aesthetic: 'They see playfulness. Light colours, quick cuts, a face that is mid-sentence, two outfits in one day.',
    palette: [['Butter yellow', '#EDD58C'], ['Sky', '#BFD5E2'], ['Ivory', '#FAF6EE']],
    voice: 'Fast, witty, conversational. You write like you talk to your best friend, and that is the hook.',
    receive: 'You receive through conversation. Beauty for you is a sharp mind and a good outfit. Money comes through many small streams.',
    action: 'Variety keeps you posting. Rotate formats: talking, text, carousel, voice note. Boredom is your only enemy.',
    nourish: 'A new idea, a good conversation, a book you cannot put down. Silence for too long makes you restless.',
    growth: 'Luck meets you in your words: writing, teaching, short form, anything you say out loud.',
    lesson: 'Depth. Your discipline is choosing one message and saying it a hundred ways.',
    known: 'You are known for your ideas. Your offer is information made beautiful.',
    affirmation: 'My words open doors, and I walk through every one.',
    content: ['Three things I learned this week, fast cuts', 'Answering your questions in a voice note style reel', 'The book, podcast or idea that changed how I work'],
  },
  // Cancer
  {
    keywords: ['Intuitive', 'Nurturing', 'Deep'],
    essence: 'Your brand is home. Women feel safe with you, and that trust is the most valuable thing a creator can build.',
    aesthetic: 'They see softness. Moonlight tones, home scenes, family, water, the inside of your life.',
    palette: [['Pearl', '#EEE8E0'], ['Moon silver', '#C9CCD3'], ['Shell pink', '#E9C9C0']],
    voice: 'Personal and tender. You write from memory and feeling, and people tell you it made them cry.',
    receive: 'You receive when you feel safe. Beauty for you is care: skincare, cooking, a home that holds you. Money comes through loyalty, so look after your people.',
    action: 'You post with the moon. More when you feel full, less when you need to retreat. Plan around your cycles.',
    nourish: 'Home, water, the people who knew you before. A night in with your rituals refills you completely.',
    growth: 'Luck meets you through your community and your home: family content, real estate, the women who trust you.',
    lesson: 'Boundaries. Your discipline is caring for yourself first, every time.',
    known: 'You are known for making women feel held. Your offer is care, guidance and belonging.',
    affirmation: 'I am safe to be seen, and I am safe to receive.',
    content: ['My night routine when I need to feel held', 'A letter to the version of me from five years ago', 'Behind the scenes of the home I am creating'],
  },
  // Leo
  {
    keywords: ['Radiant', 'Generous', 'Seen'],
    essence: 'Your brand is you, fully on. You are not here to hide behind the content. You are the content, and that is the gift.',
    aesthetic: 'They see glow. Golden hour, gold jewellery, hair that moves, a smile that fills the frame.',
    palette: [['Honey gold', '#D9A963'], ['Sunset coral', '#E29A7A'], ['Warm cream', '#F7EBD8']],
    voice: 'Warm, confident, a little dramatic. You tell stories with yourself at the centre, and people love it.',
    receive: 'You receive through being celebrated. Beauty for you is glamour and glow. Money comes when you stop playing small with your prices.',
    action: 'Show your face. Talking reels, lives, stories every day. The camera loves you when you love it back.',
    nourish: 'Being seen and appreciated. Play, dressing up, sunshine, people who light up when you walk in.',
    growth: 'Luck meets you when you take the stage: lives, launches, your face on the thing.',
    lesson: 'Humility without hiding. Your discipline is showing up even when nobody claps.',
    known: 'You are known for presence. Your offer is confidence, visibility and how to shine.',
    affirmation: 'I am meant to be seen, and I let myself shine fully.',
    content: ['Get ready with me for a night I am excited about', 'The moment I decided to stop hiding', 'A talking reel with only one line: the thing you needed to hear'],
  },
  // Virgo
  {
    keywords: ['Precise', 'Devoted', 'Refined'],
    essence: 'Your brand is the woman who has it handled. Systems, rituals, the clean version of a beautiful life.',
    aesthetic: 'They see order. Neutral tones, flat lays, clean counters, details that are exactly right.',
    palette: [['Oat', '#E6DCCB'], ['Olive', '#8E8F6E'], ['Soft white', '#FBF8F2']],
    voice: 'Clear and useful. Lists, steps, the exact thing to do. People save your posts.',
    receive: 'You receive through being useful and well cared for. Beauty for you is clean and healthy. Money comes through skill, so price your expertise.',
    action: 'Systems make you consistent. A content calendar, templates, batch days. Then let it be good enough.',
    nourish: 'Order, health and quiet. A clean space, a walk, a routine done well.',
    growth: 'Luck meets you through your craft: wellness, routines, the tiny details nobody else teaches.',
    lesson: 'Perfection. Your discipline is posting before it is perfect.',
    known: 'You are known for your method. Your offer is the system that makes it easy.',
    affirmation: 'I am already enough, and my work is already worthy.',
    content: ['My exact weekly reset, step by step', 'The template I use for every post (save this)', 'Five small habits that changed my body'],
  },
  // Libra
  {
    keywords: ['Graceful', 'Magnetic', 'Balanced'],
    essence: 'Your brand is beauty and harmony. You make elegance feel possible for every woman who watches you.',
    aesthetic: 'They see grace. Soft pinks and blues, symmetry, beautiful people and places, art in every frame.',
    palette: [['Blush', '#E9C3BE'], ['Powder blue', '#C3D3DE'], ['Pearl', '#F4EEE6']],
    voice: 'Charming and diplomatic. You write beautifully and invite people in, never push.',
    receive: 'You receive through partnership and beauty. Brand collaborations come naturally to you. Money comes when you value your taste.',
    action: 'Collaborate. Duets, partner content, brand work, interviews. You are at your best with another person in the frame.',
    nourish: 'Beauty and peace. A lovely room, a gallery, flowers, a date. Conflict drains you fast.',
    growth: 'Luck meets you through partnerships: brands, collaborations, the right women beside you.',
    lesson: 'Decision. Your discipline is choosing, even when every option is pretty.',
    known: 'You are known for your eye. Your offer is style, aesthetic and how to be magnetic.',
    affirmation: 'I am magnetic, and beautiful opportunities choose me.',
    content: ['Three outfits, one piece, styled for a whole week', 'Romanticise my week with me', 'The brand collab I said yes to, and the one I said no to'],
  },
  // Scorpio
  {
    keywords: ['Magnetic', 'Intense', 'Transformed'],
    essence: 'Your brand is transformation. You have been through something, you came out different, and women want to know how.',
    aesthetic: 'They see mystery. Dark tones, low light, red lips, a look that holds something back.',
    palette: [['Bordeaux', '#6E2433'], ['Espresso', '#3B2A24'], ['Candle gold', '#C99A5B']],
    voice: 'Honest and deep. You say the thing others will not, and that is why they trust you.',
    receive: 'You receive through depth and trust. Beauty for you is power and seduction. Money comes through investments, shared resources and deep work.',
    action: 'Fewer, stronger posts. One true story beats ten safe ones. Go deep, not wide.',
    nourish: 'Privacy, intensity, real connection. Alone time to process, then one conversation that goes all the way down.',
    growth: 'Luck meets you in the deep end: transformation stories, money, psychology, the taboo.',
    lesson: 'Trust. Your discipline is letting people in before you are sure.',
    known: 'You are known for transformation. Your offer is the before and after.',
    affirmation: 'I rise from everything, and I am more powerful every time.',
    content: ['The version of me I left behind, told honestly', 'The thing nobody tells you about starting over', 'A slow, dark get ready with me for a night out'],
  },
  // Sagittarius
  {
    keywords: ['Free', 'Adventurous', 'Wise'],
    essence: 'Your brand is freedom. Travel, ideas, a life without walls. You make women believe the world is bigger than their town.',
    aesthetic: 'They see horizons. Airports, beaches, sunsets, a woman walking away from the camera into somewhere new.',
    palette: [['Terracotta', '#B85542'], ['Sand', '#E7D3B5'], ['Ocean', '#5E8C9A']],
    voice: 'Big, funny and honest. You teach while you tell stories, and you always find the lesson.',
    receive: 'You receive through freedom. Beauty for you is sun on skin and somewhere new. Money comes through travel, teaching and anything far away.',
    action: 'Post from wherever you are. Your content is your life on the move, so film it as it happens.',
    nourish: 'Space and adventure. A trip, a new language, a big view, a long drive with music.',
    growth: 'Luck meets you abroad and in teaching: travel content, courses, anything that widens minds.',
    lesson: 'Commitment. Your discipline is staying with your platform the way you stay with a trip.',
    known: 'You are known for the vacation life. Your offer is freedom, travel and the life without limits.',
    affirmation: 'I am free, and the whole world is open to me.',
    content: ['A day in my life in a new city, no talking', 'What travel taught me about money', 'Pack with me for a month away'],
  },
  // Capricorn
  {
    keywords: ['Ambitious', 'Elegant', 'Built'],
    essence: 'Your brand is success with standards. You make building an empire look elegant, and women want your discipline.',
    aesthetic: 'They see quiet luxury. Black, camel, tailoring, an office with a view, nothing loud.',
    palette: [['Camel', '#B9946B'], ['Charcoal', '#3A3530'], ['Ivory', '#F6F0E6']],
    voice: 'Clear, authoritative, a little dry. You give real numbers and real advice, and people respect it.',
    receive: 'You receive through achievement. Beauty for you is classic and timeless. Money comes through long-term strategy and status.',
    action: 'Show the work. Process, numbers, milestones. Consistency is your superpower and your proof.',
    nourish: 'Achievement and structure. A finished task, a plan, a long walk alone with your goals.',
    growth: 'Luck meets you through your reputation: authority content, business, the long game.',
    lesson: 'Softness. Your discipline is resting before you have earned it.',
    known: 'You are known for results. Your offer is the strategy that builds a real business.',
    affirmation: 'I build what lasts, and I enjoy every level of it.',
    content: ['My numbers this month, honestly', 'The schedule that runs my business', 'Five rules I live by as a woman who builds'],
  },
  // Aquarius
  {
    keywords: ['Original', 'Visionary', 'Free-thinking'],
    essence: 'Your brand is the future. You do it differently on purpose, and the women who are tired of the same thing find you.',
    aesthetic: 'They see the unexpected. Chrome, electric blue, odd angles, an outfit nobody else would wear.',
    palette: [['Electric blue', '#4F7DB8'], ['Silver', '#CCD0D6'], ['White', '#FBFBF9']],
    voice: 'Clever, unusual, a little detached. You share ideas that make people stop and think.',
    receive: 'You receive through freedom and friendship. Beauty for you is individuality. Money comes through technology, community and new ideas.',
    action: 'Experiment. New formats, new tools, AI, trends before they are trends. You are made for being early.',
    nourish: 'Friends, causes and freedom. Your people, an idea bigger than you, room to be strange.',
    growth: 'Luck meets you through community and tech: groups, AI, online everything.',
    lesson: 'Feeling. Your discipline is letting people see your heart, not only your mind.',
    known: 'You are known for your vision. Your offer is the new way of doing things.',
    affirmation: 'I am the woman from the future, and I live there now.',
    content: ['How I use AI to run my brand', 'An unpopular opinion about the creator world', 'What my life looks like in five years, described as if it is today'],
  },
  // Pisces
  {
    keywords: ['Dreamy', 'Intuitive', 'Spiritual'],
    essence: 'Your brand is magic. Spirituality, imagination and softness. You make women believe in something again.',
    aesthetic: 'They see a dream. Water, pastels, soft focus, flowing fabric, light through a window.',
    palette: [['Lilac', '#C9B8D8'], ['Sea glass', '#A9CFC9'], ['Opal', '#F3EEF2']],
    voice: 'Poetic and intuitive. You write like you are talking to someone in their dreams.',
    receive: 'You receive through surrender. Beauty for you is soft, romantic and spiritual. Money comes through creativity and trusting your intuition.',
    action: 'Flow, then structure. Create when inspired, then let a system post it. Your best work comes from feeling.',
    nourish: 'Water, music, sleep and solitude. Meditation, the ocean, a bath with candles.',
    growth: 'Luck meets you through spirituality and art: rituals, meditation, music, anything that feels like magic.',
    lesson: 'Structure. Your discipline is giving your dreams a schedule.',
    known: 'You are known for your magic. Your offer is healing, rituals and spiritual guidance.',
    affirmation: 'I trust what I feel, and the universe answers me.',
    content: ['My full moon ritual, filmed slowly', 'A guided affirmation reel in my own voice', 'The sign I asked for, and the day it came'],
  },
];

export const planetRoles: Record<string, { label: string; field: keyof SignRead; short: string }> = {
  sun: { label: 'Your brand essence', field: 'essence', short: 'Who you are here to be' },
  asc: { label: 'How they see you first', field: 'aesthetic', short: 'Your look, your first impression' },
  moon: { label: 'What feeds you', field: 'nourish', short: 'Your emotional needs and rituals' },
  mercury: { label: 'Your voice', field: 'voice', short: 'How you write and speak' },
  venus: { label: 'How you receive', field: 'receive', short: 'Beauty, pleasure and money' },
  mars: { label: 'How you show up', field: 'action', short: 'Your energy and posting rhythm' },
  jupiter: { label: 'Where luck meets you', field: 'growth', short: 'Where you grow most easily' },
  saturn: { label: 'Your discipline', field: 'lesson', short: 'The lesson that builds you' },
  mc: { label: 'The work you are known for', field: 'known', short: 'Your offer and your reputation' },
};

export const outerPlanets: Record<string, string> = {
  uranus: 'Your generation’s way of breaking rules.',
  neptune: 'Your generation’s dream.',
  pluto: 'Your generation’s transformation.',
};

// Whole sign houses: the area of life each house rules, and what to create
// when the Moon moves through it.
export const houses: { area: string; today: string }[] = [
  { area: 'self, body and image', today: 'Show your face. A talking reel or a get ready with me lands today.' },
  { area: 'money, worth and values', today: 'Talk about money, prices or what you value. Update your rates.' },
  { area: 'voice, writing and ideas', today: 'Write. Captions, hooks, a newsletter. Your words are sharp today.' },
  { area: 'home, roots and family', today: 'Film at home. Your space, your rituals, your softer side.' },
  { area: 'creativity, pleasure and play', today: 'Play. Try a trend, a new format, something just for fun.' },
  { area: 'routines, health and work', today: 'Batch and organise. Film your routine, plan the week, clean the calendar.' },
  { area: 'partnerships and collaborations', today: 'Pitch a brand, reply to a collab, film with someone else.' },
  { area: 'depth, shared money and transformation', today: 'Tell a true story. Your before and after, honestly.' },
  { area: 'travel, learning and big ideas', today: 'Teach something, or film somewhere new. Share the lesson.' },
  { area: 'career, reputation and public image', today: 'Post your most professional work. Results, offers, authority.' },
  { area: 'community, friends and the future', today: 'Show up in the community. Comment, connect, post a win.' },
  { area: 'rest, dreams and the unseen', today: 'Rest and dream. Journal, meditate, plan quietly. Post less today.' },
];

export const elementStyles: Record<string, { title: string; body: string }> = {
  Fire: { title: 'Fire leads your chart', body: 'Your content works when it has energy: your face, your voice, big moments. Post with passion, rest without guilt.' },
  Earth: { title: 'Earth leads your chart', body: 'Your content works when it is real and useful: routines, results, beautiful things. Consistency is your magic.' },
  Air: { title: 'Air leads your chart', body: 'Your content works when it is full of ideas: talking, teaching, writing. Say the thing and let people discuss it.' },
  Water: { title: 'Water leads your chart', body: 'Your content works when it is felt: stories, rituals, softness. Your emotion is your algorithm.' },
};

export const chartNotes = {
  houses: 'Houses use the whole sign system: your rising sign is your first house, the next sign your second, and so on.',
  noTime: 'Without a birth time there is no rising sign, Midheaven or houses, and the Moon is shown for noon. Ask your mother, or check your birth certificate, then add it.',
  privacy: 'Your birth details stay on this phone. Only your sun, moon and rising signs are shared with the community, and only if you choose. If you share part 1 with Allaia before a 1:1, she sees the signs in your chart too.',
};
