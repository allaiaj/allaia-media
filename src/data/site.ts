// Allaia Power — central site data
// All copy here is verbatim from the brief or written to the voice rules.
// No fabrication. Every claim is something Allaia has actually done.

export const site = {
  name: 'Allaia',
  brand: 'Allaia Power',
  legalEntity: 'ALLAIA Media',
  domain: 'allaiamedia.com',
  url: 'https://allaiamedia.com',
  tagline: 'Know your worth. Then charge it.',
  positioning:
    'Identity-led work for women building it underneath. Slow, deliberate, quietly compounding.',

  cities: ['Dubai', 'Bali'],

  // Stan Store routes (per JUDGEMENT_CALLS §3)
  // Note: `application` is now an email-based mailto, not a Stan link.
  // Stan houses the book + free downloads only — private-practice
  // applications come straight to Allaia's inbox.
  stan: {
    base: 'https://stan.store/allaia',
    book: 'https://stan.store/allaia',
    // Application now routes to the on-page application quiz.
    application: '#apply',
    // Kept as a "prefer email?" fallback under the quiz.
    applicationMailto:
      'mailto:allaiapower@gmail.com' +
      '?subject=' + encodeURIComponent('Application — Goddess Creator 1:1 Program') +
      '&body=' + encodeURIComponent(
        [
          'Hi Allaia,',
          '',
          'I would like to apply for the Goddess Creator 1:1 Program.',
          '',
          'Name —',
          'Instagram —',
          'Where I am based —',
          '',
          'What I am building, in a sentence —',
          '',
          'Where I am right now (the real version, not the LinkedIn one) —',
          '',
          'What has felt blocked, hard, or unspeakable —',
          '',
          'Why now —',
          '',
          'Thank you.',
        ].join('\n')
      ),
  },

  // External brand handles
  instagram: 'https://instagram.com/allaia.power',
  instagramArt: 'https://instagram.com/allaia.art',
  tiktok: 'https://tiktok.com/@allaiaj',
  youtube: 'https://www.youtube.com/@allaiaj',
  youtubeHandle: '@allaiaj',
  youtubeChannelId: 'UCnqP-tsoaQL7K_gUcCd-URQ',
  youtubeBio:
    'Psychology. Manifestation. Becoming your highest self. The psychology behind why your life is not changing — and the exact shifts that change everything.',
  // Featured long-form — Allaia can swap to a different ID anytime.
  youtubeFeatured: {
    video_id: '2OgR9fYThrw',
    title: 'How to quantum leap to a new reality.',
    description:
      'The deepest entry on the channel — twenty-two minutes on the exact shifts that move a life from where it is to where you have already pictured it. Slow, deliberate, identity-led.',
    duration: 'Long-form · 22 min',
    thumbnail: '/img/youtube/2OgR9fYThrw-max.jpg',
  },

  // Email
  email: 'allaiapower@gmail.com',

  // OG / SEO
  og: {
    title: 'Allaia',
    description:
      'Author. Coach. Artist. I teach women to embody the goddess archetype and build a brand that pays them.',
    image: '/img/og/allaia-og.jpg',
  },
};

export const identities = [
  {
    key: 'author',
    label: 'Author',
    context: 'Become Her',
    body: 'A debut. Five parts. The book that holds everything else.',
    href: '/book',
    cta: 'The book',
    figure: 'FIG. 01',
    image: '/img/portraits/DV2vp-hiJzx.jpg',
    alt: '',
  },
  {
    key: 'operator',
    label: 'Coach',
    context: 'The goddess archetype',
    body: 'I coach women to embody the goddess archetype and build a brand that pays them. One to one, and in the Club.',
    href: '/goddess-creator-1-1',
    cta: 'The 1:1 Program',
    figure: 'FIG. 02',
    image: '/img/portraits/DWlfa4-lOuC.jpg',
    alt: '',
  },
  {
    key: 'artist',
    label: 'Artist',
    context: '@allaia.art · The Rupture',
    body: 'Mixed-media on canvas. The pieces hold what the writing cannot.',
    href: '/art',
    cta: 'The work',
    figure: 'FIG. 03',
    image: '/img/art/DZXMu3ljwuS.jpg',
    alt: '',
  },
  {
    key: 'creator',
    label: 'Creator',
    context: '@allaia.power',
    body: 'A diary in motion. Posted on the days the work allows.',
    href: site.instagram,
    cta: 'Instagram',
    figure: 'FIG. 04',
    image: '/img/portraits/DXdmLBNFHa8.jpg',
    alt: '',
  },
] as const;

