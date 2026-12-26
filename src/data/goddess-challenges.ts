// Ideas Allaia can tap when she sets a challenge. She can change every word.
export type ChallengeKind = 'week' | 'day';
export const challengeIdeas: Record<ChallengeKind, [title: string, text: string][]> = {
  week: [
    ['Dance for yourself', 'Take a video of yourself dancing, wearing something that makes you feel sexy. Lingerie, a dress, a silk nightgown. You don’t have to post it. Just take it.'],
    ['Take yourself out', 'Go on a date with yourself. Dress up, choose the place you have been saving, and leave your phone in your bag.'],
    ['Say what you want', 'Once this week, say exactly what you want, without explaining it and without saying sorry.'],
    ['Wear the good things', 'The perfume, the dress, the nice glasses. Use what you have been saving for a special day. You are the special day.'],
    ['Clean your full diet', 'Unfollow or mute ten accounts that make you feel less. What you watch is part of what you eat.'],
    ['Move how you like', 'Move your body three times this week in a way you truly enjoy. Not to change it. To be in it.'],
    ['Be seen', 'Post one thing you were scared to share. If you are not ready, film it and keep it.'],
    ['A home for her', 'Choose one corner of your home and make it look like hers. Flowers, a candle, clean and calm.'],
    ['One evening offline', 'No phone from dinner until morning. Notice what your own voice says when it is quiet.'],
  ],
  day: [
    ['Look at her', 'Stand in front of the mirror for one minute and say three things you love about yourself, out loud.'],
    ['One song', 'Play your favourite song and dance until it ends.'],
    ['Receive', 'Accept every compliment and every offer of help today. Only say thank you.'],
    ['Ten quiet minutes', 'Sit in silence for ten minutes. Watch your thoughts and let them pass.'],
    ['Write to her', 'Write three lines from the woman you are at the end of 2027.'],
    ['Kind words only', 'Do not say one bad thing about yourself today, not even as a joke.'],
    ['Outside', 'Walk for twenty minutes without headphones.'],
    ['Dress as her', 'Get dressed today as the woman you are becoming, even if you stay home.'],
    ['Say no', 'Say no to one thing that drains you. No long explanation.'],
    ['Tell someone', 'Tell someone you love what you admire in them.'],
    ['Take the photo', 'Take one photo of yourself in beautiful light. Keep the one you like, not the perfect one.'],
    ['Eat slowly', 'Eat one meal today at a table, slowly, with no screen.'],
  ],
};
