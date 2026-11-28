# Dashboard starter

Use app/tokens.css and app/globals.css as the source for color, spacing, radius, type, and motion values.
Read the applicable .cursor/rules files for UI work and rendering changes.
The .agents/skills folders contain bundled design and accessibility guidance.
Use `@base-ui/react` as the default component library for interactive UI primitives (buttons, menus, dialogs, inputs, selects, popovers, and similar controls). Style Base UI parts with the existing app tokens and shared conventions. Keep semantic document structure native and use real links for navigation. Avoid adding a second component library when Base UI provides the needed primitive.
Configure branding in lib/dashboard-config.ts and navigation in components/dashboard/nav.ts.
Use `components/dashboard/DashboardTable.tsx` as the shared shell for dashboard tables so headers, body frames, and footers stay consistent across pages.
Keep authentication and server-side authorization in the host application.
Run npm run typecheck, npm run lint and npm run build before delivering changes.
Read the installed Next.js guides in node_modules/next/dist/docs before changing framework APIs.

## Design system

Target structure: `src/design-system` has not been built yet. Until a component below exists, keep using the current components in `components/` with Base UI and the app tokens.

Read the design-system skill before building any UI. No such skill is in this repository yet; until it is added, follow this section and `.cursor/rules/design-system.mdc`.

### Primitives

Generic building blocks in `src/design-system/primitives`.

- Button: runs an action.
- Card: groups related content on one surface.
- Input: one line of text.
- Select: one choice from a short fixed list.
- Combobox: one choice from a list long enough to search.
- Dialog: asks for a decision.
- Accordion: sections that expand.
- Stat: a number with its label.

### Molecules

Built from primitives in `src/design-system/molecules`.

- PricingCard: a plan with its price. Uses Card and Button.
- CheckoutForm: takes payment details. Uses Input and Button.
- Timeline: events in the order they happened.

### Rules

- Primitives never import molecules.
- `className` on a primitive is for layout only.
- No raw values. Use a variable from `app/tokens.css`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
