# FunVerse

A mobile-first Next.js 16 App Router site. The ten guest activities work without a database, ads, analytics, login, or external content APIs. Air Canvas remains a separate static demo at /air-canvas/index.html and needs a camera, a secure browser context, and jsDelivr.

## Run and verify

Use Node 24 and npm. From the repository root run:

```sh
npm ci
npm test
npm run dev
```

Open http://localhost:3000. For production verification stop development, run `npm run build`, then `npm start -- -p 3100`. With Python Playwright and system Chromium installed, run `python3 tests/browser.py` against that server. Override TEST_URL and CHROMIUM for different addresses and binaries. Tests expect the built-in catalog with integrations off. The test writes screenshots to /tmp and uses an isolated browser profile. Lighthouse can audit the production homepage without external credentials.
After building, run `node tests/admin.mjs` to verify admin authorization, input checks and throttling on a separate local server using port 3102.

## Architecture

* app contains static pages, metadata, sitemap, robots, error/loading UI and the server-only management API. Pages revalidate at five minutes and an administrator save invalidates the root layout. Refresh open tabs after a change.
* lib/catalog.ts defines stable activity IDs by array position. Append new entries without reordering stored IDs. Register the lazy component at the matching index in components/activity.tsx, add artwork in components/home.tsx and Tamil FAQ text in lib/tamil.ts. Follow the Props contract in games/shared.tsx and call finish once. Strings use English|Tamil. Keep question delimiters out of user content.
* games contains client-only state machines, timers and question banks. lib/logic.ts contains standalone calculations. Guest scores are personal records, not trusted competitive scores. Weekly targets rotate on Mondays UTC, daily puzzles at midnight UTC. The homepage trending list is editorial. Recommendations prioritize unplayed activities.
* Browser state under fv: includes preferences, recent activity IDs, streak dates, top five scores per scored activity, consent and saved wheel options. Clear site data to reset. Names are transient. Sharing uses text and the activity URL. Links open a fresh challenge. Downloads can include names. Results are never posted to the server.
* Public rankings, cross-device accounts and public score submissions are deliberately off. There is no public leaderboard moderation queue. Add authenticated, server-verifiable sessions and moderation before accepting public scores. Device-local times and client timers are unsuitable for competitive ranking.

## Deploy to Vercel

1. Import this directory as a Next.js project, select Node 24, and use the repository build command. Do not enable static export because the admin API and on-demand invalidation use the Node runtime.
2. Copy .env.example to .env.local for local configuration. In hosting settings set NEXT_PUBLIC_SITE_URL to the canonical HTTPS origin without a trailing slash and NEXT_PUBLIC_CONTACT_EMAIL to a monitored mailbox. Rebuild after any public variable change. Never place secrets in NEXT_PUBLIC variables.
3. Review the legal text in lib/catalog.ts and lib/tamil.ts for the operator, local laws, retention and contact details. Check links, sitemap.xml, robots.txt, mobile play, consent withdrawal, metadata, and a fresh browser session on staging. Keep ad flags false until eligibility, consent and placements have been reviewed.
4. Use deployment protection for staging. Apply edge rate limits to /api/manage, including failed logins and feedback. The built-in limit is per warm process per minute (20 requests, 5 for feedback) using Vercel's forwarded client address. Configure a trusted proxy and distributed limits before scaling elsewhere. Require HTTPS, protect /admin with additional access controls if available, and rotate credentials. The admin sign-in page is public, dashboard data and writes require a server-verified bearer secret.

## Optional administration and storage

Set ADMIN_SECRET to a random secret of at least 32 characters using a password manager. Enter it at /admin. The dashboard keeps it in tab memory only. No default password is supplied. Missing configuration disables management. Connect a least-privilege MongoDB Atlas user through MONGODB_URI with TLS, regional network access and read/write privileges for the funverse database only. The driver creates collections on first write. No setup seed is needed.

- configuration has a single document with string _id "site" and value containing disabled (integer IDs), ads (boolean), placements (array of feed, banner, games, reward), questions and daily. Only public overrides belong here. They are included in client pages.
- feedback documents contain an ObjectId, message (1–1000 characters) and created (date). The dashboard lists the latest 50 and supports deletion. Set a retention policy and index created in Atlas. Disable anonymous feedback at the edge if abusive. Database outages fall back to the built-in catalog with ads off.

Use the dashboard JSON editor to override individual sets. Empty objects restore defaults. A dated puzzle uses UTC. The following is an example format only.

```json
{
  "questions": {
    "3-2": [["🚢🧊", "Titanic", "Cars", "Up", "Ocean voyage"]],
    "6-0": [["Do you share snacks?", "Often", "Sometimes", "Rarely"]]
  },
  "daily": {
    "2030-01-01": ["3 + 5", "8", "7", "9", "Count up five", "3 plus 5 is 8"]
  }
}
```

Movie keys 3-0 through 3-2 correspond to Tamil, Bollywood and Hollywood. The correct answer comes first and display order is shuffled. Friendship choices score 2, 1, 0 in order. Personality keys 7-0 and 7-1 require 10–15 rows of question, first style and second style. Movie and friendship banks accept 1–15 rows. Daily rows have question, correct answer, two distractors, hint and explanation. Edit the randomized brain test in games/quiz.tsx.

## Google services

No live credentials or publisher approval are included. Integration code is unverified against live Google services. The first-party opt-in is a basic preference control. Before activating tags, integrate a Google-certified consent platform where required, implement applicable regional choices and age protections, and verify consent signals with Google. Do not enable tracking in markets where the consent setup is incomplete. A local checkbox alone does not meet all contractual requirements.

For GA4 set NEXT_PUBLIC_GA_ID (G-…). Register an event-scoped custom dimension named activity for the activity parameter. Events are activity_start, activity_complete and activity_exit. Enable Analytics Data API and grant a service account Viewer access. Set GA_PROPERTY_ID (numeric), GA_CLIENT_EMAIL and GA_PRIVATE_KEY server-side. Escaped newlines are accepted. Reports use the last 28 complete days. Abandonment is estimated from starts minus completions. Reporting boundaries, blocked tags and repeat visitors can affect figures. Missing access or data displays unavailable.

For AdSense, configure the approved ca-pub- identifier and numeric responsive feed and banner slot IDs. Add the publisher-issued ads.txt in public if required. Use manually placed display units only and disable Auto ads on game routes. Development shows labeled placeholders. Production needs explicit approval flags, consent and enabled placements. Display requests are made on intersection with a 60-second per-placement cooldown. No display slots mount during play.

Only enable H5 for approved games and domains. The official Ad Placement API uses natural replay breaks after results on reaction, memory and movie games. Review eligibility individually before enabling. Set NEXT_PUBLIC_BREAK_SECONDS (default 300, floor 180). Optional rewarded inventory requires the separate rewards flag and gives a cosmetic star only. No normal result depends on an ad. Verify test inventory, blocked scripts, no-fill callbacks, mobile spacing and eligibility in the provider's test environment. Never click live ads to test.

### Netlify production storage

For Netlify, set FUNVERSE_BLOBS=true in both build and function environments, then redeploy. This takes precedence over MongoDB. The native site-scoped funverse store persists the configuration key and individual feedback/ entries across deploys. Deploy previews sharing the site store must keep writes disabled. Use the dashboard to remove messages. Changing storage providers does not migrate data. Keep ADMIN_SECRET in Netlify production environment settings and never expose it with a NEXT_PUBLIC prefix. Leave analytics and ad flags off until approved and configured. Use the Netlify Next.js runtime with npm run build and .next as the publish directory.
