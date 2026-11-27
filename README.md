# Nuestro Adviento

A private advent calendar for two, built with React, TypeScript, and Vite. From December 1 to 24, 2026, a new envelope opens each day at midnight in Madrid (`Europe/Madrid`). Inside are puzzles and mini-games based on shared memories, from a family tree and a photo album to a route through the canals of Venice. The last envelope opens a Christmas tree full of gifts.

The interface and puzzle content are in Spanish. Progress is saved in the browser. The private Cloudflare deployment also syncs completed days and used hints across devices for the authorized player.

## Run locally

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To try the app on a phone connected to the same Wi-Fi, open the **Network** URL printed in the terminal.

| Command | What it does |
| --- | --- |
| `npm test` | Runs the Vitest suite |
| `npm run typecheck` | Checks TypeScript |
| `npm run build` | Builds the static app into `dist/` |
| `npm run preview` | Serves the built app locally |
| `npm run build:cloudflare` | Builds the app with cloud sync enabled |

On Windows, use `npm.cmd` and `npx.cmd` if PowerShell blocks the corresponding scripts.

## Test the calendar before December

Run `npm run dev` and open the development panel at the bottom of the page. Set a simulated date to open envelopes early, or enable the sample puzzles for days 1, 3, and 24. In production, sign in and press **Alt + Shift + D** (**Option + Shift + D** on Mac) to open a test session. Test progress stays separate in the current browser and does not sync to D1. Press the shortcut again or select **Salir del modo de prueba** to return to the regular calendar.

## Edit the puzzles and photos

| File | What to edit |
| --- | --- |
| `src/config.ts` | Calendar dates, time zone, and welcome text |
| `src/content/days.ts` | Puzzles for days 1–9 and the list of day entries |
| `src/content/laterDays.ts` | Puzzles for days 10–24 |
| `src/content/photos.ts` | Photo metadata and the homepage gallery |
| `src/content/venice.ts` | The Venice route puzzle and its photo memories |
| `src/content/christmasTree.ts` | The finale's gifts and messages |
| `src/components/puzzles/` | Puzzle interfaces and their interactions |
| `src/lib/puzzles.ts` and `src/types.ts` | Puzzle validation and data types |

Each day takes a title, instructions, and a puzzle. It can also include a hint, an ornament, a photo, or a reward. To add a new puzzle mechanic, define its type in `src/types.ts`, add its validation in `src/lib/puzzles.ts`, and register its component in `PuzzleRenderer.tsx`.

Add new photos to `src/assets/photos/` and import them in `src/content/photos.ts`. Use `galleryPhotos` to choose the photos shown on the homepage. To show a photo after a puzzle is solved, set the day's `photo` field and optionally add a `caption`.

Day 7's photo locations are configured in `src/content/days.ts`. Add a `location` with `lat`, `lng`, `radiusKm`, and `label` to each photo once its location is confirmed.

The map uses NASA GIBS Blue Marble imagery, a local city catalogue that includes GeoNames data (CC BY 4.0), and a Natural Earth map view via `world-atlas`.

## Deploy privately to Cloudflare

The private deployment uses **Cloudflare Access** for email sign-in, a **Worker** to authorize requests for the app and photos, and **D1** to store progress. It can use the provided `workers.dev` URL.

1. In Cloudflare Zero Trust, enable **One-time PIN** and note your team domain, such as `your-team.cloudflareaccess.com`. [Email sign-in setup](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/)
2. For a fresh deployment, create a D1 database and copy its ID into `wrangler.toml`. For an existing deployment, use its current database ID. Keep the binding named `DB`.

   ```sh
   npx wrangler login
   npx wrangler d1 create adviento-progress
   ```

3. Apply the database migration, build the cloud-enabled app, and deploy the Worker. [D1 command reference](https://developers.cloudflare.com/d1/wrangler-commands/)

   ```sh
   npx wrangler d1 migrations apply adviento-progress --remote
   npm run build:cloudflare
   npx wrangler deploy --keep-vars
   ```

4. Under **Zero Trust → Access controls → Policies**, create an **Allow** policy with **Include → Emails** and the player's exact email address. In **Workers & Pages → nuestro-adviento → Access**, protect **All traffic** and attach the policy. Copy the **AUD tag** from **Application values**. [Access policies](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/policy-management/#create-a-policy) · [Worker Access settings](https://developers.cloudflare.com/workers/configuration/cloudflare-access/)
5. Set these three secrets under **Settings → Variables and Secrets**, or use Wrangler. The Worker accepts a single exact address in `ALLOWED_EMAIL`.

   ```sh
   npx wrangler secret put ACCESS_TEAM_DOMAIN
   npx wrangler secret put ACCESS_AUD
   npx wrangler secret put ALLOWED_EMAIL
   ```

   Enter the team domain without `https://`, the full AUD tag, and the player's email address, respectively.
6. Open the site in a private window and sign in with the allowed address. Look for **Progreso sincronizado**. Complete a puzzle on an unlocked day and verify that it appears as completed when you sign in from another browser.

D1 saves completed days and hints used. An unfinished puzzle's internal state stays in the current session. Browser storage belongs to the site's origin, so local progress from an earlier URL does not transfer automatically.

### Deploy automatically from GitHub

Push the project to a **private** GitHub repository. In Cloudflare, open the existing Worker and go to **Settings → Builds → Connect**. Authorize that repository and use these settings. [Connect an existing Worker](https://developers.cloudflare.com/workers/ci-cd/builds/#connect-an-existing-worker)

| Setting | Value |
| --- | --- |
| Production branch | `master`, or the branch you use for production |
| Root directory | `/` |
| Build command | `npm run build:cloudflare` |
| Deploy command | `npx wrangler deploy --keep-vars` |
| Preview builds | Disabled |

A push to the production branch builds and deploys to the existing Worker. Keep the same D1 binding and database ID to retain saved progress. Keep the Access secrets in Cloudflare.

### Privacy and date locks

The date lock controls which envelopes are open in the interface. Once a player has signed in, their browser can download the bundled puzzle content, including answers and future surprises. Keep redeemable codes and other secrets out of the source code. Use the private deployment for any build that includes personal photos.
