# Afterpaper — prototype

**Research that works in the lab. Build it for the world.**

Afterpaper lists open research papers that already have a working prototype. Each one is summed up in plain words and checked against the paper:

- **What already works:** the proof of concept the researchers built
- **The hard problem it tackles:** why it matters
- **What you'd need:** parts, cost and links to design files or code

There's also an **AI-ready kit for authors**: a build card, a machine-readable summary (schema.org JSON-LD) and a visible provenance line, so people and AI tools read the paper correctly.

**Live prototype:** https://jgrant29.github.io/afterpaper/

## Built with

React 19, TypeScript and Tailwind CSS 4, bundled with Vite.

- `src/data/papers.ts`: the 29 papers, typed. Costs and parts are each paper's own figures.
- `src/lib/draw.ts`: the hand-inked illustrations, generated in code and seeded per paper.
- `src/components/`: the Papers, paper detail and For researchers screens.
- `src/index.css`: Tailwind, plus the color tokens for the light and dark themes.

```sh
npm install
npm run dev      # local development
npm run build    # type-check and build to dist/
npm run deploy   # build and publish to the gh-pages branch (GitHub Pages)
```

## About this prototype

- Every paper listed is real and openly licensed (CC BY or CC BY-SA) on arXiv. No author has been contacted.
- Buttons like "I'm building this" and "Follow" only remember your choice while the page is open. Nothing is stored.
- Each paper has its own link, like `#paper/crack`.
- Version 1 was a single HTML file; it's in this repo's history.

Designed and built by Justin Grant.
