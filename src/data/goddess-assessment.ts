// Goddess Creator Program — the brand assessment.
// She tells the app what she loves, what she could teach, how her life looks,
// how she likes to be on camera and what she wants. The app (src/scripts/
// goddess-assess.ts) scores sixteen niche directions against her answers and
// her chart, then writes her suggested niches and content from her own hobbies.
// Nothing leaves her phone. Written in Allaia's voice: no exclamation marks,
// none of the words in docs/STYLE-GUIDE.md.

export type IdeaKind = 'show' | 'teach' | 'face';
export type Hobby = {
  id: string;
  label: string; // the chip
  noun: string; // how it reads inside a sentence
  group: string;
  keywords: string[]; // found in what she has already written
  w: Record<string, number>; // niche direction → weight
  ideas: [IdeaKind, string][];
  product: string; // a first digital product, if she can teach it
};
export type Direction = {
  id: string;
  name: string;
  phrase: string; // the niche, before "for [her audience]"
  promise: string; // "who want ..."
  brands: string[];
  products: string[];
  pillars: [string, string, string, string]; // life, teach, face, sell
  opinion: string; // a first opinion post
  strength: string;
  watch: string;
  element: ('fire' | 'earth' | 'air' | 'water')[];
};

export const hobbyGroups = ['Move', 'Food', 'Beauty and style', 'Home', 'Travel and outdoors', 'Mind and spirit', 'Create', 'Work and money', 'Life'];

