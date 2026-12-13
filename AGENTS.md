## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Housekeeping

- Always remove unused work. Once a direction is chosen, delete the rejected variants,
  their generators, previews and temp files, and update any doc that pointed to them.
  Keep only what the current design or the build uses; record why options were dropped
  in `design/README.md` (decision log), not as leftover files.
- Design rationale, current status and next steps live in `design/README.md`. Read it
  before working on the design or the site, and keep it up to date.

## Design work

- Use the **`design-taste-frontend`** skill for any design or page work: designing new
  sections in Penpot, reviewing a layout, and building or restyling pages in Astro.
- Run its finish gate (`gate.mjs`) only on **landing-style pages** (the home). Its rules are for
  marketing pages (a lone hero screen, every section one or two screens, a scroll moment, a
  button per section) and fight gallery and content pages (`/projects`, `/experience`,
  `/contact`). On those, check by hand instead: lint, the build, and screenshots at 1440, 1024,
  820 and 390. When a gate does run, read its rules first and use its quick check while working.
- Designs are made in **Penpot** through the Penpot MCP (project **joaosaro**, file
  "New File 3"). Read the Penpot high-level overview before using its tools; the Penpot
  quirks we found are listed in `design/README.md`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
