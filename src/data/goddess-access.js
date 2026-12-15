// Goddess Creator Program — who may enter the member app and the community.
// Shared by the app page (at build time) and the community API (at run time),
// so a code that opens the app also lets her post.
//
// Only SHA-256 hashes live here: the repository is public, the codes are not.
// To change the member codes, set GODDESS_ACCESS_CODES in Vercel as
// "rising:CODE,creator:CODE,inner:CODE" (several codes per tier are fine).
// To change the host code, set GODDESS_HOST_CODE.
import { createHash } from 'node:crypto';

export const TIERS = ['rising', 'creator', 'inner'];

export const sha = (s) => createHash('sha256').update(String(s).trim().toUpperCase()).digest('hex');

const defaultMemberHashes = {
  '650ceb3314f039a70473e20c669357e29215f4e7509660ae7d87e06d1c0c9f29': 'rising',
  'fbb946ccdf21e879b5914e89dab6e0b8c8095a76d3aea8b0f7950eac48d03e06': 'creator',
  '27aa2b354dacc1928517b279a93c8f53fa24f50d365cc48adad41a5805a2aa5a': 'inner',
};
// Allaia's own code: opens every tier and posts as the host.
const defaultHostHashes = ['a91e76c4d529ecda527335faeb570fce95606f5f2b28b60d224571c106c72a7d'];

/** hash -> tier, from the env var when it is set. */
export function memberHashes(envCodes) {
  if (!envCodes) return { ...defaultMemberHashes };
  const out = {};
  for (const pair of envCodes.split(',')) {
    const [tier, code] = pair.split(':');
    const t = (tier || '').trim().toLowerCase();
    if (code && TIERS.includes(t)) out[sha(code)] = t;
  }
  return out;
}

export function hostHashes(envHost) {
  return envHost ? envHost.split(',').filter(Boolean).map(sha) : [...defaultHostHashes];
}

/** { tier, host } for a code, or null when it opens nothing. */
export function who(code, env = {}) {
  if (!code) return null;
  const h = sha(code);
  if (hostHashes(env.GODDESS_HOST_CODE).includes(h)) return { tier: 'inner', host: true };
  const tier = memberHashes(env.GODDESS_ACCESS_CODES)[h];
  return tier ? { tier, host: false } : null;
}
