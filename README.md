# DSA Explorer — Smart Interviews Basic & Primary

A fast, zero-database web app for exploring all **362 Smart Interviews Basic (112) & Primary (250)** coding problems by Data Structure and Algorithmic Pattern.

## Architecture (Zero-Database, \$0 Hosting Cost)

- **Static problem catalog:** Pre-built in [`src/data/catalog.json`](src/data/catalog.json) with normalized metadata, Hive tags, data structures, algorithmic patterns, and direct Smart Interviews Hive URLs.
- **No database / no backend APIs:** Every problem page is statically generated at build time (`generateStaticParams`).
- **Browser-local persistence:** Practice status (`Not Started`, `Attempted`, `Solved`, `Needs Revision`), bookmarks, private notes, and local classification overrides are saved in `localStorage` with one-click JSON backup & restore.
- **Export:** Filter problems and export directly from the browser as CSV or JSON.

## Scripts

```bash
pnpm dev        # Start local dev server
pnpm typecheck  # TypeScript check
pnpm lint       # ESLint check
pnpm test       # Run Vitest suite
pnpm build      # Production static build
```
