# Goddess Creator Program — member app

Lives on its own subdomain: **goddess.allaiamedia.com**. It is not part of the main site: noindex, out of the sitemap, not linked anywhere. Send the link in the welcome email with the member's access code.

How it is wired (`vercel.json`): goddess.allaiamedia.com opens the app at goddess.allaiamedia.com/program (the page file is `src/pages/program.astro`). `allaiamedia.com/program` redirects there too, and any other page opened on the subdomain goes back to allaiamedia.com, so the two never mix.

One-time setup in Vercel: Project → Settings → Domains → add `goddess.allaiamedia.com`. If your DNS is not managed by Vercel, add the CNAME record Vercel shows you (`goddess` → `cname.vercel-dns.com`) at your domain provider. To use a different subdomain, change it in Vercel and in the four `goddess.allaiamedia.com` lines in `vercel.json`.

## What members get

The app is a course. The menu is short on purpose: Home, Affirmations, My course, My journal, 1:1 with Allaia (Inner Circle only), Community, Tools. Phones show the first four and More. Every other section below still exists, inside Tools, with one plain line about what it does.

**The method: identity-led personal branding.** Three separate parts. **1. Identity:** understanding herself (modules 1 to 3). **2. Tapping into goddess frequency:** building the woman, her habits, routines and confidence (modules 4 to 7). **3. Personal brand:** putting it out there (modules 8 to 10). Keep them apart: nothing in parts 1 and 2 mentions her brand, posting or content. Ten modules, in `src/data/goddess-course.ts` (player: `src/scripts/goddess-course.ts`). Each module is a row of single screens with Back and Next: lessons, quizzes, journal prompts, affirmations, choices and brand work. Nothing is locked. A screen she skips stays open and the end of the module lists what is left. All tiers get the same course.

- **Change a lesson, quiz or prompt:** edit it in `goddess-course.ts`. Never rename a step `id` or a prompt `id`: her place and her answers are saved under them.
- **Modules 8 to 10** take their lessons and questions from `src/data/goddess-brand-school.ts`, so her answers are the same in the course and in Build your brand.
- **My journal** shows every journal prompt from the course, then the ones left over from the live weeks. Same answers, same place.
- **1:1 with Allaia** has three sessions, one after each part (`sessions` in the same file). "Copy my answers" copies everything she wrote in that part so she can send it to you before the call. Set `program.links.vipBooking` to show a booking link.
- **Home** shows her next step, today's affirmation, her routine and her next 1:1. Once she finishes module 4, her own "I am a woman who" sentence greets her.

**Standing rule: goddess affirmations are core.** Every version of this program, and anything built for it, keeps affirmations front and centre: their own tab second in the menu, today's affirmation on the home screen, and the mirror practice in the daily routine. Never remove or bury them.

