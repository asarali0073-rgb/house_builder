# Saltline Builders — Cliff House

Next.js (App Router) landing page for a fictional coastal homebuilder.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Build for production

```bash
npm run build
npm start
```

## Project structure

```
app/          layout, page, global CSS
components/   Nav, Hero, Proof, Gallery, Process, Band, SheetCell, Providers
lib/assets.js image/video URLs, projects and process stages
```

## Notes

- Images and the hero video are loaded from remote URLs (Higgsfield CDN and
  images.higgs.ai proxy). If they expire, replace the URLs in `lib/assets.js`.
- Smooth scrolling uses Lenis (npm package).