export const navItems = [
  // The 1:1 program leads. The group program is off the website for now
  // (/goddess-creator-program redirects to the 1:1 page in vercel.json).
  { label: '1:1 Program', href: '/goddess-creator-1-1' },
  { label: 'Brand collabs', href: '/brand-collabs' },
  { label: 'The Club', href: '/club' },
  { label: 'Book', href: '/book' },
  { label: 'Press', href: '/press' },
  { label: 'About', href: '/about' },
] as const;

export const heroBeats = {
  eyebrow: 'AUTHOR · OPERATOR · ARTIST',
  wordmark: 'Allaia',
  tagline: site.tagline,
  bookCue: 'Become her — a debut',
  ctas: [
    { label: 'The book', href: site.stan.book, primary: true, external: true },
    { label: 'Goddess Creator 1:1 Program', href: '/goddess-creator-1-1', primary: false, external: false },
  ],
};

export const editorialOpening = {
  eyebrow: 'The work',
  lead: 'I build personal brands.',
  sub: 'For impact. For freedom. For a life that feels like a vacation.',
  body: 'The main work now is a private practice — six weeks, one to one. First we build the woman: the morning and evening routines of becoming her, and the limiting beliefs you leave behind. Then the brand around her — positioning, voice, rhythm — so you can leave the 9-to-5, earn from what you love, and live the life you actually dream about, whatever your niche.',
  body2:
    'The goal is impact and freedom: income from your passion, a name that opens doors, and the kind of life where most days feel a little like a vacation. The book, the collaborations, the numbers — those are the receipts that the method works.',
  ctas: [
    { label: 'Goddess Creator 1:1 Program', href: '/goddess-creator-1-1', primary: true, external: false },
    { label: 'The book', href: '/book', primary: false, external: false },
  ],
};

// Become Her — the book anchor
export const book = {
  title: 'Become Her',
  subtitle: 'A debut — out now',
  meta: 'OUT NOW · 91,294 WORDS · 22 CHAPTERS',
  // Drop the real cover at public/img/book/become-her-cover.jpg and set
  // this to that path. Until then the CSS-typeset cover renders on its own
  // (no <img> is emitted, so no 404 on every page).
  cover: null as string | null,
  blurb:
    'Identity-led work for women who are tired of performing. Five parts. Twenty-two chapters. The foundational work behind everything else on this site.',
  endorsement: {
    quote:
      'The work is becoming who you are about to be. This book is the long letter for the women already doing it — and the slow first read for the women who are about to begin.',
    attribution: '— From the foreword',
  },
  cta: {
    label: 'Read the book',
    href: site.stan.book,
  },
};

// Goddess Creator 1:1 Program — 1:1 practice (identity-led; Allaia's own words, Dec 2026)
// The New Year 2027 intake. 6 women in total. One place is already taken, so 5
// are left. Lower `left` by hand each time a place is filled: it must stay true.
export const intake = {
  women: 6,
  left: 5,
  closes: '5 January',
  dayOne: '7 January',
  closedAt: '2027-01-06T00:00:00+04:00', // end of 5 January, Dubai time
  closedText: 'Applications for 7 January have closed. Apply for the next opening.',
  // The 1:1 price. Founding is for this New Year intake; regular comes after.
  founding: '$1,555',
  regular: '$3,333',
};
const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
export const intakeLeft = intake.left === 1 ? 'One place left' : `${NUM[intake.left]} places left`;

