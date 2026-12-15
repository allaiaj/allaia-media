# Goddess Creator Program — member app

Lives on its own subdomain: **goddess.allaiamedia.com**. It is not part of the main site: noindex, out of the sitemap, not linked anywhere. Send the link in the welcome email with the member's access code.

How it is wired (`vercel.json`): the subdomain's home page shows the app (the page file is `src/pages/program.astro`). `allaiamedia.com/program` redirects to the subdomain, and any other page opened on the subdomain goes back to allaiamedia.com, so the two never mix.

One-time setup in Vercel: Project → Settings → Domains → add `goddess.allaiamedia.com`. If your DNS is not managed by Vercel, add the CNAME record Vercel shows you (`goddess` → `cname.vercel-dns.com`) at your domain provider. To use a different subdomain, change it in Vercel and in the four `goddess.allaiamedia.com` lines in `vercel.json`.

## What members get

| Tab | What it does |
| --- | --- |
| Today | Day X of 90 (or a countdown before Jan 11), affirmation of the day, next live call, a morning routine she can edit (resets daily, with a streak), the 5-minute confidence ritual, this week's roadmap tasks |
| The 6 weeks | Each week's live call, lessons, actions and walk-away, with the recording link once it exists |
| Roadmap | All 13 weeks of the 90-day roadmap as checklists, with dates and progress |
| Workbook | Every reflection prompt, saved as she types. Download or print |
| AI prompts | "My brand" form fills every prompt in automatically. Copy button on each |
| Brand deals | Outreach tracker with day 4 and day 10 follow-up reminders, deal totals, CSV export, 5 pitch templates that fill themselves in, negotiation script |
| Bonuses | The Goddess Aesthetic (with a content day shot list) and The Goddess Confidence Code (with the 7-day camera challenge) |
| Resources | Audios, PDFs, ebooks, templates, program links, backup and restore |
| Inner Circle | VIP only: 1:1 calls, what's included, pitch review |

Tiers unlock automatically from the code she enters. Goddess Rising sees an upgrade note instead of Brand deals and the three brand-deal prompts.

## Your weekly to-do in the app

Everything you edit lives in `src/data/goddess-program.ts`:

- **Before Jan 11:** fill in `program.callTime`, and the links in `program.links` (live call room, group chat, Drive folder, Calendly, workbook PDF).
- **Resources:** paste each file's link into its `url` in `resources`. Blank links show as "arriving soon".
- **After each call:** paste the recording link into that week's `recording`.

## Access codes

The codes are not stored in this repo (it is public). Only one-way hashes are. To set your own codes, add an environment variable in Vercel (Project → Settings → Environment Variables) and redeploy:

```
GODDESS_ACCESS_CODES = rising:YOUR-CODE,creator:YOUR-CODE,inner:YOUR-CODE
```

You can list several codes for one tier, for example one per member, so you can retire a code without affecting anyone else.

## Honest limits

- The code gate keeps casual visitors out. It is not real security: the program content is in this public repo and in the page itself. For cohort 2, make the repo private or move the content behind a login.
- Members' progress is saved in their own browser. Different phone or laptop means starting fresh, unless she uses Download backup and Restore in Resources. Clearing browser data erases it.

# Sales page

Live at **allaiamedia.com/goddess-creator-program** (linked in the footer). Share this link in your reels, DMs and the GODDESS keyword reply.

It changes by itself on these dates (Dubai time), all set in `sales` in `src/data/goddess-program.ts`:

| When | What visitors see |
| --- | --- |
| Until Dec 18 | "Founding spots open Friday 18 December", a countdown and a waitlist form |
| Dec 18 to Dec 31 | Founding prices, Join buttons, the 72-hour bonus until Dec 21, the founding bonus |
| Jan 1 to Jan 8 | Regular prices and a "doors close" countdown |
| From Jan 9 | "Cohort 1 is full" and a cohort 2 waitlist |

To see any state yourself, add `?preview=pre`, `?preview=founding`, `?preview=regular` or `?preview=closed` to the link.

Before Dec 18:

- Create one Stan Store product per tier, with the payment plan turned on, and paste the links into `sales.checkout`. Until then the Join buttons open your Stan Store home.
- Change the Stan prices to regular on Jan 1. The page switches by itself; Stan does not.
- Update `sales.spotsLeft` as seats sell.
- Confirm the refund policy in the FAQ (7 days, before the first live call). It came from the launch plan's example.

The waitlist form uses your Beehiiv list, tagged `goddess-creator-program`.
