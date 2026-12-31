# Kai Küppers — Product management portfolio

React and Vite serve [kaikueppers.com](https://kaikueppers.com/). The four case studies and essay use hash links, so deep links such as `/#lectern` load the same document. Artwork and fonts are bundled locally. See [third-party notices](public/third-party-notices.txt).

## Local checks

Use Node.js 24 and npm.

```sh
npm ci
npm test
npm run preview -- --host 127.0.0.1
```

The test command builds `dist/`, exercises the compiled app in jsdom and runs the function tests with a mocked upstream. It sends no analytics. With the preview running, use `node tests/site.mjs http://127.0.0.1:4173/` in a second terminal, substituting the printed port if needed. This compares the served files with the build and checks both redirects. Use `npm run dev` for editing.

## Vercel import

1. Import `RasberryKai/Portfolio-Homepage` from GitHub. Use `master`, repository root `./`, Vite, Node.js 24.x, `npm ci`, `npm run build` and output `dist`. Keep Vercel system environment variables enabled. No custom secrets or environment variables are required.
2. Check the generated Vercel URL before changing DNS. Open all four cards, follow the Next project loop, return with Escape and check the essay, mobile layouts, replay controls, icons and social image. The temporary domain must produce no analytics requests.
3. Check both redirects in the table. Follow a card and confirm the query stays before the hash. Run the offline proxy tests before cutover.
4. Save the existing DNS values for rollback. When ready, add `kaikueppers.com` to the production project and apply only the records Vercel shows for that domain. Keep unrelated records, including email, intact. Use direct DNS to Vercel so an extra proxy cannot replace the visitor address. Verify HTTPS, redirects and the production check below before retiring the previous host.

| Entry link | Temporary redirect |
| --- | --- |
| `/from/linkedin` | `/?utm_source=linkedin&utm_medium=profile&utm_content=featured` |
| `/from/linkedin-about` | `/?utm_source=linkedin&utm_medium=profile&utm_content=about` |

## Analytics and verification

The [Plausible Vercel guide](https://plausible.io/docs/proxy/guides/vercel) uses first-party script and event paths. Here `vercel.json` rewrites `/visits/script.js` and `/visits/event` to two [Node functions](https://vercel.com/docs/functions/runtimes/node-js). They use fixed Plausible destinations and filter requests and responses. The event function forwards the browser user agent and [Vercel's client address](https://vercel.com/docs/headers/request-headers#x-vercel-forwarded-for) as `X-Forwarded-For`. It never passes through cookies, authorization or debug headers.

Only the canonical production site participates. The client counts one pageview per route change and retains approved campaign labels. It respects GPC, DNT and the footer opt-out. Previews, embedded pages, known automation and unavailable storage disable tracking.

- **After cutover** use Plausible’s [installation check](https://plausible.io/docs/troubleshoot-integration). During a genuine eligible visit, inspect the first-party requests. A script response should be JavaScript. An event response of 202 alone does not confirm recording. The header `x-plausible-dropped: 1` means Plausible dropped it. Check the dashboard for real traffic, landing campaigns and hash paths. Leave privacy preferences intact.
- **Non-recording IP check** if needed, follow the [Events API debugging guide](https://plausible.io/docs/events-api#debugging) in a private, access-controlled Vercel test using the same server-side forwarding path. For a separate operator-only test, set `X-Debug-Request: true` on the outgoing request to Plausible. Expect HTTP 200. Compare the returned address to the edge address in memory and report only a match or mismatch. Never log or return the addresses or expose a public debug route. Do not replay visitor data or send a normal test pageview.
