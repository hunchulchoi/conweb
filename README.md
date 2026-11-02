# CONWEB frontend MVP

Korean-language demo site with illustrative content and an in-memory inquiry form. Form entries are neither transmitted nor persisted; use sample values. Reviews and program details are examples, not claims about actual clients or outcomes.

## Local development

Requires Node.js ^22.12.0, ^24.0.0, or >=26.0.0.

```sh
npm install
npm run dev
npm test -- --run
npm run typecheck
npm run build
```

The production output is in `dist`. Images and fonts are served locally from `public`; licensing and sources are documented in `docs/ASSETS.md`. Conweb Sans is a subset, with system fallback for missing characters.

## Before launch

Replace example copy, reviews and program data in `src/content/site.ts` with verified content, and review both policy drafts with appropriate advisers. A production inquiry API, privacy and security design, and hosting are separate follow-up work. `public/_redirects` provides the client-side route fallback for compatible hosts; other static hosts must configure an equivalent rewrite to `index.html`.