export const hobbies: Hobby[] = [
  // ------------------------------------------------------------------ Move
  { id: 'pilates', label: 'Pilates and yoga', noun: 'pilates', group: 'Move', keywords: ['pilates', 'yoga', 'reformer', 'stretch'], w: { fitness: 3, wellness: 2, glowup: 1 },
    ideas: [['show', 'My reformer class, start to finish, in 30 seconds'], ['teach', 'Five moves for a softer, stronger posture'], ['face', 'What pilates changed for me that was not my body'], ['show', 'Morning mat flow with the sound on and no talking']],
    product: 'a 21-day at-home pilates plan' },
  { id: 'gym', label: 'Gym and strength', noun: 'strength training', group: 'Move', keywords: ['gym', 'weights', 'lifting', 'strength', 'workout'], w: { fitness: 3, glowup: 2 },
    ideas: [['show', 'Leg day, the honest version'], ['teach', 'My 4-day split for women who are new to weights'], ['face', 'Why I stopped training to be smaller'], ['teach', 'What I eat on a training day']],
    product: 'a 6-week beginner strength programme' },
  { id: 'running', label: 'Running and long walks', noun: 'long walks', group: 'Move', keywords: ['running', 'walk', 'walks', 'walking'], w: { fitness: 2, wellness: 2, adventure: 1 },
    ideas: [['show', 'My morning walk route, one clip a minute'], ['face', 'What I think about on a 10K walk'], ['teach', 'How I went from no running to 5K'], ['show', 'Sunrise run to coffee, no words']],
    product: 'a walking and running starter plan' },
  { id: 'dance', label: 'Dance', noun: 'dance', group: 'Move', keywords: ['dance', 'dancing', 'ballet', 'salsa', 'bachata'], w: { fitness: 2, culture: 2, glowup: 1 },
    ideas: [['show', 'One song, one take, in my kitchen'], ['teach', 'Three steps to feel at home in your body again'], ['face', 'Dancing badly in public taught me confidence'], ['show', 'Learning a routine in 7 days, day by day']],
    product: 'a feel-it-in-your-body dance class series' },
  // ------------------------------------------------------------------ Food
  { id: 'cooking', label: 'Cooking', noun: 'cooking', group: 'Food', keywords: ['cook', 'cooking', 'recipe', 'recipes', 'kitchen', 'dinner'], w: { food: 3, home: 1, wellness: 1 },
    ideas: [['show', 'Dinner for one, made like it matters'], ['teach', 'Five meals I make every week without a recipe'], ['show', 'Market haul to finished plate'], ['face', 'Cooking is how I take care of myself']],
    product: 'a recipe ebook of your 20 weeknight meals' },
  { id: 'baking', label: 'Baking', noun: 'baking', group: 'Food', keywords: ['bake', 'baking', 'bread', 'cake', 'pastry', 'sourdough'], w: { food: 3, home: 2 },
    ideas: [['show', 'Sunday baking, flour everywhere'], ['teach', 'The one cake everyone asks me for'], ['show', 'Sourdough, day one to first slice'], ['face', 'Why I bake when I am anxious']],
    product: 'a baking guide of your signature recipes' },
  { id: 'nutrition', label: 'Healthy eating', noun: 'nourishing food', group: 'Food', keywords: ['healthy', 'nutrition', 'protein', 'gut', 'smoothie', 'clean eating', 'diet'], w: { food: 2, wellness: 2, fitness: 1 },
    ideas: [['teach', 'What I eat in a day to keep my energy level'], ['show', 'My 5-minute breakfast, every morning this week'], ['teach', 'Swaps that changed my skin and my mood'], ['face', 'I stopped dieting. Here is what I do instead']],
    product: 'a 2-week nourishing meal plan' },
  { id: 'coffee', label: 'Coffee and cafés', noun: 'café culture', group: 'Food', keywords: ['coffee', 'cafe', 'café', 'matcha', 'latte', 'brunch'], w: { food: 2, travel: 1, career: 1, culture: 1 },
    ideas: [['show', 'Rating every café on my street'], ['show', 'My matcha, made slowly'], ['teach', 'Where to work from in my city, with good wifi'], ['face', 'The café where I decided to change my life']],
    product: 'a guide to the best cafés in your city' },
  { id: 'dining', label: 'Restaurants and wine', noun: 'good restaurants', group: 'Food', keywords: ['restaurant', 'restaurants', 'wine', 'dining', 'dinner out', 'foodie'], w: { food: 2, travel: 2, style: 1 },
    ideas: [['show', 'Dinner, then dessert somewhere else'], ['teach', 'How to order wine without feeling silly'], ['show', 'The table I would book for a first date'], ['teach', 'My city in 5 restaurants, for every budget']],
    product: 'a restaurant guide to your city' },
  // ------------------------------------------------------- Beauty and style
  { id: 'skincare', label: 'Skincare', noun: 'skincare', group: 'Beauty and style', keywords: ['skin', 'skincare', 'serum', 'spf', 'acne'], w: { beauty: 3, wellness: 1, glowup: 1 },
    ideas: [['show', 'My evening routine, real time, no edits'], ['teach', 'Three products I would buy again and one I would not'], ['face', 'My skin before and after I stopped doing too much'], ['teach', 'How to build a routine for under $60']],
    product: 'a skin routine guide by skin type' },
  { id: 'makeup', label: 'Makeup', noun: 'makeup', group: 'Beauty and style', keywords: ['makeup', 'make-up', 'lipstick', 'mascara', 'foundation'], w: { beauty: 3, glowup: 2, style: 1 },
    ideas: [['show', 'Five-minute face for a full day'], ['teach', 'The one technique that changed my makeup'], ['show', 'Day to night with three products'], ['face', 'Makeup I wear when I want to feel powerful']],
    product: 'an everyday makeup guide with product lists' },
  { id: 'hair', label: 'Hair and nails', noun: 'hair care', group: 'Beauty and style', keywords: ['hair', 'nails', 'curls', 'blowout', 'manicure'], w: { beauty: 3, glowup: 1 },
    ideas: [['show', 'My wash day, start to finish'], ['teach', 'How I make a blowout last five days'], ['show', 'Nail set of the month'], ['face', 'Learning to love my natural hair']],
    product: 'a hair routine guide for your hair type' },
  { id: 'fashion', label: 'Fashion and styling', noun: 'styling', group: 'Beauty and style', keywords: ['fashion', 'outfit', 'outfits', 'styling', 'wardrobe', 'clothes'], w: { style: 3, glowup: 2 },
    ideas: [['show', 'One dress, five ways'], ['teach', 'How to look expensive on a real budget'], ['show', 'Outfits of the week, Monday to Sunday'], ['face', 'The rule I dress by, and why']],
    product: 'a capsule wardrobe guide' },
  { id: 'vintage', label: 'Vintage and thrifting', noun: 'vintage finds', group: 'Beauty and style', keywords: ['vintage', 'thrift', 'thrifting', 'second hand', 'secondhand', 'flea market'], w: { style: 3, home: 1, culture: 1 },
    ideas: [['show', 'Come thrifting with me, everything under $20'], ['teach', 'How I spot quality in a second-hand shop'], ['show', 'Styling my best find three ways'], ['face', 'Why I barely buy new any more']],
    product: 'a thrifting and styling guide' },
  // ------------------------------------------------------------------ Home
  { id: 'interiors', label: 'Interiors and decorating', noun: 'interiors', group: 'Home', keywords: ['interior', 'interiors', 'decor', 'decorating', 'apartment'], w: { home: 3, style: 1 },
    ideas: [['show', 'Small apartment, one corner at a time'], ['teach', 'Five things that make a rental feel expensive'], ['show', 'Before and after: my bedroom'], ['face', 'My home is the first thing I made beautiful']],
    product: 'a home styling guide with shopping lists' },
  { id: 'hosting', label: 'Hosting and tablescapes', noun: 'hosting', group: 'Home', keywords: ['hosting', 'dinner party', 'dinner parties', 'tablescape'], w: { home: 3, food: 2 },
    ideas: [['show', 'Setting a table for six, in one minute'], ['teach', 'How to host without stress, my timeline'], ['show', 'Flowers from the market to the table'], ['face', 'Why I invite people over even when it is not perfect']],
    product: 'a hosting guide with menus and timelines' },
  { id: 'plants', label: 'Plants and gardening', noun: 'plants', group: 'Home', keywords: ['plant', 'plants', 'garden', 'gardening', 'flowers'], w: { home: 2, wellness: 2, adventure: 1 },
    ideas: [['show', 'My balcony garden, a month in 20 seconds'], ['teach', 'Plants that survive people who travel'], ['show', 'Morning watering, coffee in hand'], ['face', 'What keeping things alive taught me']],
    product: 'a plant care guide for busy women' },
  { id: 'pets', label: 'My pets', noun: 'pets', group: 'Home', keywords: ['dog', 'cat', 'puppy', 'pet', 'pets'], w: { home: 2, wellness: 1, adventure: 1 },
    ideas: [['show', 'A day from my dog’s point of view'], ['show', 'Our morning walk, every day this week'], ['teach', 'Travelling with a pet, what I learned'], ['face', 'The softest part of my day']],
    product: 'a guide to travelling or living abroad with a pet' },
  // ------------------------------------------------------ Travel and outdoors
  { id: 'travel', label: 'Travel', noun: 'travel', group: 'Travel and outdoors', keywords: ['travel', 'travelling', 'traveling', 'trips', 'hotels', 'vacation'], w: { travel: 3, adventure: 1, expat: 1 },
    ideas: [['show', 'Hotel check-in to sunset, one day'], ['teach', 'How I plan a trip that feels like luxury on half the budget'], ['show', 'Packing for 10 days in a carry-on'], ['face', 'The trip that changed what I wanted from life']],
    product: 'city guides and itineraries' },
  { id: 'beach', label: 'The ocean and the beach', noun: 'the sea', group: 'Travel and outdoors', keywords: ['beach', 'ocean', 'sea', 'surf', 'surfing', 'swim', 'swimming', 'island'], w: { adventure: 3, travel: 2, wellness: 1 },
    ideas: [['show', 'Sunrise swim, no talking'], ['teach', 'My beach bag, everything I actually use'], ['show', 'Learning to surf, week one'], ['face', 'Why I moved closer to the water']],
    product: 'a guide to the best beaches and swims where you live' },
  { id: 'nature', label: 'Nature and hiking', noun: 'nature', group: 'Travel and outdoors', keywords: ['hike', 'hiking', 'mountains', 'forest', 'camping'], w: { adventure: 3, wellness: 2 },
    ideas: [['show', 'A hike, start to summit, in 30 seconds'], ['teach', 'What I pack for a day outside'], ['show', 'Lunch with the best view in the world'], ['face', 'Nature is where I hear myself']],
    product: 'a guide to the best hikes near you' },
  { id: 'languages', label: 'Languages and cultures', noun: 'languages', group: 'Travel and outdoors', keywords: ['language', 'languages', 'spanish', 'french', 'italian', 'culture'], w: { expat: 3, culture: 2, travel: 1 },
    ideas: [['face', 'Speaking only Spanish for a whole day'], ['teach', 'How I learned enough to live there in 3 months'], ['show', 'Words I love that English does not have'], ['teach', 'Cultural mistakes I made so you do not']],
    product: 'a language learning plan for your new country' },
  // ------------------------------------------------------- Mind and spirit
  { id: 'reading', label: 'Reading', noun: 'books', group: 'Mind and spirit', keywords: ['reading', 'books', 'novel', 'novels'], w: { culture: 3, wellness: 1, career: 1 },
    ideas: [['show', 'Books I finished this month, in one sentence each'], ['teach', 'Five books that changed how I see money and love'], ['show', 'Reading corner, rain outside'], ['face', 'The book I give every woman I love']],
    product: 'curated reading lists with journal prompts' },
  { id: 'journaling', label: 'Journaling and writing', noun: 'journaling', group: 'Mind and spirit', keywords: ['journal', 'journaling', 'poetry'], w: { wellness: 2, spiritual: 2, culture: 1, glowup: 1 },
    ideas: [['show', 'My journal, one page a day for a week'], ['teach', 'Ten prompts for when you feel stuck'], ['face', 'What I wrote a year ago, and what came true'], ['show', 'Morning pages with coffee']],
    product: 'a printable journal with 90 days of prompts' },
  { id: 'astrology', label: 'Astrology and tarot', noun: 'astrology', group: 'Mind and spirit', keywords: ['astrology', 'tarot', 'zodiac', 'horoscope', 'crystals'], w: { spiritual: 3, wellness: 1 },
    ideas: [['teach', 'What the full moon this week means for each sign'], ['show', 'My new moon ritual, step by step'], ['teach', 'How to read your own birth chart in 5 minutes'], ['face', 'How astrology made me kinder to myself']],
    product: 'moon workbooks or chart readings' },
  { id: 'meditation', label: 'Meditation and spirituality', noun: 'stillness', group: 'Mind and spirit', keywords: ['meditation', 'meditate', 'spiritual', 'spirituality', 'breathwork', 'prayer'], w: { spiritual: 3, wellness: 2 },
    ideas: [['show', 'Ten minutes of stillness, the sound of my morning'], ['teach', 'A breathing practice for when your chest is tight'], ['face', 'What changed when I started sitting still'], ['teach', 'My evening wind-down, the whole thing']],
    product: 'guided meditations or a 21-day ritual course' },
  { id: 'selfdev', label: 'Self-development and podcasts', noun: 'self-development', group: 'Mind and spirit', keywords: ['self development', 'self-development', 'podcast', 'podcasts', 'mindset', 'therapy'], w: { glowup: 3, career: 1, wellness: 1 },
    ideas: [['face', 'The one idea that changed my year'], ['teach', 'Habits I kept for a year, and the ones I dropped'], ['show', 'Podcast walk, what I am listening to'], ['face', 'The version of me you see now did not exist a year ago']],
    product: 'a glow-up workbook' },
  // ---------------------------------------------------------------- Create
  { id: 'photography', label: 'Photography and video', noun: 'photography', group: 'Create', keywords: ['photography', 'photographer', 'photoshoot'], w: { creator: 2, travel: 1, culture: 1, style: 1 },
    ideas: [['teach', 'How I shoot all my content on my phone'], ['show', 'Same place, three ways to frame it'], ['teach', 'My editing settings, step by step'], ['show', 'Behind the scenes of one photo']],
    product: 'editing presets and a phone photography guide' },
  { id: 'art', label: 'Art and crafts', noun: 'making things', group: 'Create', keywords: ['art', 'paint', 'painting', 'drawing', 'craft', 'crafts', 'pottery', 'ceramics', 'sewing', 'knitting'], w: { culture: 3, home: 1 },
    ideas: [['show', 'One painting, start to finish'], ['show', 'Pottery class, the messy part'], ['teach', 'How to start making things when you think you are not creative'], ['face', 'What I make when I cannot say it']],
    product: 'a beginner workshop or printable art' },
  { id: 'music', label: 'Music and singing', noun: 'music', group: 'Create', keywords: ['music', 'sing', 'singing', 'piano', 'guitar', 'playlist'], w: { culture: 3, glowup: 1 },
    ideas: [['show', 'One song, one take, golden hour'], ['show', 'What I listen to for every mood'], ['face', 'The song that got me through last year'], ['teach', 'How I learned to sing in front of people']],
    product: 'curated playlists with rituals, or lessons' },
  // ------------------------------------------------------- Work and money
  { id: 'money', label: 'Money and investing', noun: 'money', group: 'Work and money', keywords: ['invest', 'investing', 'budgeting', 'finance', 'stocks', 'crypto'], w: { money: 3, career: 1 },
    ideas: [['teach', 'How I split my salary every month'], ['face', 'What I wish someone had told me about money at 20'], ['teach', 'My first investment, and what I learned'], ['show', 'A no-spend week, day by day']],
    product: 'a budgeting template and money workbook' },
  { id: 'career', label: 'Career and productivity', noun: 'career', group: 'Work and money', keywords: ['career', 'productivity', 'corporate', 'office job', 'notion'], w: { career: 3, money: 1 },
    ideas: [['show', 'A day in my 9-to-5, the real one'], ['teach', 'How I plan my week in 20 minutes on Sunday'], ['face', 'How I asked for a raise and got it'], ['show', 'Work from a café with me']],
    product: 'a Notion planner or weekly planning template' },
  { id: 'business', label: 'Online business and AI', noun: 'building online', group: 'Work and money', keywords: ['ai', 'chatgpt', 'entrepreneur', 'side hustle', 'online business'], w: { creator: 3, money: 1, career: 1 },
    ideas: [['teach', 'How I use AI to write my captions in my own voice'], ['show', 'Building my brand, week by week'], ['face', 'My first $100 online, and how'], ['teach', 'The apps I use to run everything from my phone']],
    product: 'templates, prompts or a mini course' },
  // ------------------------------------------------------------------ Life
  { id: 'abroad', label: 'Living abroad', noun: 'life abroad', group: 'Life', keywords: ['abroad', 'expat', 'relocate', 'relocated', 'visa', 'digital nomad'], w: { expat: 3, travel: 2 },
    ideas: [['face', 'Why I left, and what I was scared of'], ['teach', 'What it really costs to live here'], ['show', 'A normal Tuesday in my new city'], ['teach', 'The first ten things to sort when you move']],
    product: 'a relocation guide to your city' },
  { id: 'motherhood', label: 'Motherhood', noun: 'motherhood', group: 'Life', keywords: ['mum', 'mom', 'mother', 'motherhood', 'baby', 'kids', 'children', 'pregnant'], w: { motherhood: 3, home: 1 },
    ideas: [['show', 'Morning routine with a toddler, honestly'], ['face', 'Feeling like myself again after the baby'], ['teach', 'The five baby things I would buy again'], ['show', 'Ten minutes for me, every day']],
    product: 'a routine guide for new mums' },
  { id: 'glowup', label: 'Glow-ups and becoming her', noun: 'becoming her', group: 'Life', keywords: ['glow up', 'glow-up', 'glowup', 'becoming', 'that girl', 'self-image', 'reinvent'], w: { glowup: 3, beauty: 1, style: 1 },
    ideas: [['face', 'Who I was a year ago, and who I am now'], ['teach', 'My glow-up list, the things that actually worked'], ['show', 'Living like her for 30 days, day one'], ['face', 'The standard I stopped lowering']],
    product: 'a 30-day glow-up plan' },
];

