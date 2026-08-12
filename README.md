# Bluetooth Era

A one-page nostalgia mixtape site. Next.js App Router + TypeScript + Tailwind v4,
built off the "sending / receiving" street-market artwork.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## ⚠️ Add real video IDs

`app/data/tracks.ts` now has your real 199 songs (title/artist/album/duration),
split into three sides of the mixtape — but every `videoId` is still blank.

I didn't search YouTube and pick links for these myself. Two ways to finish it:

**Option A — run the lookup script yourself** (recommended for a list this size):

```bash
export YOUTUBE_API_KEY="your-key-here"   # console.cloud.google.com -> enable YouTube Data API v3 -> Credentials
node scripts/fill-video-ids.mjs
```

It searches each title+artist, writes matched IDs straight into `tracks.ts`,
and skips anything that already has an ID (safe to re-run). Read the comment
at the top of the script first — the free daily quota only covers about 100
lookups, and a couple hundred auto-matches on this kind of catalog *will*
include some wrong picks (remixes, live versions, region-locked uploads), so
budget time to skim `app/data/tracks.ts` afterward before deploying.

**Option B — paste me links.** If you'd rather hand-pick official uploads
for some or all of these, paste the YouTube links here and I'll fill them in.

Per your own brief: only keep IDs for uploads you have the right to use, or
that are the rights holder's own upload with embedding enabled — drop
anything that resolves to an unofficial reupload.


## What's in here

- `app/data/tracks.ts` — the 2–3 playlists, one array each. Adding a song is
  a one-line object literal.
- `app/hooks/useYouTubePlayer.ts` — loads the YT IFrame API once (module
  scope), drives play/pause/seek/next/prev, advances on `ENDED`, and
  auto-skips + fires a `youtube_playback_error` analytics event on `onError`
  (videos do get pulled or de-embedded after you ship).
- `app/components/player/` — `Player.tsx` renders two real, separate blocks
  (`hidden sm:flex` desktop pill / `sm:hidden` mobile card) and hands the
  *same* live iframe host to whichever one is on screen for the current
  viewport, so there's only ever one player instance and it's never hidden.
- `public/bg/scene-wide.png` / `scene-tall.png` — from the artwork you sent;
  swapped in automatically via `@media (orientation: portrait)`.
- `public/logo.png` — the "Bluetooth Era" wordmark you sent. Not placed in
  the layout (the brief's four corners are already spoken for by the clock,
  listener count, and socials) — wire it in as a favicon/OG image, or drop
  it in the mobile card header if you want a mark on-page.

## Design notes

Palette pulled straight from the reference art: sodium-amber streetlight,
Bluetooth-logo blue, weathered signage rust, paper-cream. Display type is
Fraunces (the hand-painted-signage warmth of "NEW STAR"), body/UI is Inter,
and the clock + duration figures run in Space Mono for a Nokia-LCD feel.

The signature motion: a travelling dotted glow along the filled seek bar,
and a soft ring that pulses from the play button while a track is live —
both nod to the glowing hand-off beam between the two phones in your
artwork ("Sending... / Receiving...").