export const oneToOne = {
  eyebrow: 'GODDESS CREATOR 1:1 PROGRAM · 6 WEEKS · BY SELECTION',
  heading: {
    pre: 'Become the woman you are here for.',
    italic: 'Then build the brand from her.',
  },
  lead:
    'The dream life starts with who you are. In six weeks one to one, we find your inner voice, manifest a life you love, design the habits and rituals that keep you in it, help you embody the goddess inside you, and then build a personal brand from who you actually are. Not from a trend. Not from someone else’s idea of the perfect brand.',
  lead2:
    'By selection. I take on only the few I see real potential in, so the work can go deep.',
  chapters: [
    {
      n: '01',
      title: 'Identity work',
      body: 'Find your inner voice, or return to it. Your deepest desires, your deepest goals, your highest purpose. Your quizzes and your natal chart show me your strengths and weaknesses, your aesthetic from your rising and Venus signs, and how to show up in public from your midheaven.',
    },
    {
      n: '02',
      title: 'Your dream life',
      body: 'We manifest a life you never need a vacation from, then we design it around you. We plan your morning, fitness and evening routines, your rituals (manifestation, affirmations, full moons), your dates with yourself and your girlfriends. Even where in the world you live.',
    },
    {
      n: '03',
      title: 'The goddess',
      body: 'Athena, Aphrodite, Lakshmi, Kali. Goddesses are all different, and there is no blueprint. Except that you are sovereign: consistent, authentic, and never shrinking for anyone.',
    },
    {
      n: '04',
      title: 'Your personal brand',
      body: 'Everything I know about content: length, scripting, talking heads, the perfect photos and videos, camera settings, posting times, hooks and your niche. Then your offer and brand deals, based on your goals.',
    },
    {
      n: '05',
      title: 'AI and systems',
      body: 'For the woman with a 9-to-5, a business or a family. AI that reaches out to 30 to 50 brands a day for you, automated, and your website and offer page built with AI. So it never feels like another job.',
    },
    {
      n: 'BONUS',
      title: 'The Goddess Creator Club',
      body: 'Then I let you go, but you never leave the community. Everyone shares their wins, in-person retreats are coming very soon, and group coaching runs seasonally.',
    },
  ],
  outcomes: [
    'Your inner voice, loud enough that the noise becomes background',
    'Your dream life written down, and a manifestation practice you love',
    'Your natal chart read: strengths, weaknesses, your aesthetic and public image',
    'Routines and rituals designed around who you are',
    'A goddess who is sovereign, consistent and never shrinks',
    'A personal brand built on you, not on a trend',
    'Your offer, and your system for brand deals',
    'AI and automations so it never feels like another job',
  ],
  format: { label: 'Format', value: 'Weekly 1:1' },
  length: { label: 'Length', value: '6 weeks' },
  seats: { label: 'Seats', value: '6 women' },
  access: { label: 'Founding price', value: '$1,555 · then $3,333' },
  intake: { label: 'Day 1', value: '7 January 2027' },
  closing:
    'I want this to be the guide for every woman to build herself as the woman she wants to be. Not as me. As the woman she is here to become.',
  // CTA routes to the on-page application quiz (#apply on /goddess-creator-1-1).
  cta: {
    label: 'Apply now',
    href: '/goddess-creator-1-1#apply',
  },
};

// Goddess Creator Club — community waitlist (no launch date — opening by application)
export const circle = {
  eyebrow: 'COMMUNITY · WAITLIST OPEN',
  heading: 'Goddess Creator Club.',
  lead:
    'For the woman embodying her goddess, and the life that comes to meet her.',
  body:
    'A personal brand that pays you. The money, being seen and a life that feels like a vacation. The right women around you, and the random days the universe spoils you. A club where we build it, together.',
  cta: { label: 'Join the waitlist', href: '/club' },
};

// Instagram Reels — the diary in motion, with real view counts.
// IG won't let me scrape post URLs, so these are slots Allaia fills in.
// To wire a reel: paste the post URL from your IG (the part ending in
// /reel/SHORTCODE/) into `permalink`. The IG embed widget renders the
// full reel card with view + like counts inline. Update the captions
// to match.
//
// Example: 'https://www.instagram.com/reel/C8sXyZ9aBcD/'
// IG reels — clean editorial cards. The cover frame is fetched from
// instagram and lives in /public/img/instagram/. We show the frame +
// a quiet caption + a play icon. The like counts are NOT shown here
// (they belong to /brand-collabs as proof). Tap → opens the reel on IG.
export const instagramReels = [
  {
    permalink: 'https://www.instagram.com/reel/DYe7mNNsztZ/',
    poster: '/img/instagram/reel-DYe7mNNsztZ.jpg',
    likes: 49111,
  },
  {
    permalink: 'https://www.instagram.com/reel/DWk5dvejGdm/',
    poster: '/img/instagram/reel-DWk5dvejGdm.jpg',
    likes: 9083,
  },
  {
    permalink: 'https://www.instagram.com/reel/DZTyZlzMrJO/',
    poster: '/img/instagram/reel-DZTyZlzMrJO.jpg',
    likes: 7835,
  },
  {
    permalink: 'https://www.instagram.com/reel/DZTtOngsOBG/',
    poster: '/img/instagram/reel-DZTtOngsOBG.jpg',
    likes: 7081,
  },
  {
    permalink: 'https://www.instagram.com/reel/DY44G_Gs6rU/',
    poster: '/img/instagram/reel-DY44G_Gs6rU.jpg',
    likes: 9208,
  },
] as const;

