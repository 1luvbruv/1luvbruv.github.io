# Rrrtfolio (314R8ED)

A pirate-spirited interactive artsy portfolio and creative web experiments playground for stealing, reworking, and remixing cool art ideas.

## Add a work, idea, or concept

Open `src/data/catalog.ts` and push an entry onto the relevant section’s `items` array. The top nav, per-page side list, and stage all read from that module.

Default landing: **314R8ED ideas → Dynamic text wrapping**.

Visual language: see `STYLE_GUIDE.md` (DESSN paper + ink-og risograph inks).

## Music

The bottom player never autoplays. Tracks are listed in `src/data/tracks.ts`. Drop matching `.mp3` / `.wav` files into `public/audio/`; until then a quiet Web Audio drone plays when you hit Play.

## Scripts

```bash
npm install
npm run dev
npm run build
```
