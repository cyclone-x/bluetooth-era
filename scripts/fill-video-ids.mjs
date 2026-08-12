// Fills in the blank videoId fields in app/data/tracks.ts using the
// YouTube Data API v3, searched with YOUR OWN API key.
//
// This exists so that finding the actual videos is something you run and
// review, not something baked in by me — a couple hundred auto-matched
// search results on an unusual catalog like this WILL contain some wrong
// picks (remixes, live versions, reaction videos, region-locked uploads),
// so budget time to skim the printed matches before you trust them.
//
// Setup:
//   1. Get a key: console.cloud.google.com -> enable "YouTube Data API v3"
//      -> Credentials -> Create API key.
//   2. export YOUTUBE_API_KEY="your-key-here"
//   3. node scripts/fill-video-ids.mjs
//
// Quota note: search.list costs 100 units per call, and the free daily
// quota is 10,000 units — so this script can only do ~100 lookups a day
// on the default quota. With 199 tracks, plan to either request a quota
// increase or run it across two days; the script skips any track that
// already has a non-empty videoId, so it's safe to re-run.

import { readFile, writeFile } from "node:fs/promises";

const API_KEY = process.env.YOUTUBE_API_KEY;
if (!API_KEY) {
  console.error("Set YOUTUBE_API_KEY first, e.g.:\n  export YOUTUBE_API_KEY=your-key-here");
  process.exit(1);
}

const TRACKS_PATH = new URL("../app/data/tracks.ts", import.meta.url);

const TRACK_LINE_RE =
  /\{ id: "([^"]+)", title: "((?:[^"\\]|\\.)*)", artist: "((?:[^"\\]|\\.)*)", film: "((?:[^"\\]|\\.)*)", year: (\d+), duration: (\d+), videoId: "([^"]*)" \}/g;

function unescape(s) {
  return s.replace(/\\"/g, '"').replace(/\\\\/g, "\\");
}

async function searchVideoId(title, artist) {
  const q = encodeURIComponent(`${title} ${artist}`);
  const url =
    `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video` +
    `&maxResults=1&q=${q}&key=${API_KEY}`;

  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`YouTube API error ${res.status}: ${body}`);
  }
  const data = await res.json();
  const item = data.items?.[0];
  if (!item) return null;
  return { videoId: item.id.videoId, matchedTitle: item.snippet.title };
}

async function main() {
  let src = await readFile(TRACKS_PATH, "utf-8");

  const matches = [...src.matchAll(TRACK_LINE_RE)];
  console.log(`Found ${matches.length} tracks in tracks.ts`);

  let filled = 0;
  let skipped = 0;

  for (const m of matches) {
    const [full, , titleRaw, artistRaw, , , , videoId] = m;
    if (videoId) {
      skipped++;
      continue;
    }

    const title = unescape(titleRaw);
    const artist = unescape(artistRaw);

    try {
      const result = await searchVideoId(title, artist);
      if (!result) {
        console.warn(`  no result:  ${title} — ${artist}`);
        continue;
      }
      console.log(`  matched:    ${title} — ${artist}\n              -> [${result.videoId}] ${result.matchedTitle}`);

      const replaced = full.replace('videoId: ""', `videoId: "${result.videoId}"`);
      src = src.replace(full, replaced);
      filled++;

      // Stay well clear of per-second rate limits.
      await new Promise((r) => setTimeout(r, 150));
    } catch (err) {
      console.error(`  error on "${title}":`, err.message);
      console.error("  Stopping here — likely hit the daily quota. Re-run tomorrow, or from where this left off.");
      break;
    }
  }

  await writeFile(TRACKS_PATH, src, "utf-8");
  console.log(`\nDone. Filled ${filled}, already had an ID ${skipped}, ${matches.length - filled - skipped} left blank.`);
  console.log("Now open app/data/tracks.ts and spot-check the matches before deploying.");
}

main();
