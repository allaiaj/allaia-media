# Reel Studio

Private tool at `/reel-studio`. Not linked anywhere on the site, `noindex`, kept out of the sitemap.

Footage never leaves the device. The browser reads it, edits it and encodes it, so there's nothing to upload and nothing stored on a server.

## The routine

1. **Your footage.** Drop in every raw clip, untrimmed. The studio scans each one for its liveliest moments, so the dead second where you hit record never makes the cut. Star the clips that would stop your scroll: each version opens on a different one.
2. **The trend.** Screen-record the trending reel from your For You feed and drop it in. The studio finds its cuts and its beat, and your versions follow the same rhythm. Paste the trending text format written your way, with an empty line between each option.
3. **Your versions.** Pick how many and hit *Make versions*. Each one gets a different hook, a different clip mix and different text. Play them, tweak any one (*Next hook*, *Remix*, rewrite its text), lock the ones you love, then *Export all*.

Trends save on the device, so you can come back to one with fresh footage next week.

## The audio rule

Exports are silent by default. Post the reel, then add the trending sound inside Instagram. That links your reel to the audio's page, which is where the reach comes from. If you need the sound in the file anyway, tick *Put the trend audio in the file*.

## Browsers

Chrome, Edge or Safari 17+ (desktop is fastest). The output is an MP4 at 1080×1920 / 30fps in H.264, which is what Instagram expects.

## Code

`src/pages/reel-studio.astro` holds the page. The logic lives in `src/lib/reel-studio/`:

- `plan.ts`: chooses the hook, the mix, the moments and the text
- `media.ts`: reads footage, finds motion, beats and the trend's cuts
- `compose.ts`, `preview.ts`, `exporter.ts`: drawing, playback and the MP4 encode
- `app.ts`: the UI controller