export const directions: Direction[] = [
  { id: 'wellness', name: 'Soft wellness', phrase: 'soft wellness and daily rituals', promise: 'who want calm, glowing days',
    brands: ['skincare', 'supplements', 'yoga and pilates studios', 'retreats', 'tea and coffee'], products: ['a morning ritual guide', 'a 30-day reset'],
    pillars: ['my rituals', 'how to feel better', 'becoming her', 'my guide'], opinion: 'You do not need to wake up at 5am to have a good morning',
    strength: 'Brands love it and it is easy to post every day.', watch: 'It is crowded. Your face, your place and your opinions are what make it yours.', element: ['earth', 'water'] },
  { id: 'travel', name: 'Slow luxury travel', phrase: 'slow luxury travel', promise: 'who want to see the world beautifully, without spending like it',
    brands: ['hotels and villas', 'airlines', 'luggage', 'swimwear', 'travel insurance'], products: ['city guides', 'itinerary templates'],
    pillars: ['where I am', 'how to travel well', 'why I chose this life', 'my guides'], opinion: 'Luxury is a feeling, not a price',
    strength: 'Hotels and villas trade stays for content early.', watch: 'Hotels say yes faster once you have a few beautiful stays to show. Start with where you already are.', element: ['fire', 'air'] },
  { id: 'style', name: 'Elegant style', phrase: 'elegant everyday style', promise: 'who want to look expensive on a real budget',
    brands: ['fashion', 'jewellery', 'shoes and bags', 'perfume'], products: ['a capsule wardrobe guide', 'styling sessions'],
    pillars: ['what I wore', 'how to style it', 'my rules', 'my wardrobe guide'], opinion: 'You do not need more clothes. You need a uniform',
    strength: 'The most brand deals of any niche, from your first month.', watch: 'It needs you on camera, in your clothes, often.', element: ['air', 'earth'] },
  { id: 'beauty', name: 'Clean beauty', phrase: 'skincare and beauty that works', promise: 'who want glowing skin without a 12-step routine',
    brands: ['skincare', 'makeup', 'haircare', 'beauty devices'], products: ['a routine guide', 'a product edit'],
    pillars: ['my routine', 'what works', 'my skin story', 'my routine guide'], opinion: 'Most of your skincare routine is unnecessary',
    strength: 'Beauty brands send product to small creators all the time.', watch: 'Trust is everything. Only recommend what you would buy again.', element: ['earth', 'water'] },
  { id: 'glowup', name: 'Becoming her', phrase: 'glow-ups and becoming her', promise: 'who are starting over and want to feel like themselves again',
    brands: ['beauty', 'fashion', 'fitness apps', 'journals'], products: ['a glow-up plan', 'a workbook'],
    pillars: ['becoming her', 'what actually worked', 'my before and after', 'my glow-up plan'], opinion: 'A glow-up is a set of decisions, not a set of products',
    strength: 'Your story does the selling. Women follow a transformation as it happens.', watch: 'It only works if you tell the truth about where you started.', element: ['fire', 'water'] },
  { id: 'fitness', name: 'Feminine strength', phrase: 'feminine strength and movement', promise: 'who want to feel strong, soft and full of energy',
    brands: ['activewear', 'gyms and studios', 'supplements', 'wearables'], products: ['a training plan', 'a 21-day challenge'],
    pillars: ['how I move', 'workouts to save', 'my body story', 'my plan'], opinion: 'You do not need to train to be smaller',
    strength: 'Saves and shares come naturally, and plans sell well.', watch: 'Show your own progress, and share what you know, not medical advice.', element: ['fire', 'earth'] },
  { id: 'food', name: 'Nourishing food', phrase: 'nourishing, beautiful food', promise: 'who want to eat well without trying hard',
    brands: ['kitchenware', 'grocery delivery', 'cafés and restaurants', 'supplements'], products: ['a recipe ebook', 'a meal plan'],
    pillars: ['my table', 'recipes to save', 'food and feeling good', 'my recipe book'], opinion: 'Healthy food should taste like a treat',
    strength: 'Recipes are the most saved content on Instagram.', watch: 'Recipes are easy to copy. Your life around the food is not, so show it.', element: ['earth', 'water'] },
  { id: 'home', name: 'Soft living at home', phrase: 'soft living at home', promise: 'who want a home that feels like a deep breath',
    brands: ['home decor', 'candles', 'bedding', 'furniture', 'flowers'], products: ['a home styling guide', 'a hosting guide'],
    pillars: ['my home', 'make your space softer', 'why home matters to me', 'my styling guide'], opinion: 'A beautiful home is about light, not money',
    strength: 'Works without showing your face, and home brands pay well.', watch: 'You need a corner that photographs well. Start with one.', element: ['earth', 'water'] },
  { id: 'spiritual', name: 'Astrology and the inner life', phrase: 'astrology, rituals and the inner life', promise: 'who want to live by the moon and trust themselves',
    brands: ['candles and crystals', 'journals', 'wellness apps', 'tarot decks'], products: ['moon workbooks', 'chart readings', 'a ritual course'],
    pillars: ['my rituals', 'the sky this week', 'what I believe', 'my readings'], opinion: 'Your chart is not your limit. It is your instruction manual',
    strength: 'A loyal audience that buys products and readings.', watch: 'Fewer big brand deals. Your money comes from your own offers.', element: ['water', 'fire'] },
  { id: 'career', name: 'Soft ambition', phrase: 'a soft, ambitious career', promise: 'who want a big career without burning out',
    brands: ['productivity apps', 'laptops and tech', 'workwear', 'online courses'], products: ['a Notion planner', 'templates', 'coaching'],
    pillars: ['my workday', 'how to work smarter', 'what I believe about ambition', 'my templates'], opinion: 'Rest is part of the work, not the reward for it',
    strength: 'Tech and software brands pay well and want this audience.', watch: 'Keep your face and your life in it, or it becomes a list of tips.', element: ['air', 'earth'] },
  { id: 'money', name: 'Feminine wealth', phrase: 'feminine wealth and money', promise: 'who want to earn, save and invest without fear',
    brands: ['banks and investing apps', 'budgeting tools', 'credit cards'], products: ['a budgeting template', 'a money workbook'],
    pillars: ['my money life', 'money lessons', 'my money story', 'my money workbook'], opinion: 'Being bad with money is a story, not a personality',
    strength: 'Finance brands pay some of the highest rates on Instagram.', watch: 'Share what you do, never tell women what to invest in.', element: ['earth'] },
  { id: 'creator', name: 'Online brand with AI', phrase: 'building an online brand with AI', promise: 'who want to earn from their phone',
    brands: ['AI tools', 'editing apps', 'phones and cameras', 'course platforms'], products: ['templates and prompts', 'a mini course'],
    pillars: ['building in public', 'tools and how-tos', 'my numbers and lessons', 'my templates'], opinion: 'You do not need 10K followers to earn online',
    strength: 'The audience buys digital products fast.', watch: 'Show your real results as they come. Never fake them.', element: ['air', 'fire'] },
  { id: 'culture', name: 'The creative life', phrase: 'books, art and the creative life', promise: 'who want a slower, more beautiful mind',
    brands: ['publishers and bookshops', 'stationery', 'art supplies', 'museums and galleries'], products: ['reading lists', 'a journal', 'workshops'],
    pillars: ['what I am reading or making', 'how to start', 'what art means to me', 'my lists and workshops'], opinion: 'Everyone is creative. Most people just stopped making things',
    strength: 'A loyal, thoughtful audience that stays for years.', watch: 'It grows slower at first. Consistency wins here.', element: ['air', 'water'] },
  { id: 'expat', name: 'A new life abroad', phrase: 'starting a new life abroad', promise: 'who dream of moving and actually want to do it',
    brands: ['banks and money transfer', 'language apps', 'coworking spaces', 'travel insurance'], products: ['a relocation guide', 'consultations'],
    pillars: ['my life here', 'how to move', 'why I left', 'my relocation guide'], opinion: 'You are allowed to want a different life than the one you were given',
    strength: 'Women save and share this content, and guides sell well.', watch: 'Be honest about the hard parts. That is what makes the dream believable.', element: ['fire', 'air'] },
  { id: 'motherhood', name: 'Soft motherhood', phrase: 'stylish, soft motherhood', promise: 'who want to feel like themselves again',
    brands: ['baby and family', 'fashion', 'home', 'wellness'], products: ['a routine guide for new mums', 'a product list'],
    pillars: ['our days', 'what helps', 'motherhood and me', 'my mum guide'], opinion: 'You do not disappear when you become a mother',
    strength: 'Family brands are some of the biggest spenders on creators.', watch: 'Decide early what you share of your children, and keep to it.', element: ['water', 'earth'] },
  { id: 'adventure', name: 'Sea, sun and the outdoors', phrase: 'the ocean, nature and an outdoor life', promise: 'who want more air, sea and sun in their days',
    brands: ['swimwear', 'outdoor gear', 'surf and dive schools', 'retreats', 'sunscreen'], products: ['local guides', 'a retreat or day experience'],
    pillars: ['outside today', 'how to start', 'what the sea gives me', 'my guides and days out'], opinion: 'Most women need more sky, not more self-care products',
    strength: 'Beautiful content with little effort, and outdoor brands love real people.', watch: 'Weather and places change. Plan content days around the light.', element: ['fire', 'water'] },
];

