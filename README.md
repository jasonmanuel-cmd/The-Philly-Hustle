# The Philly Hustle

A self-contained browser restaurant game inspired by Phil's Cheesesteaks & More in Bakersfield, California. This is an independent game project; it does not connect to the restaurant's ordering or payment systems.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL Vite prints. Use a mouse or touch screen to interact with each station. Career progress is saved in this browser's local storage.

For the included browser smoke test, run the development server on port 4173 (`npm run dev -- --port 4173`), then run `node scripts/smoke.mjs` in another terminal. The script uses the installed Google Chrome executable on Windows and writes gameplay screenshots to `screenshots/`.

## Build and deploy

```bash
npm run build
npm run preview
```

The static `dist` directory is ready for Vercel. The included `vercel.json` sets the build command and output directory. No environment variables or external services are needed at runtime.

## Content and finances

The [menu research](RESEARCH.md) records the restaurant's published menu and source. Menu names and listed pickup prices are reference content as checked December 11, 2026; they may change. Game day length, ingredient costs, tips, inventory, upgrades, and profit are fictional. The game uses original procedural artwork and does not include restaurant photography or logos.
