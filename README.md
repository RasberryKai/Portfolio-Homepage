<p align="center">
  <a href="https://kaikueppers.com/"><img src="public/portfolio-preview-v1.jpg" alt="Kai Küppers’ product management portfolio, with illustrations for Qualitas Pro, Lectern, Tradity and CGI / Door James." width="100%"></a>
</p>

# Kai Küppers: product management portfolio

Four product case studies and a short essay, at **[kaikueppers.com](https://kaikueppers.com/)**.

## What’s inside

| | |
| --- | --- |
| **[Qualitas Pro](https://kaikueppers.com/#qualitas-pro)** | We had a finished product and no software customers. What went wrong, and the pivot we’re testing. |
| **[Lectern](https://kaikueppers.com/#lectern)** | The Mac study app I built for my own exams. [Source code](https://github.com/RasberryKai/Lectern). |
| **[Tradity](https://kaikueppers.com/#tradity)** | Redesigning a stock market game for schools so that learning wins, not the luckiest bet. |
| **[CGI / Door James](https://kaikueppers.com/#cgi-door-james)** | Redesigning support for a workplace booking app, which cut the support bill by 30% on average. |
| **[How I work with AI agents](https://kaikueppers.com/#working-with-ai-agents)** | How I split design, code and QA between Claude and Codex. |

## How it’s built

- **React 19 and Vite, with plain CSS.** No router or UI framework. Pages use hash links, so `/#lectern` opens that case study directly.
- **Interactive examples.** The case studies include small demos, such as a flashcard review and a simulated trade. They use sample data and respect reduced-motion settings.
- **Analytics without cookies.** Plausible runs through two small Vercel functions that forward only pageviews with an approved set of fields. It respects GPC and Do Not Track, and there’s an opt-out in the footer.
- **Local assets.** Fonts and artwork are bundled with the site.

## Run it locally

You need Node.js 24.

```sh
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server |
| `npm test` | Builds the site, then tests the compiled app in jsdom and the analytics functions against a mocked upstream |
| `npm run preview` | Serves the last build |

Local runs never send analytics. To also check the served files and redirects, keep `npm run preview -- --host 127.0.0.1` running and use this in a second terminal, changing the port if needed:

```sh
node tests/site.mjs http://127.0.0.1:4173/
```

## Project layout

```text
src/      Pages, case studies, styles and artwork
api/      Vercel function entry points for analytics
lib/      Request filtering and forwarding behind them
tests/    Site, app, analytics and proxy tests
public/   Icons, social image and third-party notices
docs/     Deployment runbook
```

Hosting, DNS and analytics checks are in the [deployment runbook](docs/deployment.md). Font licences are in the [third-party notices](public/third-party-notices.txt).
