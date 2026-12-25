// Comment-to-DM automation: the rules. Used by api/instagram.js.
//
// How it flows (the same way ManyChat does it, within Instagram's rules):
// 1. She comments a keyword. She gets the opener DM with a button, and a short
//    public reply appears under her comment.
// 2. She taps the button (or types the keyword in your DMs). That opens a
//    24-hour window, so she gets every message in `sequence`, one after another.
// Instagram allows only one automatic DM per comment, which is why the opener
// asks her to tap: her tap is what lets you send the rest.
//
// Keywords match as whole words, any capitals: "Goddess", "GODDESS ✨" both count.
// posts: leave empty for every post and reel, or list post IDs to limit a rule.

export const rules = [
  {
    id: 'goddess',
    keywords: ['goddess'],
    posts: [],
    opener: `hi goddess 🧚🏻‍♀️ i'm so happy you're here

tap below and i'll send you everything 🤍`,
    button: 'send it to me ✨',
    sequence: [
      `here's your link to join the goddess creator club waitlist 🤍
allaiamedia.com/club`,
      `when you sign up you'll get:
✨ my goddess resources and pdfs
✨ the manifestation tips i don't share anywhere else
✨ first access to the inner circle when doors open`,
      `she's already in you. this is where you become her 💫

reply here if you have any questions 🤍`,
    ],
    publicReplies: [
      'sent you a dm goddess 🤍✨',
      'check your dms goddess 🧚🏻‍♀️',
      'just sent it to you 🤍',
      'it is in your dms ✨',
    ],
  },
];
