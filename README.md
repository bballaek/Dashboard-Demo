# Dashboard-Demo

A classroom dashboard demo built with Next.js, React, Base UI and Tailwind CSS v4. It runs entirely on mock data: there is no database, API or sign-in, and you do not need any environment variables.

## Getting started

Use Node.js 22.18 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000/Dashboard. If port 3000 is taken, run `npm run dev -- --port 3001`.

## What's included

- Overview with student, group and assignment summaries
- Student directory with CSV import and export
- Groups: members, group overview and group check
- Profile, Settings, User Role and Support pages
- Collapsible sidebar, mobile navigation and page search (Cmd/Ctrl+K)
- Light, dark and system themes, saved in `localStorage` under `dashboard-theme`

## Demo data

- Starting data lives in `lib/demo/seed.ts` and `lib/demo/mock-data.ts`.
- `lib/demo/store.ts` keeps data in the browser tab's memory. Your changes are lost when you reload the page.
- The User Role page uses sample members. It creates no real accounts, sends no email and enforces no permissions.

To use real data, replace the demo store with your own data layer, and add authentication and server-side authorization.

## Customizing

| File | What to change |
| --- | --- |
| `lib/dashboard-config.ts` | Workspace name and sidebar card. Its link points to `example.com`, so update it before publishing. |
| `components/dashboard/nav.ts` | Routes, menu labels and icons. Routes use `/Dashboard` with a capital D. |
| `app/tokens.css` | Colors, spacing, typography, radius, shadows and motion for light and dark themes |
| `app/globals.css` | Tailwind theme mapping and base styles |
| `app/layout.tsx` | Page metadata and fonts |

Fonts load through `next/font/google`, so the build needs access to Google Fonts. To build without it, switch to local fonts.

## Checks

```sh
npm run typecheck
npm run lint
npm run build
```

`npm run lint` runs ESLint. `.oxlintrc.json` adds design-system rules from [outtrue](https://github.com/jakubkrehel/outtrue) and code-quality rules from [landmines](https://github.com/interfere-inc/landmines):

```sh
npx oxlint
```

The oxlint check does not pass yet. Most findings come from the design system described in `AGENTS.md`, which has not been built.

## Guidance for coding agents

`AGENTS.md` and `.cursor/rules` describe the project conventions. `.agents/skills` bundles design, accessibility and animation skills, and `skills-lock.json` records the source of those installed with the CLI. Many come from [jakubkrehel/skills](https://github.com/jakubkrehel/skills) and [emilkowalski/skills](https://github.com/emilkowalski/skills). The app does not load them at runtime.

## License

[MIT](LICENSE). The skills in `.agents/skills` that come from other authors stay under their original terms and are not covered by this license.