// YouTube Shorts — kept as a secondary surface on /watch.
// Used when IG embeds aren't loaded (cookie consent, etc.).
export const youtubeShorts = [
  {
    video_id: '2SlojnJ92gY',
    caption: 'Act like HER. Daily.',
    thumbnail: '/img/youtube/2SlojnJ92gY-max.jpg',
  },
  {
    video_id: 'kMmCqM4_fM8',
    caption: 'The woman who puts herself first is not selfish. She is finally available.',
    thumbnail: '/img/youtube/kMmCqM4_fM8-max.jpg',
  },
  {
    video_id: 'BOnSE7mpYFM',
    caption: 'Freedom is not a fantasy. It is a decision.',
    thumbnail: '/img/youtube/BOnSE7mpYFM-max.jpg',
  },
  {
    video_id: 'gs2cF51OcBg',
    caption: 'Turning the pain into wisdom.',
    thumbnail: '/img/youtube/gs2cF51OcBg-max.jpg',
  },
  {
    video_id: 'hfOlRVhgGU8',
    caption: 'Reminder — you are that girl.',
    thumbnail: '/img/youtube/hfOlRVhgGU8-max.jpg',
  },
  {
    video_id: 'UVjpuW2JLFA',
    caption: 'Where you should put your energy.',
    thumbnail: '/img/youtube/UVjpuW2JLFA-max.jpg',
  },
] as const;

// More long-form videos for /watch — three after the featured.
export const youtubeMore = [
  {
    video_id: 'EN9oUoysqmM',
    title: 'Modern dating is a scam — part 1.',
    subtitle: 'The diagnosis. The conversation nobody on the app is willing to start.',
    thumbnail: '/img/youtube/EN9oUoysqmM-max.jpg',
  },
  {
    video_id: 'wjcdFmLD6XM',
    title: 'Modern dating is a scam — part 2.',
    subtitle: 'The part nobody on the app is willing to say.',
    thumbnail: '/img/youtube/wjcdFmLD6XM-max.jpg',
  },
  {
    video_id: 'w2JdvsGhlDw',
    title: 'Ten things classy women never do.',
    subtitle: 'On how to be feminine without performing femininity.',
    thumbnail: '/img/youtube/w2JdvsGhlDw-max.jpg',
  },
] as const;

// Newsletter
export const newsletter = {
  eyebrow: 'THE WORK · IN YOUR INBOX',
  heading: {
    pre: 'Slow writing.',
    italic: 'Occasional.',
  },
  body:
    'No funnels. No "limited time only" subject lines. The kind of email worth reading on a Sunday morning, on a balcony, with no agenda.',
  placeholder: 'your email address',
  cta: 'Subscribe',
};

// Closing CTA tiles
export const closingTiles = [
  {
    eyebrow: 'THE BOOK',
    title: 'Become Her',
    sub: 'Out now — on Stan',
    href: site.stan.book,
    external: true,
  },
  {
    eyebrow: 'GODDESS CREATOR CLUB · 1:1',
    title: 'Goddess Creator 1:1 Program',
    sub: 'Six weeks, one to one — by selection',
    href: '/goddess-creator-1-1',
    external: false,
  },
  {
    eyebrow: 'INSTAGRAM',
    title: '@allaia.power',
    sub: 'The diary, in motion',
    href: site.instagram,
    external: true,
  },
] as const;

// Press features — selected pieces about Allaia. The home page surfaces
// the first one; the dedicated /press page shows the full list.
export const pressFeatures = [
  {
    outlet: 'Gulf Magazine',
    section: 'Lifestyle',
    date: '2026-05-14',
    dateLabel: 'May 2026',
    author: 'Akshat Kanitkar',
    readingTime: '4 min read',
    headline:
      'Luise Allaiaj Expands ALLAIA Media Across Dubai and US Markets',
    dek:
      'A rising entrepreneur whose journey reflects discipline, early responsibility, and a strong focus on building across industries.',
    pull:
      'Rather than building short-term campaigns, her focus is on intellectual property, systems, and assets that can compound.',
    href: 'https://gulfmagazine.co/luise-allaiaj-expands-allaia-media-across-dubai/',
    image: '/img/press/gulf-magazine.png',
  },
] as const;

export const footerNav = {
  brand: [
    { label: 'Book', href: '/book' },
    { label: 'Brand Collabs', href: '/brand-collabs' },
    { label: 'Goddess Creator Club', href: '/club' },
  ],
  work: [
    { label: 'Watch', href: '/watch' },
    { label: 'Art', href: '/art' },
    { label: 'Press', href: '/press' },
    { label: 'About', href: '/about' },
  ],
  channels: [
    { label: 'Newsletter', href: '/newsletter' },
    { label: 'Goddess Creator 1:1 Program', href: '/goddess-creator-1-1' },
    { label: 'Press inquiries', href: '/press' },
    { label: 'Contact', href: '/contact' },
  ],
  legal: [
    { label: 'Privacy', href: '/privacy' },
    { label: 'Imprint', href: '/imprint' },
  ],
};
