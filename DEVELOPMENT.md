# Working on the site

The source of João Saro's personal site. The page is designed in Penpot and built with Astro as plain
static HTML and CSS, then served by Cloudflare Workers.

- **What it should look like, and why:** [`design/README.md`](design/README.md). It holds the design
  rationale, decision log, current status and next steps. Read it before changing the design or the site.
- **How to build it:** this file.

## Requirements

- Node 22.23.4 or later (`engines` in `package.json`).
- `npm install` also installs the pre-commit hook.

## Commands

| Command                 | What it does                                                       |
| :---------------------- | :----------------------------------------------------------------- |
| `npm run dev:bg`        | Starts the dev server in the background at `localhost:4321`        |
| `npm run dev:status`    | Shows whether the background server is running                     |
| `npm run dev:logs`      | Prints its logs                                                    |
| `npm run dev:stop`      | Stops it                                                           |
| `npm run dev`           | Starts the dev server in the foreground                            |
| `npm run build`         | Builds the site to `dist/`                                         |
| `npm run preview`       | Serves the build locally                                           |
| `npm run lint`          | Checks only: Prettier, Stylelint, ESLint and `astro check` (types) |
| `npm run format`        | Fixes what it can: Stylelint, then ESLint, then Prettier           |
| `npm test`              | Tests the contact Worker's Turnstile check and spam marks          |
| `npm run smoke:contact` | Checks the contact Worker on `wrangler dev` (never sends mail)     |

## Where things are

```text
src/
├── pages/          index.astro (home) · projects/ · experience.astro · contact.astro · lab.astro (/lab, the workbench)
├── content/        the copy of each project's own page, /projects/<slug> (Markdown)
├── data/           site facts and each page's content (projects, experience, contact: copy and form rules)
├── layouts/        Base.astro: the head, fonts and global styles every page shares
├── components/     Arrow, Button, Dot, Wordmark
├── assets/
│   ├── icons/      fixed SVGs (pen mark, chevrons), imported as components
│   └── option-strokes.json   the hero's pen lines, exported from Penpot
└── styles/         tokens.css (colour, type, space) · global.css (base and type roles)
public/             files served as they are: favicon, phone icons, web manifest, portrait.svg
worker/             index.ts: the Cloudflare Worker behind /api/contact (the contact form, sent with Resend)
design/             concepts, brand assets and the generators behind them (see its README)
.github/profile/    the banner of the GitHub profile README
```

## The contact form's Worker

Static pages are served straight from `dist/`; only `/api/*` runs `worker/index.ts` (`wrangler.jsonc`).
It needs three secrets, kept out of the repo: `RESEND_API_KEY`, `CONTACT_TO` (the inbox) and `TURNSTILE_SECRET`.

**Spam:** [Turnstile](https://developers.cloudflare.com/turnstile/) stops bots: the page gets a token, the Worker
checks it, and without a good one nothing is sent. Pitches that still get through arrive with `[Possible spam]` in
the subject and the reasons at the end of the email; the phrases are in `worker/spam.ts`. To set Turnstile up:

1. In the Cloudflare dashboard, Turnstile → Add widget: hostname `joaosaro.com`, mode Managed.
2. Put the site key (public) in `turnstileSiteKey`, `src/data/contact.ts`. The build stops without one.
3. Set the secret key **before** the deploy: `npx wrangler secret put TURNSTILE_SECRET`. Without it nothing is sent.

- **Production:** `npx wrangler secret put RESEND_API_KEY`, then the same for `CONTACT_TO` and `TURNSTILE_SECRET`.
- **Locally:** put them in `.dev.vars` (ignored by git), with Turnstile's test secret and the hostname it answers with:
  `TURNSTILE_SECRET=1x0000000000000000000000000000000AA` and `TURNSTILE_HOSTNAMES=example.com`. Then run
  `PUBLIC_TURNSTILE_SITEKEY=1x00000000000000000000AA npm run build` and `npx wrangler dev`
  (`3x00000000000000000000FF` shows the click challenge). The Astro dev server doesn't run the Worker, so the form
  can't send from `npm run dev`.
- **Tests:** `npm test` calls the Worker with a stand-in for `fetch`: the Turnstile check and the spam marks.
- **Smoke test:** with `npx wrangler dev` running, `npm run smoke:contact` (or `npm run smoke:contact -- <base URL>`)
  checks each encoding, bodies that don't parse, the 413 limit (with and without Content-Length), the honeypot,
  the origin check and GET. It only posts what the Worker refuses, and checks that with the site's own
  `validateContact` before posting, so it never sends an email.
- **Previews:** the form doesn't send there: Turnstile only accepts `joaosaro.com`. Workers Builds uploads a
  preview version for each pushed branch. Secrets set with `wrangler versions secret put` carry forward to
  later versions, but if a preview has no secrets the form says "That didn't send". That's the setup, not the
  code: test on production after the deploy. While preview versions sit on top of the deployed one, plain
  `wrangler secret put` refuses; use `wrangler versions secret put`.

## Code style

The tools enforce it, and the pre-commit hook fixes staged files before every commit.

- **CSS** (`stylelint.config.mjs`): one property per line, a blank line between rules, kebab-case and BEM
  class names (`.button--solid`, `.wordmark__dot`). Use tokens from `tokens.css`, never raw values.
- **Code** (`eslint.config.mjs`): strict, type-checked TypeScript and strict accessibility rules. A blank
  line goes around types, functions, `if`s, loops and multi-line statements, and after a group of `const`s.
  `npm run format` adds the blank lines for you.
- **SVGs:** fixed ones go in `src/assets/icons/` and are imported as components. They stay inline only
  when code or data draws them, or when CSS styles each shape (decision 16 in `design/README.md`).

## Deploying

Cloudflare Workers serves `dist/` as static assets (`wrangler.jsonc`). Workers Builds deploys the main
branch to production and gives other branches a preview (`npx wrangler preview`) with the same settings.

## The profile banner

`README.md` is João's GitHub profile page. Its banner, `.github/profile/banner.svg`, redraws the home
page hero: the same portrait, pen strikes and fonts, cut down to the letters it uses and embedded in the
file. It plays once, then rests, and holds still under reduced motion. If the hero copy or the portrait
changes, redraw it with `design/tools/profile-banner.py` (usage at the top of the file).
