# Portfolio

My portfolio site, built with [Astro](https://astro.build) on the Ink & Paper design system.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

## Add a project

Add one Markdown file to `src/content/projects/`. Copy an existing one and change the fields:

| Field | Example | Notes |
|---|---|---|
| `title` | `CountryGuesser` | |
| `year` | `2026` | |
| `kind` | `Full-stack` | Shown after the year |
| `team` | `Solo` / `Team of 4` | |
| `summary` | One or two sentences | |
| `stack` | `[React, Express]` | Shown as chips |
| `mock` | `terminal`, `map` or `chart` | The picture drawn on the card |
| `image` | `/projects/x.svg` | Optional: a picture (in `public/`) shown in the card window instead of the drawing |
| `colour` | `"#BFD9D3"` | Card background |
| `code` | GitHub URL | Optional: shows a "Code" button |
| `live` | `https://geo.example.dev` | Optional: shows a "Play" button |
| `video` | YouTube URL | Optional: shows a "Watch" button |
| `order` | `1` | Lower comes first |

The build fails with a clear error if a field is missing or misspelled.

## Personal details

Name, e-mail, GitHub, LinkedIn and the résumé path are constants at the top of `src/pages/index.astro`. The résumé download is `public/resume.pdf`; replace that file to update it.

## Files

| Path | What it is |
|---|---|
| `src/pages/index.astro` | The whole page |
| `src/content/projects/` | One file per project |
| `src/content.config.ts` | The fields a project file must have |
| `public/site.css` | Page styles |
| `public/shared/` | Ink & Paper design system (`system.css`, `system.js`). Changed from the original: custom cursor removed, and the big button fills on hover with a background instead of a `::before` layer |
| `public/esko.webp` | Photo on the hero badge (cropped from the CV photo, metadata stripped) |
| `public/resume.pdf`, `public/resume-preview.webp` | The CV and an image of its first page. Re-render the preview when the CV changes |
| `public/projects/` | Card pictures. `countryguesser-map.svg` was drawn from the game's own `GeoJSON.json` |

## Deploy

Cloudflare Workers, connected to this repo (Workers & Pages → Create application → From Git repository). Build command `npm run build`, deploy command `npx wrangler deploy`. `wrangler.jsonc` tells Cloudflare to serve `dist/` as static files on eskorautiainen.dev and www.eskorautiainen.dev.