| Section | What it does |
| --- | --- |
| Home (the older cards now live in their own sections) | Her dashboard: greeting by name, day X of 90 (or the countdown), the moon today, her streak and stats, her routine for the morning, midday and evening, a daily check-in (water, sleep, movement, mood), today's affirmation with mirror practice and a heart to save it, the confidence ritual, the next live call, this week's tasks and the latest wins from the community |
| Affirmations | A new affirmation every day, drawn from 64 across 8 themes (becoming her, self-worth, money and receiving, beauty and body, confidence and being seen, love, brand and business, calm and trust). Mirror practice walks her through each one three times out loud and keeps her streak. She saves favourites, writes her own (the app nudges "I will" into "I am"), filters by theme and copies any of them for her stories |
| My profile & chart | Her name, handle and "who I am becoming" line, then her natal chart from her birth date, time and city: the chart wheel, her big three, "Today for you" (where today's Moon lands in her chart), her brand blueprint in 9 cards (essence, aesthetic, voice, how money comes, action, nourishment, growth, lesson, what she is known for), her element balance, a colour palette, content ideas and a chart affirmation she can add to her own. No birth time still gives a chart, with the Moon and houses marked as uncertain |
| Community | A dashboard on top: members, wins this week, members posting this week, hearts on her posts, the win of the week, and the circle (every member who chose to share, with her big three and becoming line, and the circle's element mix). Tap a member to see only her posts. Below it, the shared wall. Wins, introductions, questions, accountability and gratitude posts, with hearts and replies. A share prompt for each of the 13 weeks. Members can remove their own posts. You can pin and remove anything |
| Spoiled by the universe | The receiving practice. A question every day ("How did the universe spoil you today?") with what she received and its kind (money, a gift, an upgrade, a compliment, an opportunity, a sign, ease, love), her evidence jar grouped by month with counts and her streak, a wish list of what she is calling in that moves into the jar with the number of days it took when she taps "It arrived", five principles of receiving, the receiving ritual and its own affirmations. Any entry can be shared in the community as "Spoiled by the universe". A card on her home screen lets her add one in a second |
| Rituals | The moon today and the next new and full moons with their signs and names, an 8-moon calendar, 11 rituals (full moon, new moon, morning, evening, mirror work, before the camera, self-love bath, Friday Venus, script her day, Sunday reset, New Year's Eve) with steps to tick, journal prompts and a practice log |
| Wellness | Her routine builder (morning, midday, evening, three starter templates), her last 7 days, how to build a routine that lasts, and the six pillars with habits she can add in one tap |
| Build your brand | It opens with a 3-minute brand assessment: what she loves (34 hobbies in 9 groups, with anything she already wrote about picked out for her), her top three, what she could teach, her life now, where she lives, how she likes to be on camera, her time, what she wants and her energy. The app scores 16 niche directions against her answers and her chart and gives her: three suggested niches written for her (with her city and her audience), her own angle from her top two loves, why each fits her, content ideas from each of her hobbies in the format that suits her camera style, ideas where her loves meet, her first seven posts in order, her pillars, her first product, who she speaks to, brands to pitch and a posting rhythm. One tap puts any of it into her brand, and the steps show it where it belongs. Then nine guided steps, about 15 minutes each: her story, niche, audience, positioning, voice, content pillars, aesthetic, bio and offer. Each step has a short lesson, examples, the questions that find her answer, what her chart says about it (Sun and Midheaven for the niche, Mercury for the voice, Rising and its palette for the aesthetic, Venus for the offer, and more), a self-test, a "Draft it with AI" button that copies a prompt with her answers in it, and the one line she keeps. Those lines fill My brand, so every AI prompt and the creator bank use them. The last page is her brand bible, to copy, download or send to AI for a review. Her progress shows on the home screen |
| The 6 weeks | Each week's live call, lessons, actions and walk-away, with the recording link once it exists |
| 90-day roadmap | All 13 weeks of the roadmap as checklists, with dates and progress |
| Workbook | Every reflection prompt, saved as she types. Download (ritual journal answers included) or print |
| Creator bank | 199 ready-to-use pieces in 8 shelves: 76 hooks in 8 groups, 12 caption frameworks, 50 content ideas, 12 reel formats with steps, 8 story sequences, 19 calls to action, 6 bio formulas and 16 astrology seasons (each sign season and moon phase). Her niche, audience and offer fill in by themselves. Search, copy, save and mark as used |
| AI prompts | 25 prompts. "My brand" form fills every prompt in automatically, and the 4 astrology prompts also take her chart (brand from my chart, bio from my chart, a content calendar by the sky, an offer from my chart). Copy button on each |
| Brand deals | Outreach tracker with day 4 and day 10 follow-up reminders, deal totals, CSV export, 5 pitch templates that fill themselves in, negotiation script |
| Bonuses | The Goddess Aesthetic (with a content day shot list) and The Goddess Confidence Code (with the 7-day camera challenge) |
| Resources | Audios, PDFs, ebooks, templates, program links, backup and restore |
| Inner Circle | VIP only: 1:1 calls, what's included, pitch review |

Tiers unlock automatically from the code she enters. Goddess Rising sees an upgrade note instead of Brand deals and the three brand-deal prompts. The first time she signs in she gives her first name (and her Instagram, if she wants); it shows on her posts.

The assessment's hobbies, content ideas and niche directions live in `src/data/goddess-assessment.ts`; the scoring is `src/scripts/goddess-assess.ts`. To add a hobby, add an entry with its ideas and which directions it points to.

Spoiled by the universe lives in `src/data/goddess-spoiled.ts`: the daily questions, the principles, the ritual, the affirmations, the community post type, the creator bank ideas and the sales page section.

The Build your brand course lives in `src/data/goddess-brand-school.ts`: change a lesson, a question or an example there.

Astrology readings live in `src/data/goddess-astro.ts` (one entry per sign for each part of the blueprint) and the creator bank in `src/data/goddess-bank.ts`. The chart is calculated in her browser (`src/scripts/natal.ts`, using astronomy-engine: tropical zodiac, whole sign houses), so it costs nothing to run. Her birth details are saved with her login, where Allaia can see them. The community only sees her big three, and only if she ticks "share my signs in the circle". The city list is `public/data/goddess-cities.json` (7,284 cities with time zones, from the city-timezones package, Natural Earth data).

Affirmations, rituals, wellness and community content lives in `src/data/goddess-rituals.ts`. To add an affirmation, add a line to a theme in `affirmationThemes`; it joins the daily rotation by itself. The moon dates are calculated in the app (`src/scripts/moon.ts`), so they never need updating.

## Logins and the community: switching them on

Both need somewhere to keep things, and it is the same storage. Until it is connected, the app works with codes, saves on her device only, and the community shows "Opening soon".

1. Vercel → the **allaia-media** project → **Storage** → **Create Database** → **Upstash for Redis** (from the Marketplace) → the **Free** plan.
2. Connect it to the project for all environments. Vercel adds the connection settings itself.
3. **Deployments** → the latest one → **Redeploy**.

The free plan covers a cohort comfortably. The wall and the circle are `api/community.js` (posts in `gcp:posts`, the circle in `gcp:members` and `gcp:profile:<member>`).

4. **Do this straight away:** open the app, enter your host code and create your login. There is only ever one host login, and the first person to create it with the host code owns it. After that the host code opens nothing by itself.

**How logins work** (`api/account.js`, `src/server/goddess-accounts.js`, `src/scripts/goddess-sync.ts`)

- **My clients** (only you see it): type her name and level, copy the message, send it to her. The link works once, for 30 days. She chooses her own password. A code still works too, for the own-pace level.
- **Her work** is saved to her login a few seconds after each change, and still on her device, so it works offline. Two devices are merged.
- **Where it is saved:** in the Upstash database connected to your Vercel account, and a copy on her own device. Every client is told, before she creates her login, that you can read her work.
- **What you see:** her name, email, level, how far she is, whether she is ready for a session, and with "Read her work" everything she added: birth details, chart, answers, journal, routine, check-ins and brand work.
- **Your own copy:** My clients, "Download everything" saves one readable file with every client's work to your computer. Do it once a week. It is private, so never put it in this repo or a shared folder.
- **Forgot her password:** My clients, Manage, "She forgot her password". Send her the link. It works once, for 3 days.
- **Removing a client**, or her deleting her own login, deletes her work and her community posts for good.
- **You forgot yours:** in Upstash, open the data browser, delete the key `gca:host`, and create a new login with your host code and a different email address. Do it in one go, for the reason in step 4.

**Group calls** are hidden while `program.groupCalls` is `false` in `src/data/goddess-program.ts`. Set it to `true` when they start.

**Your host code** opens every tier and creates your login. Your login posts as Allaia with a Host badge, and lets you pin a post to the top and remove any post or reply. The code is not in this repo; Claude gave it to you in chat. To change it, set `GODDESS_HOST_CODE` in Vercel's environment variables and redeploy.

## Your weekly to-do in the app

Everything you edit lives in `src/data/goddess-program.ts`:

- **Before day 1 (4 January):** fill in `program.callTime`, and the links in `program.links` (live call room, group chat, Drive folder, Calendly, workbook PDF).
- **Resources:** paste each file's link into its `url` in `resources`. Blank links show as "arriving soon".
- **After each call:** paste the recording link into that week's `recording`.

## Access codes

The codes are not stored in this repo (it is public). Only one-way hashes are. To set your own codes, add an environment variable in Vercel (Project → Settings → Environment Variables) and redeploy:

```
GODDESS_ACCESS_CODES = rising:YOUR-CODE,creator:YOUR-CODE,inner:YOUR-CODE
```

You can list several codes for one tier, for example one per member, so you can retire a code without affecting anyone else.

## Honest limits

- The code gate keeps casual visitors out. It is not real security: the program content is in this public repo and in the page itself. For cohort 2, make the repo private or move the content behind a login. Only women with a login can post. A code that leaks lets a stranger create a login at that level, so use personal invites for the 1:1, and change the code if you see a name you do not know in My clients.
- Without a login (or before the storage is connected), her progress is saved in her own browser only: another phone means starting fresh, unless she uses the backup in My login.

# Sales page

Live at **allaiamedia.com/goddess-creator-program** (linked in the footer). Share this link in your reels, DMs and the GODDESS keyword reply.

It changes by itself on these dates (Dubai time), all set in `sales` in `src/data/goddess-program.ts`:

| When | What visitors see |
| --- | --- |
| Until Dec 18 | "Founding spots open Friday 18 December", a countdown and a waitlist form |
| Dec 18 to Jan 2 | Founding prices, Join buttons, a "doors close 2 January" countdown, the 72-hour bonus until Dec 21, the New Year's Eve ritual bonus |
| From Jan 3 | "Doors closed 2 January" and a cohort 2 waitlist |

To see any state yourself, add `?preview=pre`, `?preview=founding` or `?preview=closed` to the link.

Before Dec 18:

- Create one Stan Store product per tier, with the payment plan turned on, and paste the links into `sales.checkout`. Until then the Join buttons open your Stan Store home.
- Close the Stan products at the end of 2 January. The page closes by itself; Stan does not.
- No refunds: the FAQ says all sales are final. Set the same in your Stan Store product settings so checkout matches the page.

The waitlist form uses your Beehiiv list, tagged `goddess-creator-program`.

## Goddess Creator Club waitlist

**allaiamedia.com/club** (goddess.allaiamedia.com/club sends people there too). Made for the club's Instagram bio.

- She gives her first name, email and Instagram. Words live in `src/data/goddess-club.ts`; set `instagram` there to the club's handle and the page links to it.
- Each signup goes three ways: your list (`/api/waitlist`, the same Upstash storage as the community), an email to `notifyEmail` through FormSubmit, and your Beehiiv newsletter so you can email everyone when doors open. Until the storage is connected the email copy is the record, so nothing is lost.
- The first FormSubmit email asks you to confirm the address once. Click the link in it.
- Signing up again with the same email updates her name and handle, it does not add her twice.
- **See the list:** open allaiamedia.com/club#list, enter your host code, and download it as a spreadsheet.

## Where forms go

Every form on the site (newsletter, Goddess Creator Program waitlist, Goddess Creator Club waitlist, The Architecture application) is sent from the visitor's browser through FormSubmit **to allaiaj.luise@gmail.com with a copy to allaiapower@gmail.com** (`src/scripts/send-to-inbox.ts`). FormSubmit only delivers for an inbox it has activated for the site the form is on, and allaiaj.luise@gmail.com is activated for www.allaiamedia.com. That is why every form lives on www.allaiamedia.com, the Club page included: a form on goddess.allaiamedia.com would need a new activation. FormSubmit also refuses requests from servers, so the sending cannot move into a Vercel function. Newsletter and waitlist signups are still added to Beehiiv. To add a form, give it `data-mail="<id>"` and a subject in `src/scripts/mail-forms.ts`.

## The course: three parts, twelve modules

- All the words are in `src/data/goddess-course.ts`. What Allaia believes, and the order things go in, is in `docs/GODDESS-VOICE.md`. Read it before changing a lesson.
- The chart readings inside the course (strengths, weak spots, rituals, look) are in `src/data/goddess-chart-self.ts`. The life design chart is in `src/data/goddess-life-chart.ts`.
- Never rename a step id or a journal id. Her saved answers hang on them.

## My week

The calendar on My routine. Ideas, ready weeks and colours are in `src/data/goddess-week.ts`. It saves with her login, and Allaia sees it under "Read her work". Her daily habits are separate: they repeat every day and make her streak.

## Vision board

On the home screen, up to 20 photos. `src/scripts/goddess-board.ts` makes each photo small (about 130 KB, location removed), lays out the collage, and saves it as a picture or phone wallpaper. The order and words are part of her saved work. The photos are kept on her device, and with her login under `gca:photos:<uid>`. Allaia sees them under "Read her work" and in "Download everything". Removing a client deletes them. A full board is about 3 MB, so the free 250 MB holds roughly 70 full boards.

## Guides

Six essentials guides in `src/data/goddess-guides.ts`, shown under Guides & resources and on My routine. After a wording change run `node scripts/build-guides.mjs` to make the PDFs in `public/guides` again. The PDFs open for anyone who has the link.

## My 2027

A place on the home screen with its own menu item: her goals (`src/scripts/goddess-goals.ts`, questions in `src/data/goddess-goals.ts`) and her vision board. Goals are part of her saved work (`goals`), and Allaia sees them under "Read her work".

## Home screen

Everything she uses daily is on Home, with quick links at the top: today, My week, My 2027 (goals, vision board), her natal chart and the life design chart. The calendar is one element that moves between Home and My routine (`placeWeek`). What she writes in the life design chart is the same as in module 6 of the course.
