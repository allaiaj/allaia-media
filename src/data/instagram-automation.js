// Comment-to-DM automation: the rules. Used by api/instagram.js.
// When someone comments one of the keywords, she gets the DM privately and a
// short public reply under her comment (one of the replies, picked at random).
// Keywords match as whole words, any capitals: "Goddess", "GODDESS ✨" both count.
// posts: leave empty for every post and reel, or list post IDs to limit a rule.

export const rules = [
  {
    keywords: ['goddess'],
    posts: [],
    dm: `hi goddess 🧚🏻‍♀️ i'm so happy you're here

here's your link to join the goddess creator club waitlist 🤍
allaiamedia.com/club

when you sign up you'll get:
✨ my goddess resources and pdfs
✨ the manifestation tips i don't share anywhere else
✨ first access to the inner circle when doors open

she's already in you. this is where you become her 💫`,
    publicReplies: [
      'sent you a dm goddess 🤍✨',
      'check your dms goddess 🧚🏻‍♀️',
      'just sent it to you 🤍',
      'it is in your dms ✨',
    ],
  },
];
