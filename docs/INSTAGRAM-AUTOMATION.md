# Instagram comment-to-DM automation

Someone comments **goddess** on any post or reel. Within seconds she gets your
opener DM with a **send it to me ✨** button, and a short public reply appears
under her comment ("sent you a dm goddess 🤍✨"). When she taps the button, or
types "goddess" in your DMs, she gets the whole sequence: the waitlist link,
what she gets, and a closing message. Instagram allows one automatic DM per
comment; her tap opens a 24-hour window, which is what lets you send the rest
(ManyChat works the same way). It runs on the website (`api/instagram.js`),
so there is no ManyChat bill.

- Change the keyword, opener, button, sequence or public replies in `src/data/instagram-automation.js`.
  You can add more rules (another keyword, another DM), or limit a rule to
  certain posts.
- Instagram allows one private DM per comment, within 7 days of the comment.
  If she replies to the DM, you can keep chatting in your inbox as usual.

## Setup (once, about 30 minutes, plus Meta's review)

1. **Instagram:** the account must be a Professional account (Creator or
   Business). In the Instagram app: Settings → Messages and story replies →
   Message controls → Connected tools → turn on **Allow access to messages**.
2. **Create the Meta app:** go to developers.facebook.com → My Apps →
   **Create app**. Choose the use case **Manage messaging & content on
   Instagram**, then the app type **Business**.
3. **Connect your account:** in the app, open the Instagram use case →
   **API setup with Instagram login** → **Generate access tokens** → add
   @allaia.power and log in. Copy the **access token** and your
   **Instagram user ID** shown next to the account. On the same page, copy the
   **Instagram app secret**.
4. **Add them to Vercel:** Vercel → the allaia-media project → Settings →
   Environment Variables. Add:
   - `IG_ACCESS_TOKEN`: the token
   - `IG_USER_ID`: the user ID
   - `IG_APP_SECRET`: the Instagram app secret. If step 5 later fails with
     "Bad signature" in the logs, also add the Meta app secret (App settings →
     Basic) after a comma: `instagram-secret, meta-secret`.
   - `IG_VERIFY_TOKEN`: a password you make up, for example `goddess-2027-xyz`
   - `CRON_SECRET`: another password you make up (keeps the token renewal private)

   Then redeploy: Deployments → the latest one → ⋯ → Redeploy.
5. **Webhook:** back in the Meta app, under **Configure webhooks**:
   - Callback URL: `https://www.allaiamedia.com/api/instagram`
   - Verify token: the same `IG_VERIFY_TOKEN` you made up
   - Click **Verify and save**, then subscribe to the **comments** and **messages** fields.
6. **Test it:** while the app is in development mode, it only answers
   accounts that have a role on the app. Add a second Instagram account
   (a friend's or a spare) under App roles → Roles → **Instagram testers**,
   accept the invite from that account, then comment "goddess" on one of your
   posts from it.
7. **Go live for everyone:** submit **App Review** for advanced access to
   `instagram_business_basic`, `instagram_business_manage_comments` and
   `instagram_business_manage_messages`. Meta asks for:
   - your privacy policy link: `https://www.allaiamedia.com/privacy`
   - an app icon
   - a short screen recording of the test in step 6 (comment, then the DM arriving)
   - business verification, if Meta asks for it

   Review usually takes a few days to a few weeks. Once it is approved, switch
   the app to **Live**, and it answers everyone.

## The token

The token lasts 60 days. If the community storage (Upstash) is connected in
Vercel, the site renews it by itself every day. If it is not connected,
generate a new token in step 3 every ~50 days and replace `IG_ACCESS_TOKEN`.

## If it stops replying

Vercel → the project → Logs, filter for `/api/instagram`. Lines starting with
`instagram:` say what Instagram refused (for example an expired token).
