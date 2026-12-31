# Deployment and analytics

Runbook for hosting [kaikueppers.com](https://kaikueppers.com/) on Vercel. For local setup, see the [README](../README.md).

## Vercel import

1. Import `RasberryKai/Portfolio-Homepage` from GitHub. Use `master`, repository root `./`, Vite, Node.js 24.x, `npm ci`, `npm run build` and output `dist`. Keep Vercel system environment variables enabled. No custom secrets or environment variables are required.
2. Check the generated Vercel URL before changing DNS. Open all four cards, follow the Next project loop, return with Escape and check the essay, mobile layouts, replay controls, icons and social image. The temporary domain must produce no analytics requests.
3. Check both redirects in the table. Follow a card and confirm the query stays before the hash. Run the offline analytics tests before cutover.
4. Save the existing DNS values for rollback. When ready, add `kaikueppers.com` to the production project and apply only the records Vercel shows for that domain. Keep unrelated records, including email, intact. Use direct DNS to Vercel so an extra proxy cannot replace the visitor address. Verify HTTPS, redirects and the production check below before retiring the previous host.

| Entry link | Temporary redirect |
| --- | --- |
| `/from/linkedin` | `/?utm_source=linkedin&utm_medium=profile&utm_content=featured` |
| `/from/linkedin-about` | `/?utm_source=linkedin&utm_medium=profile&utm_content=about` |

## Analytics and verification

The portfolio uses [Umami’s proxy setup](https://docs.umami.is/docs/bypass-ad-blockers) with two fixed [external rewrites on Vercel](https://vercel.com/docs/routing/rewrites).

| Portfolio path | Self-hosted destination |
| --- | --- |
| `/u.js` | `https://umami.kueppers-brosch.de/script.js` |
| `/api/send` | `https://umami.kueppers-brosch.de/api/send` |

The rewrites match the production host only and skip cross-site or sibling-site fetches and requests with authorization headers. `/api/send` also skips requests with cookies. `/u.js` accepts them because browsers attach same-origin cookies to the script request. Filtering of pageview bodies happens in the app. A direct rewrite does not inspect arbitrary request bodies. The site uses `strict-origin` to keep query strings out of the HTTP referrer.

The [tracker configuration](https://docs.umami.is/docs/tracker-configuration) was checked against Umami 3.0.3. Automatic tracking is off. The router sends one [manual pageview](https://docs.umami.is/docs/tracker-functions) for home, each case study and the essay on entry or navigation. Anchors on the same page do not count again. The only payload fields are the portfolio website ID, hostname, sanitized URL and, on entry, an optional referring origin. The URL keeps approved labels for `utm_source`, `utm_medium`, `utm_campaign` and `utm_content`.

Previews, embedded pages and known automation suppress analytics. To exclude your own browser, use the tracker’s built-in switch: run `localStorage.setItem('umami.disabled', '1')` on the site. The before-send hook accepts only the router’s own pageviews.

1. Run `npm test`. For an upgrade, also inspect a local copy of the public script and run `node tests/analytics.mjs /path/to/script.js` after building. Both tests mock network requests.
2. After deployment, compare the response from `https://kaikueppers.com/u.js` with the upstream script. Verify both LinkedIn redirects and the HTTPS landing page without sending a test event.
3. Confirm pageviews, hash paths and campaign attribution in the portfolio dashboard after a genuine eligible visit. An HTTP response alone cannot confirm recording.
