# Design — João Saro portfolio

Handoff doc: what was decided, why, where it lives, and what's next.
Working designs are in **Penpot** (project **joaosaro**, file ["New File 3"](https://design.penpot.app/?screen=workspace&team-id=2f1be954-9d1b-812a-8008-e679dcc4d95d&file-id=683138aa-fa3f-805e-8009-1632e1b4e591));
this folder holds the assets, tokens and generators the Astro site will use.

## Status (Dec 2026)

- **Hero: done** — Penpot page **Home**, board **Home — Desktop** (1440 × 900).
  Preview: `concepts/home-desktop-hero.png`.
- **Logo: done** — Penpot page **Logo**, board **Logo — final**. Header now uses the new wordmark.
- **Inner pages: concept drafted** — "The line carries on" (see below). Penpot page **Home**, boards
  `Projects — Desktop`, `Experience — Desktop`, `Contact — Desktop` and `Note — click transition`.
  Previews: `concepts/projects-desktop.png`, `experience-desktop.png`, `contact-desktop.png`, `transition-note.png`.
  Waiting for João's review and real content.
- **Hero on phone and iPad: drafted** — boards `Home — Mobile` (390 × 844) and `Home — iPad portrait`
  (820 × 1180). Previews: `concepts/home-mobile-hero.png`, `home-ipad-portrait-hero.png`.
- **Inner pages on phone: drafted** — boards `Projects — Mobile`, `Experience — Mobile`, `Contact — Mobile`,
  `Projects — Kintrae sheet (mobile)`. Previews: `concepts/projects-mobile.png`, `experience-mobile.png`,
  `contact-mobile.png`, `project-sheet-mobile.png`.
- **Interaction states and phone menu: drafted** — boards `States — interactions` and `Menu — Mobile`
  (row 4 on the Home page). Previews: `concepts/states-interactions.png`, `concepts/menu-mobile.png`.
- iPad portrait inner pages: rules below, not drawn.
- **Homepage hero: built** (Dec 13) in `src/pages/index.astro`: desktop, portrait (phone and tablet) and
  short landscape, see "Hero across screen sizes".
- **Projects page and project dialog: built** (Dec 13) in `src/pages/projects/` with João's real projects
  (Kintrae, AtlasGuess, A Bunch of Dados, this site); see "Projects page (built)".
- **Experience page: built** (Dec 13) in `src/pages/experience.astro`, data in `src/data/experience.ts`;
  see decision 18; content from the CV.
- **Contact page and form: built** (Dec 14) in `src/pages/contact.astro` and `src/components/ContactForm.astro`,
  copy and rules in `src/data/contact.ts`, sending in `worker/index.ts` (Resend); see decision 19. Boards
  `Contact — Desktop`, `Contact — Mobile` (reworked) and `Contact — form states` (new). Previews:
  `concepts/contact-desktop.png`, `contact-mobile.png`, `contact-form-states.png`. To go live it needs the real
  inbox and a Resend key (see "Next steps"). The phone Menu: not built yet.

## Brief

- A new personal site to **say who João is, keep it simple, show the portfolio**.
- The **CV lives on a secondary page** (reached from "Experience"), not in the main nav.
- Keep the identity of the 2017 site (https://joaosaro.netlify.app): ink + yellow,
  the lemon mark, "with a twist of lemon" — but less raw, more refined.

## The hero (final spec)

**Idea:** João's portrait drawn with a pen, **right to left, left unfinished**.
Three of the unfinished strokes carry on as pen lines to the three options:

| Option | Comes from | Why |
|---|---|---|
| **Projects** | a forehead hair strand (the mind) | projects are what you think up |
| **Experience** | the top eyelid (the eyes) | experience is what you've seen |
| **Contact** | the lip corner (the mouth) | contact is how you talk |

Rules of the drawing (`brand/portrait-unfinished.svg`):
- Right side fully drawn; towards the left strokes are **absent, never faded**.
- Where the pen stopped, strokes end in a **dry-pen edge** (fine scratchy teeth), not a clean cut.
- Left eye drawn simply (brow, lids, iris); left moustache unfinished, but the **lip line runs whole to its corner**.
- More hair at the top left.
- Each option line **grows out of a real stroke tip** (same direction, starts at the stroke's
  weight, then eases off) and ends at a lemon dot next to the option.

Layout (1440 × 900, one screen):
- Top: wordmark "João Saro." (left, Fraunces 26, tracking −1%, lemon period) · **Let's talk →** pill (right, ink;
  label JetBrains Mono 500 14, then the **pen mark**: a tapered paper stroke ending at a lemon dot, not a glyph; see decision 15).
- Middle: options right-aligned to the dot column (x≈556), lines into the face. Option titles
  Fraunces 34 (tracking −0.8), descriptions Fraunces 15 muted, numbers mono 12.
- Bottom left, the statement:
  - `Hello, I'm João` (mono label 13, sentence case, muted)
  - ~~Front-end engineer~~ ~~Full-stack~~ ~~Product engineer~~ — JetBrains Mono 17, ink,
    each crossed out with its **own hand-drawn pen strike** (tapered, wobbly, angled differently;
    thin, ~5 px at its widest, through the middle of the x-height so the words stay readable)
  - **Just a maker with a twist of *lemon*.** — Fraunces 46 (h1), "lemon." in italic
- Content edges ≈120 px both sides; art scaled 0.83 so the whole beard and ear fit.

## Hero across screen sizes (Dec 2026)

**Three compositions, switched by orientation and room** (Dec 13; rules in `src/pages/index.astro`).

| Rule | Devices | Composition |
|---|---|---|
| landscape, ≥ 1024 wide and > 540 tall | laptops, desktops, iPad landscape | **Desktop**: options in a right-aligned column, long lines into the face, statement bottom-left. The art takes the tighter of width and height, so the lead always shows. |
| portrait (any width) | phones and tablets held upright (boards `Home — Mobile`, `Home — iPad portrait`) | **Lead first, face points to the menu**: the statement on top; then the face, cut by the left edge through the middle of its left eye (not mirrored); the menu to its right, each word after a lemon dot, joined to the face's drawn right-hand outline by a short tapered ink line (back of the hair → Projects, ear → Experience, jaw → Contact). Phone (< 600): Let's talk becomes a full-width button at the bottom; tablet keeps the header pill and moves the menu out to 52 % of the width so the lines don't stay stubs. |
| landscape, < 1024 wide or ≤ 540 tall | phones on their side, short windows (board `Home — Phone landscape`) | **Two columns**: lead left; the whole face and the menu right, as tall as the screen allows but never squeezing the lead under 300 px. Tighter gutters; the h1 and menu words follow the height. |

Why horizontal lines, not lines running *down* to a list: the face is ordered hair → ear → jaw from the
top; lines dropping to a list would cross or reverse the order. Each line stays at its anchor's height.

Sizes:
- Phone (board `Home — Mobile`): art × 0.44, the portrait's left 33 % off screen (the left eye cut in half); words Fraunces 26 in a
  column 41 px right of the ear, **no numbers or descriptions**; h1 Fraunces 38 on two lines; the header
  keeps only the wordmark; **Let's talk** is a full-width button at the bottom, in the thumb's reach.
  Why: the lead says who João is before the menu, and the menu sits in the lower half, under the thumb.
  On phone the lines leave the face's outline, not the unfinished strokes (the crop hides that side), so
  the phone tells the story a little differently from desktop. Explored on the Home page, row 3:
  `Explore — Mobile v1` (the replaced "word on its line" phone), `A` (lead below) and a mirrored try
  (rejected: a mirrored face changes João's likeness, and the words touched the eye).
- iPad portrait (Dec 13): the phone composition at tablet size; words only (no numbers or descriptions), the
  dot column at 52 % of the content width. The earlier "word on its line" iPad board is kept as
  `Explore — iPad portrait v1`.
- Phone landscape (Dec 13): two columns, so the h1 and the menu sit on one 390 px tall screen; at
  667 × 375 the face is about 180 px tall.
- iPad landscape was tried as a scaled copy of the desktop board and dropped: Penpot breaks text in
  auto-layout groups when a group is scaled, and the rule above covers it.

## Inner pages across screen sizes (Dec 2026)

Phone (390), drawn:
- Header: wordmark + **Menu** pill (opens a full-screen menu with the three options); section label
  under it.
- **Projects**: one column. The pen line comes in from the left, passes the lead and runs down the
  **left margin (x 24)** with a lemon dot at the top of every card; cards indent to x 48 (picture
  318 wide, title Fraunces 24, one line, tags). Ends on "Next → Experience".
- **Experience**: the timeline line at x 32 with a dot per role; phase label, role, company, one line.
  The right column of desktop (View the CV, works with, speaks, based in) stacks below; the CV
  button goes full width.
- **Contact**: email Fraunces 32 with the line underlining it into a dot; Copy address full width;
  GitHub / LinkedIn / 2017 site as rows split by rules. Fits one screen.
- **Project dialog → full-screen sheet**: sticky top bar (mark, meta, close), then name, lead, picture,
  the two buttons stacked full width (website first), then "How it's built" with the line and dots.

iPad portrait (768–834), rules (not drawn):
- Projects: the desktop **2 × 2 grid** fits (two 344 px columns, line down the gutter).
- Experience: phone layout (timeline, side info stacked below) at the wider measure.
- Contact: desktop layout with the email at ~64 px.
- Project dialog: centred, **one column** (~640 wide, scrolls): left-column content first, then the stack.

iPad landscape and up: the desktop designs.

## Projects page (built, Dec 13)

- **Projects:** Kintrae, AtlasGuess, A Bunch of Dados and this site, all side projects. Work for
  employers (the Cobalt design system) stays off: João's call, it is corporate work. Data, copy and links
  in `src/data/projects.ts`; the copy is my draft from each repo's README and stack, for João to edit.
- **Heading:** "Side projects I've been building lately." (João picked "A few things…" on Dec 13; the
  reshape put the category noun in, as the gate asks). The old
  "Design systems, product UI and a few side projects." is gone with the design system.
- **Layout (reshaped Dec 13 to pass the design-taste gate, João's call):** three parts instead of the
  Penpot grid. (1) An opening screen: label, h1 "Side projects I've been building lately.", a fact line,
  "See the projects", and beside it the four projects as an index panel on sand (each one's favicon on
  a pen line with lemon dots) that opens each dialog. The panel opens with the label "Open one to see its
  stack" (in ink: muted is under 4.5:1 on sand), each name carries the pen-mark arrow, and a row tints
  to paper on hover and keyboard focus (decision 24). (2) The dealt **photo-chapters** moment (kit files
  in `public/assets/moments/`, loaded by `MomentsHead.astro`; token aliases in `tokens.css`): the
  section holds while each site's screenshot wipes in over the last, a panel naming the project.
  (3) A closing screen: "The tools behind them" as a panel of real tool icons, Let's talk and See the
  experience. The card grid, the page-wide pen line and the dialog picture were dropped: the moment
  wants each screenshot used once on the page. (The dialog picture came back on Dec 14: decision 25.)
- **The pen line (Dec 13, Penpot "Projects — Desktop v2" / "Projects — Mobile v2"):** one line through the
  page, the home's Projects line carrying on. Wide: in from the left edge, along above the heading, down
  the index panel as its rail, out under it to the margin (half the page edge), down past the projects and
  into a lemon dot at Next → Experience. Narrow: down the margin, across into the rail, back out. A script
  measures the page and draws it as one SVG path (redrawn on resize); the index keeps its own short rail
  without JavaScript. Beside the held screenshots, four dots ride in the pinned box on the line, the one
  on screen in ink (CSS `:has()` on the moment's `.is-on`). Next → Experience replaced "See the experience".
- **Pictures:** real screenshots of the live sites at 1440 × 900 (`tools/project-shots.mjs`).
  Kintrae's first-visit dialog is dismissed in localStorage before the shot; this site is shot from a
  local preview. AtlasGuess (redesigned Dec 21) is shot in dark, its
  default theme (João's pick over light), with a pin placed.
- **Links:** kintrae.org, atlasguess.vercel.app, abunchofdados.vercel.app (the repo's homepage field
  still says a-bunch-of-dados.vercel.app, which 404s); code on github.com/joaosaro/….
  Without a `label`, the main button reads "Visit the website". This site has no visit
  button (the visitor is already here), so "See the code" is its main one.
- **Marks and icons:** each project's own favicon is its dialog mark; tools use `simple-icons` in their
  brand colour (a colour under 2:1 on white, TanStack and Vitest, sits on an ink tile), and Playwright,
  missing from simple-icons, uses its official logo (`src/assets/icons/tools/playwright.svg`).
- **Dialog URLs:** a dialog's URL is its project's own page (decision 27); "This site" has none, so its
  URL is the projects page with the dialog already open.
  A click on an index row opens the native `<dialog>` as a modal and pushes its URL; Esc, ×, the
  backdrop and browser back close it (back if we opened it, else the URL is replaced by `/projects`).
  Without JavaScript the index rows and × are plain links, so it still works. Opening moves focus to the
  project's name.
- **Header:** `SiteHeader` (wordmark, nav with a lemon dot under the current page, Let's talk), over the
  first screen, also used by the home without its nav. On phone the nav drops to its own row until the
  Menu is built. Tablet edges on this page are 64 px at least (the checker's rule).
- **Design-taste gate:** the gate's rounds ran out (`GATE: OPEN`) while the reshape was in progress;
  the checker run directly afterwards leaves one FAIL: copy-headings on the chapter titles (project
  names only, e.g. "Kintrae"; the checker wants a noun saying what each is). The skip-link finding is
  waived (`.taste-skill/waivers.json`).

## Interaction states and phone menu (Dec 2026)

`States — interactions`:
- **Project card** — hover: lifts 2 px (soft ink shadow), picture zooms 3 % inside its frame, title
  gets a pen underline and "→". Click opens the dialog.
- **Hero option** — hover: line thickens 1.6 → 2.6 px, the dot fills with ink (12 → 14 px). Nothing else moves.
- **Nav link** — default muted; hover: ink underline draws left → right; current page: lemon dot under it.
- **Focus** — 2 px ink ring, 3 px offset, on every control. Never lemon (too faint on paper).
- **Buttons** — pill, mono label, then the **pen mark** (24 × 10 at the 14 px label): a stroke that leaves the
  label at the pen's weight (2.3 px), eases off to 0.7 px and ends at a lemon dot, the option lines' grammar in
  small. On ink the stroke is paper; on outline it is ink and the dot gets an ink ring (like the option dots); on
  the lemon menu button stroke and dot are ink (never a lemon dot on lemon). Download and external links keep
  drawn chevrons (↓, ↗): a line and dot can't say "download" or "opens elsewhere". Hover: up 1 px with a soft
  shadow, the mark slides 3 px; pressed: down 1 px, a shade darker (primary `#22343F`, secondary fills sand).
  Path: `tools/pen-mark.mjs` → `src/assets/icons/pen-mark.svg` (drawn by `src/components/Arrow.astro`).

`Menu — Mobile` (opened by the Menu pill): full screen on **ink**; wordmark and Close pill in paper; the
three options in Fraunces 46 (paper) with mono numbers, each on its own paper pen line from a lemon dot,
short description in `#9FB0BC` (≈ 4.6:1 on ink); GitHub · LinkedIn need 44 px tap areas in the build; **Let's talk** as a full-width lemon button (the one place
lemon is a fill, so the main action stands out); GitHub · LinkedIn links; italic sign-off.

## Inner pages — "The line carries on" (concept, Dec 2026)

**Decision:** Projects, Experience and Contact are **three real pages** (`/projects`, `/experience`,
`/contact`), joined to the home by **one view transition** (Astro View Transitions), not panels or
overlays on the home.

Why real pages: each gets its own URL to share (a CV link for recruiters, a projects link), the back
button works, each is indexed, and the hero stays one clean screen. The transition keeps the
"one drawing" feeling, so it doesn't read as a plain page change.

The transition (≈900 ms, once per click; reduced motion = instant swap):
1. Click: the other options and the statement fade out (150 ms); the clicked dot fills.
2. The portrait slides right, off screen; only the clicked stroke stays, pinned at its dot.
3. That stroke keeps drawing into the new page.
4. Back (wordmark or browser back): the line pulls back and the face redraws right → left.

What the line becomes on each page:

| Page | Line | Layout |
|---|---|---|
| Projects (2 screens) | enters top-left, underlines the heading, runs down the grid gutter with a lemon dot per row | 2 × 2 project cards (UI mock on sand/sage/lemon-soft, title, one line, mono tags) |
| Experience (2 screens) | turns into the vertical **timeline**; each role is a lemon dot | year · role (Fraunces) · company · one line; right column: View the CV (PDF), tools, languages, based in |
| Contact (1 screen) | becomes the **underline of the email address**, ending in a lemon dot + "Copy address" | big email, then GitHub · LinkedIn · 2017 site |

**Project dialog** (boards `Projects — <name> dialog` for all four cards; previews
`concepts/project-dialog-*.png`):
clicking a project card opens a dialog over the dimmed grid; it has its own URL (`/projects/kintrae`)
so it can be shared, and Esc, the × button and browser back all close it.
- Left: a 32 px mark tile beside the meta line (project number, type, year), the name below it
  (Fraunces 44, wraps inside the left column, so long names take two lines), then a one-line lead, a UI
  picture in the project's own colours, **Visit the website ↗** as the main action (Kintrae:
  kintrae.org) and **See the code ↗** as the secondary one (João: website first).
- Right, "How it's built": the pen line runs down the stack with a lemon dot per tool; each tool gets
  its **category** (mono label), its name (Fraunces) and **one short, general line** on its job, then
  an "Also:" mono line for the smaller tools. In the build, each tool gets its real icon.
- One layout for every project, tested at its edges: 3 to 5 tools (the stack line ends at the last
  dot, the "Also" line moves up), one or two buttons (no code → website button only), one- or
  two-line names (the lead and picture flow down; the picture shrinks to stay above the buttons).
- The Cobalt, JiTT.travel and Provérbios boards in Penpot keep their stand-in content; the build uses
  the real projects instead (see "Projects page (built)").
- Kintrae: Framework — React Router 7 · Database, auth, storage — Supabase · Testing — Playwright ·
  Monitoring — Sentry · Hosting, deploys — Vercel. Also: TypeScript, vanilla-extract, MapLibre,
  i18next, Storybook.

Each page ends on its line's last dot with **Next → (the following page)**. Shared header: wordmark,
nav with a lemon dot under the active item, Let's talk.

Penpot review (Dec 12): Staro Webkit removed (João doesn't use it; Kintrae took its card), the
GitHub line names no specific project, "Based in" removed from Contact.

**Copy tone (João, Dec 12):** keep things abstract with a few examples; don't detail everything.
So: no guessed figures, no bracketed placeholders; timeline labels are phases (Now, Before, Earlier,
Since 2005, Studies) instead of exact years; tool lines are one short sentence.

Content still to confirm: handles (`github.com/joaosaro`, `linkedin.com/in/joaosaro`), the email and the drafted
project copy in `src/data/projects.ts`.

Rejected: **in-page panels/overlays** on the home (no URLs to share, back button breaks, the CV
can't be linked); **all on one long scroll** (the hero is built as one complete screen; a scroll
would make the lines point at nothing).

## Design-taste review (Dec 12) — what changed

1. **Muted text `#6B7C88` → `#5E6E7A`** (4.1:1 → 5.0:1 on paper) in every board, the Penpot library
   colour "muted" and `tokens.css`.
2. **Hero fact line** (removed Dec 22, decision 29) under the statement on desktop, iPad and phone: "I help product teams build
   things people like to use." (Dec 13, João; was "I build interfaces and design systems for product
   teams.", which narrowed him to front-end. "…, from Portugal" was dropped the same day.) Copy rule for
   the whole site: never name a role or narrow João to one (software engineer, strongest in front-end,
   open from product to back-end), and keep it team-oriented, never a one-man show ("end to end",
   "I do everything").
3. **Real-icon slots** beside every tool in the dialogs and the phone sheet (28 px, letter stand-in);
   the build fills them with each tool's real full-colour icon.
4. **Experience (desktop)**: roles 180 px apart (was 220), page 1640 tall; in the build the right
   column (CV, works with, speaks, based in) is **sticky** so it doesn't leave the lower half empty.
5. **Projects (desktop)**: grid moved down 40 px so the first screen ends on whole pictures (fold at
   900, pictures end at 892).
6. **Projects (phone)**: cards on both 24 px gutters, the pen line in the margin at x 12.
7. **"Code on GitHub" → "See the code ↗"** (buttons are a verb and an object).

Still open: real screenshots for every project picture (the mocks are stand-ins); a dealt moment per
page (picked with the skill's `moments.mjs` at build); the email as a `.example` stand-in until the
real address is known; automated checks and the gate run on the Astro build.

## Decision log (why it looks like this)

Rejected variants were deleted from this folder. Their boards are **kept on purpose** in Penpot
("Sketch concept" page) as a record of the exploration (João, Dec 12) — don't clean them up.

1. **v1 (Penpot page "Page 1")**: lemon identity refreshed — big Fraunces tagline, project
   grid, "Beyond code", dark contact footer. Liked the style, but wanted João's own sketch.
2. **Sketch concepts A–C**: centered callouts, side index, threads to cards. Direction picked: lines from the face to the content.
3. **D / E — face fades and unravels into lines**: rejected — "not a fade".
4. **D2 — lines from the options draw the face**: closer, but read as "revealed", not drawn.
5. **D3 — unfinished pen portrait** ✅: right side complete, strokes stop on the left, unfinished
   strokes lead to the options. Iterations: more undrawn → dry-pen ends instead of sharp cuts →
   smooth lines (sketchy multi-pass lines rejected) → lines start from stroke tips, not mid-cuts →
   simple left eye with iris → left moustache cut but lip whole → more top-left hair.
6. **Tagline**: replaced "Front-end developer, a touch of analytics…" with a career story in
   strikethroughs ending in "Just a maker with a twist of lemon." (João's wording).
7. **Strikethrough typography**: the font's built-in strike looked mechanical next to the hand
   drawing and the same serif blurred past vs now → old titles as **mono labels** with
   **hand-drawn pen strikes**; the statement stays big serif.
8. **design-taste pass**: hero fits one 1440 × 900 screen, equal left/right edges, h1 is the
   largest text, one main action (Email me), statement moved to bottom-left for balance.
9. **No "since 2015"**: João had projects before (Luso Ténis 2005). Only use a date if he confirms.
10. **New logo (Dec 2026)**: the 2017 lemon slice is a solid filled glyph and felt dated next to
    the one-pen-line hero. Sketched six directions (A pen slice, B lemon period, C unfinished lemon,
    D signature line, E lemon-dot "j", F lemon seal). Chose **B + E/F**: quietest next to a busy
    hand-drawn hero, and the lemon dot is the same dot as the option lines. Dropped A (too close to
    the old slice, thin at small sizes), C (strong story but unreadable small, broken end looks like
    an error), D (too wide, needs a second mark anyway). Sketch files deleted.
11. **Typography pass (Dec 2026)**: options were 44 px next to a 46 px h1, so the hero read as four
    headlines → options down to 34 (h1 can't grow without hitting the beard). DM Sans only set three
    descriptions and a button → dropped; two families with fixed jobs. Label to sentence case,
    strikes thinner and through mid-x-height, header wordmark tracking −2.5% → −1% (tight tracking
    is for 40 px+), button arrow drawn as a pen line (the mono glyph was too small).
12. **Two families everywhere (Dec 12)**: the inner pages, the four dialogs, the phone sheet and menu,
    and the states board still used DM Sans for nav, descriptions and body → all moved to the hero's
    rule: **Fraunces for text, JetBrains Mono for labels, numbers and buttons**. Text inside the
    project mock-ups keeps DM Sans (it stands for each project's own UI, not this site's type).
    iPad-portrait h1 52 → **41 px** to follow the fluid scale (Utopia: 390 / 15 px / 1.25 → 1440 /
    15 px / 1.333). Small mono labels on every board moved from capitals to **sentence case** (tracking
    1.2 → 0.2 px, since wide tracking is for capitals), matching the hero.
13. **Component workbench (Dec 12): a hidden `/lab` page, not Storybook.** About 12–15 components;
    Storybook's support for `.astro` components is limited and would push them into React plus a
    second build. Instead: `src/styles/tokens.css` + the Utopia scale as the system, plain Astro components,
    and `/lab` (noindex, not linked) rendering every component and edge case (dialog with 3–5 tools,
    1–2 buttons, 1–2 line names; the pen line per page). Playwright screenshots it for visual checks.
    Later it can become a public design-system page.
14. **Foundations in code (Dec 13)**: measured every board in Penpot before writing tokens. The type
    used across all pages (13, 16, 18, 22–24, 26–30, 32–34, 40, 44–56) fits **steps of 1.2 from 16 px**
    far better than the 1.333 / 15 px scale in decision 12, which left the inner-page sizes between steps
    and pushed labels under 13 px. New scale: **390 / 16 px / 1.17 → 1440 / 16 px / 1.2**; space 16 → 20 px
    base. Roles: one **h1 for every page** (35 → 48; hero 46 and inner pages 52–56 converge on 48, iPad
    portrait ≈ 40, so the 41 px set in decision 12 still holds), h2 30 → 33, option 26 → 33, h3 26 → 28,
    h4 22 → 23, body 16, labels 13 (12 px tags move up to the 13 px floor), display 34 → 96 (contact email).
    Gutter 24 → 120. Penpot boards keep their exact numbers; the code follows the scale.
15. **Button pen mark (Dec 13)**: review question "is the CTA aligned with the identity?" Colour and type were;
    the form wasn't: the geometric chevron (even 1.8 px stroke) was the only mark on the page not drawn by the
    pen. Replaced it with the pen mark (tapered stroke → lemon dot). **Pill kept**: round like the dot and
    unmistakably a button. **Phone Email me stays solid ink**: the outline variant means *secondary*, and the
    lighter mark already takes weight off the bar. Not pursued: a hand-drawn button border (charming → gimmicky
    fast, and the SVG has to stretch per width) and a text link with a pen underline (too weak for the one main
    action).
16. **Lint and SVG files (Dec 13)**: Prettier has no custom rules and never adds blank lines, so ESLint
    (`eslint.config.mjs`) adds them around types, functions, `if`/loops, multi-line statements and after
    groups of `const`, plus strict type-checked rules and the strict accessibility set. ESLint stays on
    v9 because `eslint-plugin-jsx-a11y` doesn't support v10 yet. Fixed SVGs live in `src/assets/icons/` and
    are imported as components, so a component's code isn't buried under paths. SVGs stay inline when
    their paths come from code or data (the struck-out pens, option lines and hero strokes in
    `index.astro`) or when CSS styles each shape (the pen lines in `lab.astro`): scoped styles can't reach
    inside an imported SVG without `:global()`. Exception (Dec 13, PR review): the page-wide pen line on
    /projects and /experience is `src/assets/icons/pen-path.svg` (an empty path and end dot; each page's
    script sets the viewBox, the path and the dot), styled from the page with `:global(.pen-path …)`.
17. **Project dialog as static pages (Dec 13; three got pages of their own on Dec 15, decision 27)**: each `/projects/<slug>` is built as the projects page
    with its dialog open, and a small script turns card clicks into a modal plus `pushState`. Shareable, indexed,
    back works, and nothing breaks without JavaScript. Not chosen: separate detail pages (drops the
    overlay design) and a client-side router (weight for four dialogs). Project data lives in a typed
    module, not a content collection: it imports pictures and icon objects, which a TS file does directly.
18. **Experience review before the build (Dec 13)**: design-taste check of `Experience — Desktop` and
    `— Mobile`. The structure stays (timeline from the pen line, phases, CV column). Changed in Penpot:
    (a) the copy named roles (h1 "…to front-end…", titles "Product engineer", "Front-end engineer",
    "Front-end developer"), which breaks the no-role-label rule, so each title now says **what the work was**
    (João's pick over company-as-title or keeping job titles) and the h1 says "software", like the home option;
    (b) phone: the timeline ran out after the last role and "Next" had its own stub, so it is now **one line**
    in the margin down to the Next dot, with the side info (CV, works with, speaks, based in) indented to
    the role column so the line passes it; Next lined up on that column too. Left for the build: the
    desktop right column goes **sticky** (it ends at y≈920 on a 1640 page), and roles are spaced by
    content (a fixed gap), not every 180 px, so a one-line entry doesn't leave a bigger hole. The old
    previews were stale (sans body, uppercase labels) and were re-exported.
    **Years added (Dec 13, João):** each step's phase stays as the punchline and its years go under
    it, level with the place (phone: on the phase's line, "Now  2021 – now"). Years only; the CV has
    the months. This replaces the Dec 12 "phases instead of exact years" rule for this page.
    **Pipedrive sub-sections (Dec 13, João):** Pipedrive gets four sub-sections (Nova and the desktop app,
    front-end guidelines, leading projects, core CRM features). Chosen: a **branch off the line**: the
    script draws a short branch from the rail down their left edge, a small ink dot at each name (Penpot
    board "Experience — Pipedrive sub-sections (branch off the line)"). It keeps "everything drawn is one
    pen" and reads as part of the timeline. Rejected: a grey bar down the left (a generic blockquote), a
    short pen stroke with a lemon dot over each (too many lemon dots competing with the timeline's), a
    sand panel 2 × 2 (a box inside the step), ruled rows, a plain list and a numbered 2 × 2 grid.
19. **Contact: a short step form beside the email (Dec 14, João)**: João asked for a simple but dynamic
    form next to the contacts, inspired by Typeform's one question at a time but not its look.
    - **Beside the email** (João's pick): wide screens split, the address and links left, the form in a white
      card right, as tall as the left column, so the page stays one screen at 1440 × 900. The address drops
      from 96 to 60 px (sized to its column: `100cqi / (characters × 0.5)`), Copy address moves under the
      line's dot, and GitHub · LinkedIn · 2017 site become rows split by rules. Narrow: address, form, links.
      Not chosen: a second screen under the email, and a form that unfolds from a button (hidden by default).
    - **Three steps**: what it's about (three pill choices; a pick moves on), a message (its prompt follows
      the choice), then name and email. Progress is a short pen line with a dot per step (done = lemon,
      current = ink ring, done dots go back); earlier answers show as chips that also go back. Enter = next,
      Shift + Enter = new line, Esc = back. Steps slide 12 px and fade (200 ms; none with reduced motion).
      Errors sit under their field (rose ground, ink outline: the palette has no red). Sent: "Thanks, Ana."
      and the reply address, ending in the line's lemon dot. Without JavaScript (until decision 26) it was one plain form that
      posts and lands on `/contact#sent`, `#not-valid` (wrong input) or `#not-sent` (shown with `:target`); the
      email input's `pattern` is the same rule the Worker uses, so the browser catches `me@gmail` first.
    - **Card in white, not sand**: muted text is only 4.35:1 on sand.
    - **Sending through Resend** (João's pick) from a small Worker on the existing Cloudflare deploy:
      `wrangler.jsonc` runs the Worker for `/api/*` only (`run_worker_first`), everything else stays static.
      The Worker re-checks the form with the page's own rules, drops honeypot hits and cross-origin posts,
      allows 5 sends a minute per visitor (rate-limit binding), refuses bodies over 20 KB, gives Resend 10 s, and
      sets the visitor as reply-to. Subject: `[joaosaro.com] {topic} — {name}`, for inbox filters. Not chosen:
      Cloudflare's own email sending (João already uses Resend) and a mailto-only form (breaks without a mail app).
    - **Heading**: the board's "Need a front-end for your product?" named a role (no-role-label rule), so it is
      now "Building something? Let's talk." The 2017-site and GitHub labels above each link were dropped on
      desktop: the link text already says where it goes.
20. **Email me → "Let's talk", leading to /contact (Dec 14, João)**: the header, home (phone) and Projects buttons no longer
    open a `mailto:`; they go to `/contact`, which owns every way to write (address, Copy address, form,
    links), so a visitor without a mail app isn't stranded. The header leaves the button out on `/contact`
    itself. The `mailto:` stays only on the contact page's address. Renamed "Let's talk": "Email me" promised a mail app, and sat beside
    the nav's Contact link under another name. It now carries on into the contact page's heading. The
    Penpot boards still say "Email me →".
21. **Performance pass (Dec 14)**: Lighthouse (mobile) already scored 99–100 on every page; this removed what
    was left.
    - **No trailing-slash redirect**: every link (`/projects`) was answered with a 307 to `/projects/`, about
      800 ms a page view on a phone. `wrangler.jsonc` now has `html_handling: drop-trailing-slash` and Astro
      `trailingSlash: 'never'`, matching the canonical URLs; `/projects/` redirects to `/projects`.
    - **`public/_headers`**: `/_astro/*` (hashed names) is cached for a year, `immutable`. Pages stay revalidated.
    - **Fraunces Latin preloaded** (`Base.astro`): found with the HTML, not after the CSS. Measured on a local
      Worker, LCP on /contact went from 1.8 to 0.9 s and on /projects from 2.4 to 0.9 s (two of three runs).
    - **Contact steps from the first paint**: `html.js`, set in `<head>`, hides steps 2–3 before layout (CLS
      0.024 → 0).
    - **Projects screenshots**: all lazy (they start below the first screen), and `sizes` measured: upright
      the picture covers about one screen height on a phone, 1.3 on a tablet.
    - Not chosen: Fraunces italic `wght` only (46 KB, not 82 KB) for "lemon.": without the opsz axis it is set
      wider and flatter than the heading around it. `fetchpriority="high"` on the home portrait: no change in
      LCP. Inlining the CSS: a little faster on the first visit, but loses the year-long cache.
22. **Accessibility pass (Dec 14)**: axe (WCAG 2.2 AA) found nothing on any page at 1440 and 390; by hand,
    three fixes.
    - **Text fields get their own outline, `--color-line-field` #898475** (3.7:1 on white, 3.3:1 on rose). They
      are white on the white card, so the outline is all that shows where they are; `--color-line-strong` was
      1.48:1 (WCAG 1.4.11 asks 3:1). Warm grey, from the sand family. Not chosen: the cool grey #7D8A94 (3.5:1),
      closer to the ink but colder than the card. The topic pills keep the light outline: their ink dot already
      marks them. Penpot: "Input / name" on `Contact — form states` takes it, and the library has `lineField`.
    - **`<main tabindex="-1">`**: Skip to content now moves focus into the page, not only the reading point.
    - **A dialog opened with the page** (`/projects/kintrae`) hands focus to its link in the index when it closes,
      not to the top of the page.
    - **Checked in WebKit (desktop, iPhone) and Firefox too.** Three fixes: the dialog's focus hand-back also
      counts focus left inside the closed dialog as lost (WebKit and Firefox drop it to `<body>` only after the
      close); the contact steps' legend no longer floats (WebKit never floats a legend, so the hint overlapped
      it by 10 px), and the hint sets its own space; the dialog title takes focus without a ring (WebKit drew
      one after a tap).
23. **Security, sharing and the 404 page (Dec 14)**: from the security, SEO, link and privacy audits.
    - **Security headers** in `public/_headers` for every path: HSTS (a year; no `includeSubDomains` or preload,
      which would bind every subdomain), `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a
      `Permissions-Policy` that turns off camera, microphone, location, payment and USB, and a CSP with only
      the rules that can't break a page: `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`,
      `form-action 'self'`. Not chosen (yet): a `script-src` CSP; the pages carry small inline scripts, so it
      needs Astro's hashed CSP and a check of every page.
    - **The Worker**: the body limit holds while reading (a chunked post without `Content-Length` used to skip
      it), and the email rule refuses `, ; : < > ( ) [ ] " \` and spaces, which can turn one reply-to field into a
      list or a display name. An apostrophe stays allowed: it is legal (`o'brien@…`) and can do neither (the PR #9
      review caught a first version that refused it). Each mistake gets its own message: a character an address
      can't hold, two @, nothing before the @, too long, or unfinished after the @. The rule is still the input's
      `pattern`, valid in the `v` regex mode browsers use. `npm run smoke:contact` checks the Worker on
      `wrangler dev` (each encoding, bodies that don't parse, both 413 paths, honeypot, both origins, GET) and never
      sends mail: every body fails on two fields that don't depend on the limits, and `validateContact` must refuse
      each one before anything is posted.
    - **Share image `public/share.jpg`**: the home at 1200 × 630, which is the hero's short-landscape layout
      (two-line headline, the portrait with its three options): a still of the real page, as the design-taste
      kit asks. `og:image` (with size and alt), `og:site_name`, `twitter:card summary_large_image` on every
      page. Not chosen: the 1440 hero scaled down (its small text goes soft) and a separate composed card.
      Penpot: `Share image — 1200×630` holds it. Remake it after a hero change: screenshot `/` at 1200 × 630
      with reduced motion, save as JPEG (quality 88).
    - **404 page** (`src/pages/404.astro`, Penpot `404 — Desktop` / `404 — Mobile`): "Nothing at this
      address.", a line on why, the three sections as the Contact page's rows (with the pen mark), Back to the
      home page, and "404" set large in the line colour beside it from 1200 px (decoration, drawn by CSS, not
      read). `wrangler.jsonc` `not_found_handling: "404-page"` serves it with a 404 status. The header gains
      `nav` (the nav with no section current); the section lines moved to `src/data/site.ts` (home and 404
      share them). A noindex page (404, /lab) now names no canonical URL.
    - **SEO**: `@astrojs/sitemap` (`/sitemap-index.xml`, /lab left out), `public/robots.txt` names it
      (Cloudflare prepends its managed content signals), and a schema.org `Person` on the home (name, site,
      portrait, GitHub and LinkedIn; a job title since decision 27).
    - **Audited, nothing to change**: all 52 links land; the copy names no role (the struck titles are the
      point); no third-party requests, cookies or analytics. `npm audit`'s four moderate notes are `svgo`, run
      at build on our own SVGs; its "fix" is a downgrade to Astro 5.
    - **Open, João's call**: the public CV PDF holds his mobile number. Removing it needs the CV's source
      document, re-exported.
24. **The project index reads as links (Dec 14)**: review question "is the project list obviously
    clickable?" No: at rest nothing marked a row as a link, and the rail and dots read as a timeline; the
    only signals (name underline, mark lift) were hover-only, so touch got none; the hint "The list at the
    top opens each one's stack" sat in the next section, below the list. Now each name carries the pen-mark
    arrow (always shown: the touch signal; nudges on hover like Next → Experience), the whole row tints to
    paper on hover and focus, and the hint is the panel's own label ("Open one to see its stack"). Not
    chosen: rows as paper tiles (heavier, crowds the rail) and the label alone (too weak). A first build put
    the arrow in its own column at the row's end; at 1024 that wrapped the summaries to four lines and pushed
    the opening screen past the fold, so the arrow sits after the name.
25. **The dialog shows the project's screenshot again (Dec 14, João)**: each dialog has the site's screenshot
    between the lead and the buttons, as the original dialog boards drew it (left column on desktop, full
    width on the sheet). It is the same file as the project's chapter, so a screenshot now shows twice; the
    dialog is modal, so never side by side. 16:10 frame held from the top, the chapters' hairline edge, no
    caption; lazy, so a closed dialog loads nothing. The body grid's first column is `minmax(0, 1fr)` so the
    picture can't widen the sheet.
26. **Contact form: Turnstile, and pitches marked (Dec 15, João)**: SEO spam was getting past the honeypot and
    the rate limit.
    - **Turnstile for bots**: unseen unless it needs a click, then its box sits above Send (step 3). The Worker
      checks each token and sends nothing without a good one. Its script, the site's only third-party request,
      loads once someone uses the form, not with the page.
    - **While it sends**: name and email are read-only, and going back calls the send off. It waits 20 s for the
      check, 2 min once there is a box to click (a line above the box says so), then offers the email address.
    - **Pitches from people are marked, not blocked**: `worker/spam.ts` scores phrases and links (what is offered,
      not the topic: a client may ask about SEO too), and the email's
      subject starts with `[Possible spam]`, so a real message with an unlucky word still arrives.
    - **The form now needs JavaScript**: without it, or if its script fails to load, a line with the email address
      stands in its place.
    - Not chosen: an AI filter (another service reading visitors' messages; worth trying if pitches get
      past the phrases) and puzzle CAPTCHAs (they annoy real visitors).
27. **Project pages and structured data (Dec 15, João, for search)**: Kintrae, AtlasGuess and A Bunch of Dados
    each have a page at `/projects/<slug>`, the URL their dialog already had.
    - **The dialog stays** (João's pick over dropping it): a click on `/projects` still opens it, now with "More
      about <name>" under its buttons; the URL opened directly or reloaded is the page. The two can share a
      history entry, so the page reloads when Back changes its URL (`ProjectPage.astro`). Forward after that can
      open the dialog, not the page: accepted, the link to the page is in it.
    - **The stack comes last**, after the copy: on desktop it sits beside it.
    - **Copy in `src/content/projects/<slug>.md`**, a content collection: long text reads better in Markdown. The
      rest stays in `src/data/projects.ts` (decision 17). A project gets a page by getting a file there;
      the build stops while a file has a TODO or no project of its name.
    - **The home named the three** in a small line under the lead: removed Dec 22 (decision 29). The three options' titles are now h2s, looking the same.
    - **schema.org** (`src/data/schema.ts`): the `Person` gains the job title "Software Engineer", in the data
      only (the visible copy still names no role); each project page has its own entry, by that Person.
28. **How the agents work, on A Bunch of Dados (Dec 15, João)**: the project's editorial workflow (its repo's
    `docs/editorial/article-workflow.md`, version 5.0) is shown in both places.
    - **Dialog and page**: one stack entry, "AI orchestration: Claude Code".
    - **Page only**: a section with the five stages on a pen line (`ProjectWorkflow.astro`). Ink dots are
      the agents' stages, lemon dots the three points where João decides. From 900 px the line runs across the
      page, decisions above it; narrower, it runs down the page, before the stack (which stays last).
    - **Content** in the `workflow` field of the project's Markdown file; any project page can have one.
    - **Words**: agentic workflow, orchestrator, skills, subagents, reviewer agent, in the loop. Not "agent
      team" or "swarm" (the agents don't talk to each other), nor "autonomous" (João decides).
    - Not chosen: text only (the flow is described, not seen). No Penpot board: designed in the browser.
29. **The hero ends on the punchline (Dec 22, João)**: the fact line ("I help product teams build things people
    like to use.") and the line naming the three projects are gone; the h1 is the last thing in the statement.
    - **Why**: introduction, struck titles and "Just a maker…" already are the introduction. The fact line
      explained the joke after it landed, and anyone could have written it. The struck titles still say the
      field, and the Projects option leads to the proof.
    - **The project pages** stay linked from `/projects` and the sitemap, one step further from the home.
    - **The meta description keeps the sentence**: a search result has no struck titles or portrait to lean on.
    - **Desktop**: the statement is ≈ 37 px shorter, so on short laptops the art grows into that room.
      Just above 1024 px the h1 follows the width (3.7vw), so "lemon." clears the beard.
    - `public/share.jpg` and the GitHub banner were remade. The Penpot boards and `concepts/home-*.png` still
      show the fact line.
30. **Back to the 2017 colours (Dec 22, João)**: the cream ground (`#FBFAF5`) with a soft serif and one warm accent
    read as AI-made. New scheme: white ground, the same ink, lemon `#FFDF54`, cool ink-tinted rules, no beige, sage or
    rose panels. **Yellow is used large once per page**: the underline under the h1 on Home and Experience, the
    project list on Projects, the form card on Contact, the big "404" (on a phone, the h1 underline); the dots stay lemon. On a lemon ground, dots and small text
    are ink (ink 7.95:1, muted only 4:1). Fraunces and the logo stay. The lemon form was checked on the
    phone board (460 of 844 px) and stays.
    - **Review the same day**: the lemon underlines are drawn pen strokes, not straight bars, and Experience underlines
      only "one product at a time."; the numbered labels above the inner pages' h1 ("01 — Projects") go, since the nav
      shows where you are (01–03 stay on Home, from the 2017 site; "404 — Not found" stays on the phone, which has no
      big 404); on the lemon list this site's mark is an ink disc with a lemon "j"; the Contact email is clearly
      smaller than the h1 (36 against 52, phone 24 against 34); the Kintrae stage holds the real screenshot.
    - Not chosen: A "Clear" (hairlines only, too close to the old Home) and the full 2017 layout (loses the portrait).
    - **Built (Dec 22)**: tokens in `tokens.css` (sand, sage, rose, surface and the two extra line colours are gone; one
      `--color-tint` is left for pressed and hovered controls). The stroke is `.pen-under` in `global.css`
      (`src/assets/pen-underline.svg`, one stroke per line of text). The form's error state is a heavier ink outline
      (it was the rose ground). The tools are rows split by rules. `/projects/<slug>` keeps "01 — Projects": it is the
      link back. The seal, favicon, share image, site screenshot and GitHub banner take the new colours.
31. **Room between the hair and Let's talk (Dec 22, João)**: on the desktop hero they touched from 1024 to 1100 px wide
    and were 10 px apart at 1280 × 800. The art now starts at `--art-room` (`index.astro`): 48 px down at full width (was
    24), more on a narrower page, where the art shrinks but the button doesn't. Gap: 41 px at least, 47 at 1440 × 900.
    On screens under about 770 px tall the h1 also follows the height (6.2svh), so "lemon." clears the beard.
    `Home — Desktop` in Penpot has it at y 48 too.
32. **The hero sits in the middle of tall screens (Dec 22, João)**: it stops growing at about 924 px tall (1200 px of
    content), and the spare height used to stay under it. Now it is split above and below (`--spare`), and the face,
    the options and the lead move as one group; the header stays at the top. Up to 1440 × 900 nothing changes.
33. **The seal gets two drawings (Dec 22, João)**: at 16 px the favicon's stroke was 1.45 px and the gap under the dot
    0.4 px, so the "j" blurred; larger, its even line looked like any "j" in a circle. Now a small drawing on the pixel
    grid, and a pen drawing whose stroke tapers like the option lines. Dropped: a gentler taper (the pen barely showed)
    and an ink disc with a lemon dot (it would fade into dark tabs and lose the lemon). Added the Apple touch icon and
    the web manifest. The Penpot board `Logo — final` still shows the old seal.

## Copy (current)

- Options (Dec 13, under the no-role-label rule in decision 2 of the design-taste review): Projects —
  "Products I've helped build, and side projects" · Experience — "From business school to software ·
  full CV" · Contact — "Email, GitHub, LinkedIn".
- Meta description: "João Saro helps product teams build things people like to use. Projects,
  experience and contact."
- Projects page: heading "Side projects I've been building lately."; the fact line, index lines, leads and
  tool lines are in `src/data/projects.ts` (drafted, to be edited by João).
- Experience page (Dec 13): h1 "From business school to software, one product at a time." The steps, the
  facts and the CV link live in `src/data/experience.ts`, written from João's CV (on Google Drive;
  `public/_redirects` sends the old `/joao-saro-cv.pdf` there) and João's review: Now — a sales CRM at Pipedrive, with four
  sub-sections (Nova and the desktop app, front-end guidelines, leading projects, core CRM features) ·
  Before — Cobalt at Talkdesk · Earlier — UI on the OutSystems platform (Hi Interactive) · The switch — iClio /
  JiTT.travel · Before tech — freelance, a family company, then F3M in Maputo · Studies — management at
  the University of Coimbra. Six steps, so the page now runs one step past the Penpot
  boards (five), which still show the earlier draft.
- Contact page (Dec 14): h1 "Building something? Let's talk."; form copy (questions, prompts, errors) in
  `src/data/contact.ts`.
- Email (Dec 14, João): `joaovlsaro@gmail.com`, in `src/data/site.ts`, shown only on the contact page
  (decision 20). It replaced the
  invented `hello@joaosaro.com`; the Penpot boards still show the old one.

## Visual system

- **Color**: ink `#2C4251`, paper `#FFFFFF`, lemon `#FFDF54` (only accent: large once per page, else dots, arrows and the
  logo's lemon dot; decision 30). See `src/styles/tokens.css`.
- **Type**: two families. **Fraunces** speaks (wordmark, h1, options, descriptions, body); **JetBrains Mono**
  remembers (labels, numbers, struck titles, buttons). On the site: variable Fraunces with `opsz` auto, self-hosted
  (`@fontsource-variable`, opsz + weight file); no `SOFT`/`WONK` (the designs were judged without them, and
  the full-axis file is twice the weight). Scale: steps of 1.2; headings used together skip a step (h1 48 vs h2 33).
- **Line**: everything drawn is the same pen — portrait, option lines, strikes.

## Motion plan (for the build)

- **Built (Dec 13):** on load, once, the art fades and rises 8 px, then the options fade in (150 ms
  later), then the statement (300 ms). Only with `prefers-reduced-motion: no-preference`; with reduced
  motion everything is there at once. Hover an option: its line thickens, its dot fills with ink (focus
  always; hover only on devices that hover, so a tap doesn't leave it on). Buttons step on hover and
  press on click.
- **Deferred:** the face drawing itself right → left, the lines running out to their dots and the
  strikes drawn one by one. Chosen for the first build because the portrait is filled ink shapes (no
  single stroke to animate along), so drawing it needs a mask animation per stroke; it is also the
  candidate for the page's dealt moment in the design-taste gate, which is still open.
- No scroll-triggered fades.

## How to work on it

- Use the **`design-taste-frontend`** skill for every design step (new sections, reviews,
  the Astro build). The hero was refined with it: one screen, equal edges, h1 leads, one
  main action. Its gate runs on landing-style pages only (the home); see `AGENTS.md`.
- Design in Penpot (Penpot MCP), then export a preview into `concepts/` and update this file.
- Code style: `npm run format` (Stylelint fix, ESLint fix, then Prettier) and `npm run lint` (Prettier,
  Stylelint, ESLint and `astro check`, check only). A pre-commit hook (simple-git-hooks + lint-staged) fixes
  staged files; `npm install` sets it up. CSS rules: one property per line, a blank line between rules,
  kebab/BEM class names (`stylelint.config.mjs`). Code rules: `eslint.config.mjs`.
- Fixed SVGs (icons, marks) go in `src/assets/icons/` and are imported as components; see decision 16.

## Next steps

1. Review the inner-pages concept; fill in real roles, years, handles and email. Edit the drafted
   project copy in `src/data/projects.ts`.
2. Decide what to do with the open design-taste gate findings on `/projects` (see "Projects page (built)").
3. Draw the iPad-portrait inner pages if the rules above need checking.
4. Build in Astro (this repo). **Done:** foundations (decision 14: tokens, base styles, layout, Wordmark,
   Button, Arrow, Dot, `/lab`) and the homepage hero. **Done:** `/projects` and the project dialog. **Done:** `/experience`
   (content from the CV, now on Google Drive). **Done:** `/contact` and its form. Next: the phone Menu and
   the home → page view transition; then run the design-taste gate on the home.
5. The hero's open item: the drawn-on-load motion (above).
6. Contact form go-live: verify `joaosaro.com` in Resend (or change
   `CONTACT_FROM` in `wrangler.jsonc` to a verified domain); then `npx wrangler secret put RESEND_API_KEY` and
   `npx wrangler secret put CONTACT_TO` (the inbox). Confirm the GitHub and LinkedIn handles in `src/data/contact.ts`.
7. Turnstile go-live (decision 26): create the widget, set `turnstileSiteKey` and the `TURNSTILE_SECRET` secret
   (steps in `DEVELOPMENT.md`). The build stops until the site key is in.
8. Write the project pages' copy: the build stops until the TODOs in `src/content/projects/*.md` are gone.

## Penpot map (file "New File 3")

Link: https://design.penpot.app/?screen=workspace&team-id=2f1be954-9d1b-812a-8008-e679dcc4d95d&file-id=683138aa-fa3f-805e-8009-1632e1b4e591

- **Site 2017 colours — Desktop** and **Site 2017 colours — Mobile** (Dec 22) → **the current design** (decision 30):
  Home, Projects, Experience, Contact and 404 at both sizes, plus `Menu — Mobile`. Their content was matched to the live
  code on Dec 22 (years and all six steps on Experience, project lines, marks and tool icons, the phone header with
  its nav row, arrows as pen marks). `Menu — Mobile` is a plan: the site has no full-screen menu yet. Not redrawn yet: the project dialogs and sheet,
  the form states, `States — interactions`, the share image, iPad portrait and phone landscape.
- The old pages were renamed, nothing deleted: **Home** is now `Home dez26 - archive` and **Delivery** is
  `Delivery dez26 - archive`. "Home" and "Delivery" below mean those archived pages (cream scheme).
- **Home** (rows: desktop pages · project dialogs · phone and iPad · states and menu) → `Home — Desktop` (final hero); `Home — Mobile`, `Home — iPad portrait` (hero at other sizes); `Projects — Mobile`, `Experience — Mobile`,
  `Contact — Mobile`, `Projects — Kintrae sheet (mobile)`; `States — interactions`, `Menu — Mobile`; `Projects — Desktop`, `Experience — Desktop`,
  `Contact — Desktop` (inner pages concept; Contact reworked Dec 14 with the form, decision 19), `Contact — form states`
  (under it: step 2, step 3 with an error, sent); `Projects — <name> dialog` ×4; `Note — click transition`.
- **Delivery** (Dec 13) → the finished, approved boards only, as detached copies: `Home — Desktop`,
  `Projects — Desktop` and `Projects — Mobile` (the v2: chapters + the line), `Home — iPad portrait`, `Home — Mobile`,
  `Home — Phone landscape`, `Logo — final`. The working boards stay where they are; when one is
  approved, copy it here (clone → temporary component → instance on Delivery → detach → remove the component).
- **Home** also holds `Projects — Desktop v2 (chapters + the line)` (x 7700) and `Projects — Mobile v2` (x 9240; the line in the
  margin at x 12, into the index panel's rail and back, the Menu pill in the header): the reshaped Projects page with
  one pen line from the home's Projects option, through the index panel and down the chapters, to Next → Experience.
- **Home dez26 - archive** also keeps the Dec 22 colour trials at y 7000 (A) and y 10000 (B), see decision 30.
- **Logo** → `Logo — final`: wordmark (paper and ink), monogram, seal at 160/64/32/16.
- **Sketch concept** → drafts A, B, C, D, D2, D3, E and the source portrait — **kept on purpose**, don't
  delete (D3 is also a component "Hero D3", kept with them).
- **Page 1** → v1 home (lemon refresh) — reference only.
- Library colors under "Brand"; component "Lemon mark" (2017 logo, retired; still used by old drafts in Sketch concept).
- Penpot quirks learned: per-word text styling doesn't stick (use separate text layers);
  masks paint content with the mask's fill (use ink, remove its stroke); boards can't move
  across pages (copy via a component instance + detach).

## Files

| File | What |
|---|---|
| `sketch-minimal-line-fuller-beard.svg` | Original portrait sketch (black) |
| `brand/portrait-ink.svg` | Same sketch in ink `#2C4251`, simplified path (96 strokes) |
| `brand/portrait-unfinished.svg` | **Final hero art (D3)** |
| `brand/logo-monogram.svg` | Monogram: pen-drawn "j" with a lemon dot |
| `brand/logo-seal.svg` | Seal, pen drawing: tapered ink "j" on a lemon disc (avatar, social, 48 px and up). Made by `tools/seal.mjs` |
| `tools/seal.mjs` | Writes every file of the seal, in both drawings: `node design/tools/seal.mjs` → `brand/logo-seal.svg`, `../public/favicon.svg` / `.ico`, `apple-touch-icon.png`, `icons/` (for `site.webmanifest`) and this site's two project marks. Change the shape here, never in the files |
| `../src/styles/tokens.css` | **The one token source**: colour, fluid type and space, shape, pen, motion (moved from `design/`) |
| `../src/styles/global.css` | Reset, base elements, type role classes (`.t-h1`, `.t-label` …), `.wrap`, focus, reduced motion |
| `../src/layouts/Base.astro`, `../src/components/` | Base layout (fonts, head, skip link); Wordmark, Button, Arrow, Dot |
| `../src/pages/lab.astro` | `/lab` workbench (noindex): every foundation and component |
| `tools/profile-banner.py` | Writes `../.github/profile/banner.svg`, the GitHub profile banner: the hero (portrait drawn right to left, struck titles, line) with fonts embedded, played once (`python3 design/tools/profile-banner.py . .github/profile/banner.svg`, needs `pip install fonttools brotli`). Rerun when the hero copy or portrait changes |
| `tools/pen-mark.mjs` | Prints the button pen mark's path (`node design/tools/pen-mark.mjs`); paste it into `src/assets/icons/pen-mark.svg` |
| `tools/unfinished.py` | Regenerates the final art: `python3 tools/unfinished.py brand/portrait-ink.svg brand/portrait-unfinished.svg [penpot-dir]`. Edit `ALWAYS` / `FREE` / `NEVER` strokes, the `frontier` (where the pen stopped, dry-pen teeth), `LIP_BAND`, and `LINES` (stroke tip each option line grows from) |
| `concepts/home-desktop-hero.png` | Preview of the current hero |
| `concepts/home-mobile-hero.png`, `home-ipad-portrait-hero.png` | The hero on phone and iPad portrait |
| `concepts/home-phone-landscape-hero.png` | The hero on a phone on its side (two columns) |
| `../public/portrait.svg` | The portrait the site shows (all layouts): the drawing masked by where the pen reached, plus the whole strokes. Made by `tools/hero-art.py` |
| `../src/assets/option-strokes.json` | The three desktop option lines (ink shapes in the art box). Made by `tools/hero-art.py` |
| `tools/hero-art.py` | Writes the two files above from a Penpot SVG export of "Hero art (portrait + lines)" on `Home — Desktop`: `python3 design/tools/hero-art.py <export.svg>`. Prints the numbers `index.astro` hard-codes (dot heights, stroke tips, outline anchors) so you can check them after the art changes |
| `tools/project-shots.mjs` | Shoots the live project sites into `../src/assets/projects/<slug>.png` (headless Chrome over the DevTools protocol, no packages): `node design/tools/project-shots.mjs [slug …]`. Shoot `joaosaro` with `npx astro preview` running |
| `../src/content/projects/` | The copy of each project's own page (decision 27) |
| `../src/data/projects.ts`, `../src/data/site.ts` | Project content (copy, links, stack, pictures, marks) and site-wide facts (email, sections) |
| `../src/assets/projects/` | Project screenshots and `marks/` (each project's own favicon) |
| `../src/components/SiteHeader.astro`, `ProjectDialog.astro`, `ProjectPage.astro`, `ProjectActions.astro`, `ProjectStack.astro`, `ProjectsView.astro`, `ToolIcon.astro`, `MomentsHead.astro` | Header and the Projects page parts |
| `concepts/projects-mobile.png`, `experience-mobile.png`, `contact-mobile.png`, `project-sheet-mobile.png` | Inner pages and the project sheet on phone |
| `concepts/states-interactions.png`, `menu-mobile.png` | Hover/focus/press states and the phone menu |
| `concepts/projects-desktop.png`, `experience-desktop.png`, `contact-desktop.png`, `project-dialog-{kintrae,cobalt,jitt,proverbios}.png`, `transition-note.png` | Previews of the inner-pages concept |
| `concepts/contact-form-states.png` | The contact form's step 2, step 3 with an error, and sent |

## Logo (final spec)

- **Wordmark** "João Saro." — live text, not an outline: Fraunces 400, tracking −2.5% at 40 px+ (−1% at header size), ink (paper on
  ink). The period is a **lemon dot**, diameter 0.24 em, sitting on the baseline, gap ≈ 0.02 em after
  the "o". In the header: 26 px. Build it in HTML/CSS (`<span>` dot), not as an image.
- **Monogram** — pen-drawn "j" (round caps, ink) with a lemon dot as the tittle. `brand/logo-monogram.svg`.
- **Seal** — ink "j" on a lemon disc, for favicon, avatar and social. Two drawings (decision 33), both from
  `tools/seal.mjs`: **small** (tabs, and project marks at 32–40 px: even stroke, 2 px at 16 px, on the pixel grid) and **pen** (48 px and
  up: 6.4 easing to 1.5 in a 64 box). Phone icons are the pen drawing on a full lemon square.
- Lemon stays the only accent; never put the lemon dot on lemon (on the seal the tittle is ink).
