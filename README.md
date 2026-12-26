# CMD — Computational Material Design for Advanced Functional Materials

Website for the CMD research group, built with **Next.js 16 (App Router)**, **React 19**, **TypeScript** and **Tailwind CSS v4**.

## Run it

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

## Pages

| Route           | What it shows |
| --------------- | ------------- |
| `/`             | Hero with a rotatable 3D Janus monolayer, research themes, workflow, live band-structure demo, selected papers, news |
| `/research`     | Each theme in depth, plus an interactive periodic table filtered by theme |
| `/lab`          | Interactive lab: Haldane-model band structure with Chern number, phase diagram, and the Janus layer “flip” demo |
| `/people`       | Group leads with bios, members by career stage, alumni table |
| `/publications` | Searchable, filterable list grouped by year, with BibTeX copy/show (`/publications?theme=energy` pre-filters) |
| `/news`         | Timeline of announcements |
| `/join`         | Open positions, how to apply, contact form |

## Editing content

All text lives in `src/data/` — you rarely need to touch the components.

| File | Contents |
| ---- | -------- |
| `site.ts` | Group name, university, address, email, social links, navigation |
| `research.ts` | Workflow steps and software list. Research themes are edited by admins at `/admin/research`; the ones here are a fallback |
| `people.ts` | Fallback members and alumni. Admins manage the real list, with photos, at `/admin/people` |
| `publications.ts` | Papers. Add `doi` to show a “View article” link, `pdf` for a download link, `highlight: true` for selected papers |
| `news.ts` | Sample news, shown only until Supabase is connected. After that, members write news at `/admin` (see [SETUP-NEWS.md](SETUP-NEWS.md)) |
| `positions.ts` | Empty fallback. Admins manage open positions at `/admin/positions` |

> News, research themes, people, alumni and open positions are managed by admins at `/admin` once Supabase is set up (see [SETUP-NEWS.md](SETUP-NEWS.md)); the files in `src/data/` are only a fallback.

## Member login and news

Group members log in at `/login` with an email and password an admin created for them and write news at `/admin`; an admin approves each item before it appears on `/news`.
Data lives in Supabase. Setup steps, in Indonesian, are in [SETUP-NEWS.md](SETUP-NEWS.md); the database schema and access rules are in `supabase/schema.sql`.

## Design notes

- **Colours** (`src/app/globals.css`): the logo's navy — ink `#121A3F` for the hero, page headers and visuals, `#2D3B7E` as the brand colour — on a light paper `#F7F8FC`.
  In the visuals, cyan and amber stand for opposite spins, faces or edges.
- **Type**: Montserrat (headings, to match the logo) and IBM Plex Sans (body), self-hosted via `@fontsource`, so no external font requests.
- **Pixels** (`public/pixels.svg`): the squares that break away from the C in the logo, used once, at the right of each page header.
- Accessible: skip link, visible focus rings, keyboard-rotatable 3D model, labelled sliders, `prefers-reduced-motion` respected.

## Interactive components

- `src/components/LatticeCanvas.tsx` — dependency-free canvas renderer for a 1T-type Janus layer (drag, arrow keys, flip).
- `src/components/BandExplorer.tsx` + `src/lib/haldane.ts` — Haldane tight-binding model along Γ–K–M–Γ.
  Gap computed over the full Brillouin zone; Chern number from the Dirac masses at K and K′.
- `src/components/ThemeVisual.tsx` — one animated picture per research theme, matched by theme id (spin texture, topological bands, graphene pore, perovskite tilts).
  Themes added by admins get a pixel pattern until a scene is written for them.
- `src/components/PeriodicTable.tsx`, `PublicationList.tsx`, `ContactForm.tsx`.

## Contact form

The form opens the visitor's email app with the message pre-filled (no backend needed).
To store messages instead, add `src/app/api/contact/route.ts` or use a service such as Formspree, and change `onSubmit` in `ContactForm.tsx`.

## Deploying

The easiest option is [Vercel](https://vercel.com): import the repository and deploy with default settings.
Any Node host works with `npm run build && npm start`.
