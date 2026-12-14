# Outreach automation runbook

**Read this first on every scheduled run.** Allaia asked for this setup on 2026-11-09:

- **at most 35 emails per weekday in total, counting new pitches and follow-ups together** (Allaia raised this from 25 on 2026-11-09)
- new pitches at most 20 per day, sent in chunks across the four runs
- runs at 08:07, 10:07, 13:07 and 15:07 Bali time (Asia/Makassar), Monday to Friday
- new resort and villa pitches until **Tuesday 1 December 2026**. Brand pitches continue after that
- two follow-ups per resort: day 3 and day 7 after the first email

**Travel dates (Allaia, 2026-11-12): December 8 to 16.** Earlier pitches said 8 to 20; new pitches and all follow-ups use 8 to 16.

**Scope: Phuket and Phang Nga** (Allaia, 2026-11-09). That means 5-star resorts and luxury villas on Phuket island (from 2026-11-12, Allaia widened this to any 5-star hotel, not only ultra-luxury ones, plus more villas and villa companies; 4-star hotels stay out), plus Phang Nga (Khao Lak, Natai, Koh Yao, Phang Nga Bay), whose `place` is "the Phuket area". Bali, Bangkok, Samui, Krabi and the rest of Thailand are `skipped`.

**Sending route (Allaia, 2026-11-09): send through the Gmail connector (`send_message`).** Her Mac isn't available, and she checked the test email: the links reached her looking normal, so she approved this route. The connector wraps links in a google.com/url redirect; she has accepted that. `scripts/outreach/send_batch.py` stays as a fallback if she ever wants the Mac route.

Everything goes out from **allaiapower@gmail.com** using the Gmail tools. The source of truth is `docs/outreach/queue.csv` on branch `claude/phuket-resorts-influencer-emails-fe1myw`.

## queue.csv

Columns: `n, resort, area, to, cc, greeting, hook, place, proof, draft_id, status, sent_at, thread_id, subject, fu1_at, fu2_at, notes`

`status` values:

- `queued`: the email is known and the row is ready to send
- `research`: the contact still needs to be found
- `sent`: the pitch has gone out (`sent_at` holds the Bali-time ISO timestamp)
- `fu1`: follow-up 1 has gone out
- `done`: follow-up 2 has gone out
- `replied`: the resort answered, so stop all follow-ups
- `bounced`: the address failed
- `no_email`: no credible contact was found
- `skipped`: a duplicate or already pitched, with the reason in `notes`

## Each run, in order

1. `git pull` the branch. Get the current Bali date and time. If it is Saturday or Sunday, stop.
2. **Check for replies and bounces.**
   - For every row in `sent` or `fu1`, call `get_thread(thread_id)`. If the thread has any message whose sender is not allaiapower@gmail.com, set `replied` and note who replied.
   - Search `from:mailer-daemon newer_than:3d` and match addresses. Set `bounced` on any match.
   - Never answer a resort on Allaia's behalf. Only tell her.
3. **Work out this run's budget.**
   - Count every email already sent today (Bali date): new pitches plus follow-ups.
   - `remaining_today = 35 - sent_today`.
   - This run's budget is `ceil(remaining_today / runs_left_today)`, counting this run, with the four runs at 08:07, 10:07, 13:07 and 15:07, and never more than 10. That spreads the day evenly instead of sending in one go.
   - Spend the budget on follow-ups first, oldest due date first. Follow-up 2 goes before follow-up 1, because it closes a thread. Then use what's left on new pitches.
   - Any due follow-ups that don't fit roll over to the next run or the next weekday. They are never dropped.