// Her life now: who she speaks to, and which directions it leans toward.
export const lifeStages: { id: string; label: string; audience: string; boost: Record<string, number> }[] = [
  { id: 'nine', label: 'I have a 9-to-5', audience: 'women with a 9-to-5 who want more from their life', boost: { career: 2, glowup: 1, travel: 1 } },
  { id: 'student', label: 'I am studying', audience: 'women in their early twenties', boost: { glowup: 2, culture: 1, style: 1 } },
  { id: 'mum', label: 'I am a mum', audience: 'mums', boost: { motherhood: 4, home: 1 } },
  { id: 'business', label: 'I run my own business', audience: 'women building their own business', boost: { creator: 2, career: 2, money: 1 } },
  { id: 'between', label: 'I am between chapters', audience: 'women starting over', boost: { glowup: 3, expat: 1, wellness: 1 } },
  { id: 'abroad', label: 'I am travelling or living abroad', audience: 'women who want to live abroad', boost: { expat: 3, travel: 2 } },
];

export const settings: { id: string; label: string; boost: Record<string, number> }[] = [
  { id: 'sea', label: 'By the sea', boost: { adventure: 2, travel: 1, wellness: 1 } },
  { id: 'city', label: 'In a big city', boost: { style: 1, career: 1, food: 1 } },
  { id: 'country', label: 'Countryside or a small town', boost: { home: 2, food: 1, wellness: 1 } },
  { id: 'moving', label: 'Always moving', boost: { travel: 3, expat: 1 } },
];

