# Design — João Saro portfolio

Handoff doc: what was decided, why, where it lives, and what's next.
Working designs are in **Penpot** (project **joaosaro**, file "New File 3");
this folder holds the assets, tokens and generators the Astro site will use.

## Status (Dec 2026)

- **Hero: done** — Penpot page **Home**, board **Home — Desktop** (1440 × 900).
  Preview: `concepts/home-desktop-hero.png`.
- Not started: Projects section, CV page, Contact, mobile (390), Astro build.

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
- Top: lemon mark + "João Saro" (left) · **Email me →** pill (right, ink, lemon arrow).
- Middle: options right-aligned to the dot column (x≈556), lines into the face.
- Bottom left, the statement:
  - `HELLO, I'M JOÃO` (mono label, muted)
  - ~~Front-end engineer~~ ~~Full-stack~~ ~~Product engineer~~ — JetBrains Mono 17, ink,
    each crossed out with its **own hand-drawn pen strike** (tapered, wobbly, angled differently)
  - **Just a maker with a twist of *lemon*.** — Fraunces 46 (h1), "lemon." in italic
- Content edges ≈120 px both sides; art scaled 0.83 so the whole beard and ear fit.

## Decision log (why it looks like this)

Rejected variants were deleted from this folder; their boards remain in Penpot ("Sketch concept") until cleaned up.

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

## Copy (current)

- Options: Projects — "Design systems, product UI, side projects" · Experience — "Business grad to
  front-end · full CV" · Contact — "Email, GitHub, LinkedIn".
- Placeholders still to replace with João's real info: email (`hello@joaosaro.com` was invented),
  current role/company, recent projects (v1 used the 2017 list: Cobalt Design System/Talkdesk,
  JiTT.travel, Provérbios Disléxicos, Staro Webkit; Ceira Rock Fest, Ceira Move, Luso Ténis).

## Visual system

- **Color**: ink `#2C4251`, paper `#FBFAF5`, lemon `#F5D547` (only accent: dots, arrow, lemon mark). See `tokens.css`.
- **Type**: Fraunces (display/h1/options), DM Sans (body, descriptions), JetBrains Mono (labels, struck titles).
- **Line**: everything drawn is the same pen — portrait, option lines, strikes.

## Motion plan (for the build)

- On load, once: the face draws itself right → left, then the three lines run out to their dots,
  then the strikes are drawn one by one, then the statement appears.
- Hover an option: its line thickens slightly, its dot fills; button steps on hover, presses on click.
- No scroll-triggered fades; reduced motion shows the final state.

## How to work on it

- Use the **`design-taste-frontend`** skill for every design step (new sections, reviews,
  the Astro build). The hero was refined with it: one screen, equal edges, h1 leads, one
  main action. On the built page, run its gate before shipping.
- Design in Penpot (Penpot MCP), then export a preview into `concepts/` and update this file.

## Next steps

1. Projects section (Home, screen 2) — needs João's real projects.
2. CV page (secondary, linked from Experience).
3. Contact (email, GitHub, LinkedIn).
4. Mobile 390 version of the hero (lines need a new arrangement, e.g. running down).
5. Build in Astro (this repo), using `tokens.css` and the SVGs in `brand/`; then run the
   design-taste gate on the built page.

## Penpot map (file "New File 3")

- **Home** → `Home — Desktop` (final hero).
- **Sketch concept** → drafts A, B, C, D, D2, D3, E (D3 is also a component "Hero D3",
  only used to copy it to Home — safe to delete from assets).
- **Page 1** → v1 home (lemon refresh) — reference only.
- Library colors under "Brand"; components "Lemon mark".
- Penpot quirks learned: per-word text styling doesn't stick (use separate text layers);
  masks paint content with the mask's fill (use ink, remove its stroke); boards can't move
  across pages (copy via a component instance + detach).

## Files

| File | What |
|---|---|
| `sketch-minimal-line-fuller-beard.svg` | Original portrait sketch (black) |
| `brand/portrait-ink.svg` | Same sketch in ink `#2C4251`, simplified path (96 strokes) |
| `brand/portrait-unfinished.svg` | **Final hero art (D3)** |
| `brand/lemon-mark.svg` | Lemon logo from the 2017 site |
| `tokens.css` | Colors, type, layout values |
| `tools/unfinished.py` | Regenerates the final art: `python3 tools/unfinished.py brand/portrait-ink.svg brand/portrait-unfinished.svg [penpot-dir]`. Edit `ALWAYS` / `FREE` / `NEVER` strokes, the `frontier` (where the pen stopped, dry-pen teeth), `LIP_BAND`, and `LINES` (stroke tip each option line grows from) |
| `concepts/home-desktop-hero.png` | Preview of the current hero |