4. **Send follow-ups that are due**, within the budget, **only to resorts that have not replied** (Allaia's rule).
   - Right before each follow-up, check again: `get_thread(thread_id)`, then search Gmail for `from:<recipient domain> after:<sent date>` to catch replies sent from a different address or in a new thread.
   - Any human reply counts, including "not interested" or "please use our form". Set `replied` and send nothing more.
   - An automatic acknowledgement or out-of-office message does not count as a reply. Note it in `notes`; the follow-ups still go out.
   - Follow-up 1 is due when status is `sent` and today ≥ sent date + 3 calendar days.
   - Follow-up 2 is due when status is `fu1` and today ≥ sent date + 7 calendar days.
   - If a due date falls on a weekend, the follow-up goes out on the next weekday run.
   - Send it as a reply in the same thread: `send_message` with `replyThreadId`, the same `to` and `cc`, and subject `Re: <subject>`. Plain `body` plus `htmlBody`.
   - Set `fu1_at` or `fu2_at`, and the status.
5. **Send new pitches** with whatever budget is left, only while today ≤ 2026-12-01.
   - New pitches are also capped at 20 per day, counting rows whose `sent_at` is today.
   - Take rows in `n` order with status `queued` or `research`.
   - For a `research` row:
     - Find the property's contact email. Accept only an address shown on the official website, the brand site, an official fact sheet or press release, or two independent reputable listings. Never guess an address from a naming pattern. Prefer a PR or marketing contact, then a general info address, then reservations.
     - Write `hook`: one accurate, specific detail plus its verb, for example "your Sky Villas over Kata Bay have". If you can't confirm a detail, use `<resort> has`.
     - Set `proof`: `LA` for wellness- or spa-led properties, otherwise `AA`.
     - Dedupe: search Gmail `in:sent` for the email domain and the resort name. If it was pitched before, mark `skipped`.
     - If no credible email exists, mark `no_email` and move to the next row.
     - **Groups:** before pitching, check whether the same hotel group or owner already declined or passed Allaia to marketing (e.g. Minor/Anantara, Banyan Tree, Kasemkij/Cape Kudu). If so, skip and note it.
     - **Villas:** many Phuket villas are run by a management company (Elite Havens, Villa Getaways, Shibumi and others). If the only address you can find belongs to a management company that has already been pitched, mark the villa `skipped` with the note "covered by <company>". Never email the same company twice in the same round. If a villa has its own direct address, pitch the villa.
   - For a row with `draft_id`: get the draft and check it contains "luxury travel & lifestyle creator", "December 8 and 16", "What I'd create" and "40.8K". If it does, `send_message(draftId=...)`. If not, rebuild the email from the template below.
   - Record `sent_at`, `thread_id`, `subject` and `status=sent`.
6. Commit `queue.csv` with message `outreach: <date> run <time>` and push it. Use a plain push, never force; if the push is rejected, pull and retry.
7. **Report** to Allaia in the session: what was sent, any replies (with the resort and a one-line gist), bounces and errors. At the 15:07 run, give the day's totals.
8. **Safety stops.** Pause the scheduled task (`update_trigger enabled=false`) and tell Allaia if:
   - there are 5 or more bounces in one day,
   - Gmail returns a sending-limit or spam error, or
   - fewer than 5 sendable rows remain, after researching and appending more 5-star hotels (ultra-luxury not required) and villas on Phuket and in Phang Nga first.
9. **End.** After 2026-12-01, send no new resort or villa pitches, but keep sending their follow-ups until they are done. Brand pitches and follow-ups continue. Only disable the scheduled task when Allaia asks, or when the brand list can't be topped up and nothing is left in `sent` or `fu1`, and then send her a final summary.

## Phase 2: brands (rows where `place` is `brand`)

- **Sending account (Allaia, 2026-11-09).** Brand emails must go out from **allaiaj.luise@gmail.com**, never from allaiapower@gmail.com. The Gmail tools in this session are connected to allaiapower@gmail.com only. So **do not send any brand pitch or brand follow-up** until a run can confirm that the connected account is allaiaj.luise@gmail.com (check the sender of a recent `in:sent` message). If it can't, skip phase 2 and remind Allaia in the run report. Resort and villa emails stay on allaiapower@gmail.com.

- **When:** start brand pitches only once no resort or villa rows (any `place` other than `brand`) are left in `queued` or `research`. Resort follow-ups keep priority inside the daily budget. The 35-a-day cap and follow-up rules still apply.
- **Brands are continuous** (Allaia, 2026-11-09). The 1 December cut-off applies to resorts and villas only. Brand pitches carry on Monday to Friday after 1 December until Allaia says stop. When fewer than 10 sendable brand rows remain, research and append more brands, following the tier order below.
- **Shipping to Bali is hard, so Indonesian brands come first.** Work in `tier` order from `notes`:
  - **ID**: Indonesian or Bali brands, plus luxury brands sold in Indonesia (for example on sephora.co.id). For these, pitch the brand's Indonesia PR team or distributor, or Sephora Indonesia, never global HQ.
  - **SEA**: Southeast Asian brands.
  - **INTL**: global brands. Pitch these only after the ID and SEA rows are done, and only when their site confirms delivery to Indonesia.
  - When adding new brands, look for Indonesian ones first.
- **Research each brand before pitching:**
  - Confirm on the brand's own shipping or checkout page that it ships to Indonesia. If it doesn't, set `no_ship`.
  - Find the best contact, in this order: a PR, influencer or creator email for the Indonesia or APAC team, then the global PR or influencer email, then press@ or collabs@ on the official site. If the brand only takes applications through a form, set `form_only` and put the URL in `notes` for Allaia.
  - Dedupe against Gmail `in:sent` and existing collaborations: WISKII, Kitty Activewear, On Me Bali, Stormyy, Bubblegum, Ayo Lab, Dior and Mealira. For a brand she has already worked with (WISKII, Dior), only send a "working together again" variant, and mention the earlier collab.
- **Beauty and perfume are luxury only.** Never add a mass, drugstore or masstige brand. The one exception Allaia approved is Fenty Beauty. Rare Beauty: no.

### Brand pitch template

Allaia's rules (2026-11-09): don't over-promise. A **gifted** collab is **one** Reel **or** one carousel, never both, plus **1–3 Stories**. The bigger package is for **paid** partnerships only. There is no "both" option for brands.

Subject: `two ways we could work together, <brand>`

```
<p><greeting></p>
<p>I'm Allaia (<a href="https://www.instagram.com/allaia.power/">@allaia.power</a>), a wellness &amp; lifestyle creator based in Bali, with content focused on feminine life, pilates and feminine fashion. I'd love to create content with <brand>.</p>
<p>I handle everything - concept, styling, shooting and production - so you receive beautiful lifestyle content you can repost on your own channels.</p>
<p>What I'd create:<br>- 1 cinematic Instagram Reel, potentially as a Collab Post<br>- 1 carousel of professionally styled photography<br>- 3–5 Instagram Stories<br>- Optional short-form video assets for your ads and social channels, separately negotiated</p>
<p>Three ways we could work together:<br>1. Gifted collab - you send pieces to Bali, I create the content above, with organic usage rights<br>2. Paid partnership - a content package built to your brief, full usage rights<br>3. Both</p>
<p>40.8K followers on Instagram and 32K on TikTok, with 8.6M Instagram views in the last 90 days. Recent collabs: Bubblegum the Brand (879K views) and Kitty Activewear (562K).</p>
<p>Media kit: <a href="https://www.allaiamedia.com/brand-collabs">allaiamedia.com/brand-collabs</a></p>
<p>Just reply 1, 2 or 3 and I'll take it from there.</p>
<p>Allaia<br><a href="https://www.instagram.com/allaia.power/">@allaia.power</a></p>
```

### Brand follow-ups

- **Day 3:** `Floating this back up in case it got buried. I'd love to create content with <brand> this season. Just reply 1, 2 or 3 and I'll take it from there.`
- **Day 7:** `A last note from me - I'm planning my content for the coming weeks. If a collaboration with <brand> could work, just reply 1, 2 or 3 and I'll take it from there. Either way, thank you for your time.`

## Pitch template (resorts and villas)

Subject: `three ways we could work together, <resort>`

`<place_line>`:

- If `place` is Phuket, "the Phuket area" or Thailand: `I'll be in <place> anytime between December 8 and 16, and I'd love to feature a stay with you.`
- If `place` is Bali: `I'm based in Bali, so I can work around dates that suit you, and I'd love to feature a stay with you.`

`<proof>`:

- `AA`: `Recent features: Aksari Ubud (106K views) and Alloura Villa (227K).`
- `LA`: `Recent features: Lumeira Bali (879K views) and Aksari Ubud (106K).`

HTML body (the plain-text body has the same words, with full URLs):

```
<p><greeting></p>
<p>I'm Allaia (<a href="https://www.instagram.com/allaia.power/">@allaia.power</a>), a luxury travel &amp; lifestyle creator based in Bali, and <hook> been on my list for a while. <place_line></p>
<p>I handle everything - concept, shooting and production - so you receive beautiful lifestyle photos and films you can repost on your own channels.</p>
<p>What I'd create:<br>- 1 cinematic Instagram Reel, potentially as a Collab Post<br>- 1 carousel of professionally styled photography<br>- 3–5 Instagram Stories documenting the experience<br>- Optional short-form video assets for your social channels, separately negotiated</p>
<p>Three ways we could work together:<br>1. Hosted stay - the content above, with organic usage rights<br>2. Paid partnership - a content package built to your brief, full usage rights<br>3. Both</p>
<p>40.8K followers on Instagram and 32K on TikTok, with 8.6M Instagram views in the last 90 days. <proof></p>
<p>Media kit: <a href="https://www.allaiamedia.com/brand-collabs">allaiamedia.com/brand-collabs</a></p>
<p>Just reply 1, 2 or 3 and I'll take it from there.</p>
<p>Allaia<br><a href="https://www.instagram.com/allaia.power/">@allaia.power</a></p>
```

## Follow-up 1 (day 3)

```
<greeting>

Floating this back up in case it got buried. I'm planning my stays for December 8 to 16 and would love to include <resort>.

Just reply 1, 2 or 3 and I'll take it from there.

Allaia
@allaia.power
```

For Bali, replace the middle line with: `I'm planning my December content and would love to include <resort>.`

## Follow-up 2 (day 7)

```
<greeting>

A last note from me - I'm finalising my December plans this week. If a collaboration with <resort> could work, just reply 1, 2 or 3 and I'll take it from there. Either way, thank you for your time.

Allaia
@allaia.power
```

## Voice rules

Use Allaia's voice: short, warm and confident. No exclamation marks. No "journey", "vibes", "queen" or "let's go". Follow the pitch rules in `phuket-resorts-2026-11.md`.

---

# Phase 3: Seoul, January 15–22, 2027 (Allaia, 2026-12-13)

**This phase replaces the run steps above for scheduled runs from 2026-12-14.** Phuket, Phang Nga and KL are finished. Brand pitches (phase 2) stay blocked until allaiaj.luise@gmail.com is connected.

Allaia asked: "Send more emails every day. You should send to new leads, plus follow-ups, and reply to those who replied."

- **Runs:** every day, including weekends, at 10:00 and 16:00 Seoul time (Asia/Seoul), which is 09:00 and 15:00 in Bali (Allaia, 2026-12-13).
- **Queue:** `docs/outreach/seoul-2027-01-emails.csv`. Columns: `n,name,type,to,subject,status,sent_at,thread_id,fu1_at,fu2_at,notes`. Status values are the same as queue.csv.
- **Caps:** at most 25 emails a day in total. New pitches are capped at 15 a day. Follow-ups come first, then new pitches. Replies don't count toward the cap.
- **New pitches stop on 2027-01-06.** Follow-ups stop on 2027-01-10. After that, only handle replies, until Allaia says stop.
- **Account:** send from allaiapower@gmail.com with `send_message`.

## Each run

1. `git pull`. Get the Bali date and time.
2. **Check replies on every outreach thread.** That means every row in this CSV with status `sent`, `fu1` or `replied`, plus the KL CSV threads. Use `get_thread`. Then search `in:inbox newer_than:2d -from:allaiapower@gmail.com` for collab replies that arrived in a new thread. Check bounces with `from:mailer-daemon newer_than:2d`.
3. **Answer replies** using the reply rules below.
4. **Send follow-ups** that are due: day 3 (`fu1`) and day 7 (`fu2`), in the same thread, and only to rows still in `sent` or `fu1`. Re-check the thread right before sending. An auto-acknowledgement is not a reply.
5. **Send new pitches.** When fewer than 15 sendable leads are left, research more first.
6. Update the CSV, then commit and push (`outreach: seoul <date> <time>`).
7. **Report to Allaia** in the session:
   - what was sent
   - every reply and what you did with it
   - every draft waiting for her, with a link
   - bounces

## Reply rules (Allaia's voice: short, warm, no exclamation marks)

**Send the reply yourself** only when it uses facts Allaia has already given and commits her to nothing new:

- Thank-yous, and polite answers to a no ("I completely understand, I'd love to stay in touch").
- "Forwarded to our team" messages: send a short thank-you.
- **Contact details.** WhatsApp: +971 50 866 8299 or +63 956 216 1407 (both WhatsApp). Instagram: @allaia.power. Media kit: https://www.allaiamedia.com/brand-collabs. (Her TikTok handle is not confirmed, so do not give it.)
- **Stats:** 40.8K Instagram, 32K TikTok, 8.6M Instagram views in the last 90 days, more than 8 in 10 views from non-followers.
- **Her dates:** in Seoul January 15–22, 2027, flying from Bali.
- **The deliverables already pitched:**
  - hotel: 1 Reel plus Stories, plus photos for their channels
  - clinic: 1 Reel plus Stories, experience-focused, no before-and-after claims, labelled as a collab
  - airline: 1 Reel plus Stories on the flights, plus photos and videos

**Write a draft in the thread, and don't send it,** when the reply needs her decision. Examples:

- picking specific nights or dates
- accepting a counter-offer, or any change to the deliverables
- rates, fees, payment, contracts or usage rights
- passport details, or medical or health forms
- anything she hasn't told you

Put her known facts in the draft and mark the gaps with [brackets]. Tell her about each draft in the report.

**Things to watch:**

- **Night clashes.** Track confirmed hotel nights in `notes` so two hotels never get the same night.
- **Clinic bookings.** Every clinic booking draft must mention her **NSAID painkiller allergy**.
- **Her medical details** (shared with Yonsei An): TMJ for about 5 years, no medications, allergic to NSAIDs, not pregnant, no fear of needles. Only put these in a draft, never in a sent email, unless she approves.
- **Never invent** a fact, a handle, a promise or a date. If in doubt, draft.

## New leads

Research types, in this order:

1. **Luxury 5-star hotels in Seoul**, plus Paradise City Incheon once you have a second source for its address.
2. **Aesthetic and dermatology clinics.** Boutique ones, registered for foreign patients, with a named doctor. Avoid factory chains.
3. **Business-class airlines** flying Bali to Seoul, nonstop or with one stop.
4. **Luxury spas and wellness places in Seoul**, such as hanok spas and head spas.

**Rules:**

- **Email check:** accept an address only from the official site, or from two independent listings. Never guess one.
- **Avoid lead-gen pages.** Skip "Gangnam skin clinic for foreigners" style websites unless you can tie them to the real clinic.
- **Dedupe** against Gmail `in:sent` (by domain and name) and against this CSV.
- **Groups:** skip any hotel whose group has already declined. Four Seasons Seoul declined on 12-11.
- **Track the rest:** add leads with no email to `seoul-2027-01.md` as DM leads.

### Templates

Use the exact wording sent on 2026-12-11. You can read it in any thread in the CSV.

- Hotel subject: `Seoul collab, January 15–22, <Hotel>`
- Clinic subject: same pattern as the hotel subject.
- Airline subject: `Creator collab, Bali to Seoul in Business Class, January 15–22`

**Follow-up 1 (day 3):**

```
Hi <name/team>,

Floating this back up in case it got buried. I'm planning my Seoul trip for January 15 to 22 and would love to include <name>.

Would you be open to it?

Warmly,
Allaia
@allaia.power
```

**Follow-up 2 (day 7):**

```
Hi <name/team>,

A last note from me - I'm finalising my Seoul plans for January 15 to 22. If a collaboration with <name> could work, I'd love to hear from you. Either way, thank you for your time.

Warmly,
Allaia
@allaia.power
```

## Daily lead scraping (Allaia, 2026-12-14: "Don't forget to scrape more leads daily")

Research new leads in **every** run, even when the day's sending cap is already used.

- **Target:** at least **10 new leads a day**, split across the 10:00 and 16:00 runs.
- **Leads with a verified email:** add them to `seoul-2027-01-emails.csv` as `queued`, then pitch them within the daily caps. Any left over go out in the next run.
- **Leads with no email** (WhatsApp, KakaoTalk or Instagram only): add them to the "DM leads" table in `seoul-2027-01.md`, with their WhatsApp number or Instagram handle and the source. List them in the run report so Allaia can message them herself.
- **Widen the search beyond hotels, clinics and airlines**, still keeping it luxury and Seoul only:
  - luxury K-beauty brands with Seoul flagships or spas (for example Sulwhasoo, the history of Whoo, Amorepacific)
  - head spas and hanok spas
  - luxury hanok stays
  - premium pilates and wellness studios
  - fine-dining restaurants with a hotel or brand tie-in
  - luxury fashion concept stores
  - foreigner-friendly hair salons in Cheongdam
- **Sources:** official sites first. The Visit Seoul and Gangnam Medical Tourism Center listings, Michelin Guide pages, Creatrip, and press releases come next. The email rules still apply: official site or two independent listings, and never guess.
- **Every report shows the day's lead count:** how many were found, how many have an email, and how many are DM-only.