export const cameraStyles: { id: string; label: string; formats: Record<IdeaKind, string>; note: string }[] = [
  { id: 'talk', label: 'Talking to camera', formats: { show: 'Reel', teach: 'Talking reel or carousel', face: 'Talking reel' }, note: 'Talking reels build trust fastest. Use them for your face pillar every week.' },
  { id: 'face', label: 'My face, but not talking', formats: { show: 'Reel with text on screen', teach: 'Carousel', face: 'Reel with text on screen' }, note: 'Text on screen over your clips works beautifully. Add your voice when you are ready.' },
  { id: 'voice', label: 'Hands and voiceover', formats: { show: 'Reel with voiceover', teach: 'Voiceover reel or carousel', face: 'Voiceover reel' }, note: 'Your voice carries the trust. Film your hands, your places and your things.' },
  { id: 'faceless', label: 'Faceless for now', formats: { show: 'POV reel', teach: 'Carousel', face: 'POV reel with text on screen' }, note: 'Faceless is a fine start. Plan the day you show your face. It is in the 7-day camera challenge.' },
];

export const timeOptions: { id: string; label: string; rhythm: string }[] = [
  { id: 'low', label: 'Under 3 hours', rhythm: '3 posts a week (2 reels and 1 carousel), stories 3 days a week. Batch everything in one afternoon.' },
  { id: 'mid', label: '3 to 6 hours', rhythm: '4 to 5 posts a week (3 reels, 1 carousel, 1 photo dump), stories most days. Film on one content day, edit in two short sessions.' },
  { id: 'high', label: '7 hours or more', rhythm: 'A post every day (5 reels, 2 carousels), stories every day, and one talking reel a week. Two content days a week.' },
];

export const goals: { id: string; label: string; boost: Record<string, number> }[] = [
  { id: 'deals', label: 'Brand deals and gifting', boost: { beauty: 1, style: 1, travel: 1, fitness: 1, home: 1 } },
  { id: 'products', label: 'My own products', boost: { spiritual: 1, wellness: 1, creator: 1, money: 1, food: 1 } },
  { id: 'freedom', label: 'Freedom to travel', boost: { travel: 1, expat: 1, creator: 1 } },
  { id: 'confidence', label: 'Confidence and being seen', boost: { glowup: 2 } },
  { id: 'community', label: 'A community of women', boost: { spiritual: 1, wellness: 1, motherhood: 1 } },
  { id: 'income', label: 'A full-time income', boost: { creator: 1, money: 1, career: 1 } },
];

// Three sliders, 0 to 4. Below 2 leans to the first list, above 2 to the second.
export const energies: { id: string; left: string; right: string; lean: [string[], string[]] }[] = [
  { id: 'pace', left: 'Calm', right: 'Energetic', lean: [['wellness', 'home', 'culture', 'spiritual'], ['fitness', 'adventure', 'travel', 'glowup']] },
  { id: 'mode', left: 'Aesthetic', right: 'Educational', lean: [['style', 'home', 'travel', 'food'], ['money', 'career', 'creator', 'beauty']] },
  { id: 'open', left: 'Private', right: 'An open book', lean: [['home', 'food', 'culture', 'money'], ['glowup', 'motherhood', 'expat', 'spiritual']] },
];

// Ideas that blend her top two loves. {a} and {b} are hobby nouns.
export const blendIdeas: [IdeaKind, string][] = [
  ['show', 'A day of {a} and {b}{place}, start to finish'],
  ['face', 'Why {a} and {b} belong together in my life'],
  ['teach', 'What {a} taught me about {b}'],
];

export const assessmentIntro = {
  title: 'Your brand',
  accent: 'assessment',
  lead: 'Three minutes. Tell me what you love, how your life looks and how you like to be seen. You get your suggested niches, the content to make from your own hobbies, your first seven posts, your pillars, your first product and the brands to pitch.',
  privacy: 'Only you and Allaia can see your answers.',
};
