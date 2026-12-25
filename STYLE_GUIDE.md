# Rrrtfolio style guide

Official references: `dessn.webp` (paper, stamp, swatches, indexes) and `ink-og.png` (risograph ink + illustration energy). Future pages should read this file before inventing new colour or chrome.

## Paper (DESSN)

The site is printed matter, not a flat UI.

| Token | Hex | Use |
| --- | --- | --- |
| `--paper` | `#e8e4da` | Primary warm cotton sheet |
| `--paper-2` | `#ddd6c8` | Toasted fold / mottled shade |
| `--ink` | `#141412` | Dense charcoal body ink |
| `--muted` | `#8c8b85` | Captions, indexes, kickers |

- Always sit a **grain overlay** on the sheet: fractalNoise (`public/grain.svg` + `public/mottle.svg`) plus a sparse fiber fleck tile (`public/fibers.svg`), multiply-blended. Do not ship flat fills. Type is **never italic** — IBM Plex Mono stays `font-style: normal` everywhere, including decks, captions, quotes, kickers, the player, and Concept 01.
- Type and rules should feel **stamped**: hairline rules, slightly rough printed edges (`feTurbulence` on the emblem), no drop shadows, no rounded-app chrome.
- The **Stingin' Roger** emblem is Tom’s charcoal bee (sunglasses, cigar, vinyl): paper keyed out of `public/assets/stingin-roger.png`, multiply-blended on the locked Warm Stone sheet. Wordmark: IBM Plex Mono `314R8ED` + `Rrrtfolio`.
- **Type files** are self-hosted (`@fontsource/ibm-plex-mono` weights 400, 500, 600, 700, latin + latin-ext). Do not load Google Fonts. Do not load italic cuts.
- **Nav items**: upright IBM Plex Mono (`font-style: normal`) in default, hover, and active. Never italic, never underlined. Hover is a Bad Kingdom indigo stamp (`#1e245e` / `#252c70`) with cool lilac-ivory type (`#f0eff7`) — not gold, not a palette accent, and not a rounded app pill. On invert, the stamp flips to ivory fill with midnight type.
- **Indexes**: IBM Plex Mono, `01/07` (section) and `01/04` (item). Corners and side list. Never spelled-out “page 1”.

Type: **IBM Plex Mono** for navigation, headings, subheads, UI labels, body copy, and Concept 01.

## Ink (ink-og)

Risograph overprint. Four inks, used as *accents* on the paper — not as a rainbow.

| Token | Hex | Role |
| --- | --- | --- |
| `--ink-char` | `#141412` | Field, stamp fill, frames |
| `--ink-cobalt` | `#1e3f9a` | Beam, hover alternate, cartoons |
| `--ink-crimson` | `#c41c32` | Halo, active pulse, portraits/memes |
| `--ink-gold` | `#d4a017` | Starburst, default hover, inner plate rule |

### Tasteful use

- **Default scheme**: warm stone / gray (`slate`, `#c6c2b8`) is locked. No swatch strip. Active nav uses `--accent`. Nav hover is locked Bad Kingdom indigo (not gold). Gold remains the hover for vegvísir, pause2play, and other chrome.
- **Artwork framing** (`portraits`): reserved berths keep a dense charcoal plate with a gold inner hairline and geometric overprint. **Memes** sit on the paper with no plate, gold square, or dark frame — only the sketch mark. **Live cartoon pages** (`kind: work`) print the strip on the sheet with no extra dark border. Wide scenes sit full-width. Click to zoom. Caption/kicker/`series` stay outside the art. The page heading is `cartoons`; each strip title is a smaller subhead.
- **Stickers**: page heading is `you can stick(h)er anywhere`, with the smaller subhead `the sun does shine` on the next line. Empty drop sheets sit on the paper with no black border. Packs board through the catalog.
- **3apps**: paper editorial. Screenshot/work frames get a charcoal hairline + gold inner rule, not a full ink-og plate.
- **Music**: official SoundCloud widget for stingin_roger tracks (`api.soundcloud.com/users/1065949387`), Bad Kingdom color, `auto_play=false`, no outer frame, ~500px list. Link `Open on SoundCloud ↗` sits under the player. The site player / pause2play bar stays.
- **Concept 01** (dynamic text wrap): full-bleed justified IBM Plex Mono on the same paper. No plate, no ornaments. Colliders stay invisible. Palette ink/paper still apply.
- **Player**: a 46px hairline bar under the sheet. Play/pause triangles, prev/next, title, `01/03` and `m:ss / m:ss` in mono, gold/charcoal rail. Never autoplays. Tracks live in `src/data/tracks.ts`; files go in `public/audio/`. Missing files use a quiet Web Audio drone.

## Easter eggs

Keep these quiet. Same hairline ink as the chrome — never a sticker, never a tooltip bubble.

- **Vegvísir**: 15px Icelandic wayfinder stave, top-right colophon next to the `01/07` index. Opacity ~0.34; gold on hover.
- **`xD` / `Xd`**: 8px mono, revealed on vegvísir hover. Click cycles `xD` → `Xd` → hidden.
- **`pause2play`**: tiny `⏸ 2 ▶` (SVG pause, mono `2`, SVG play) on the player bar. Title/tooltip `pause2play`. Opacity ~0.32; gold on hover.
- **Runic `xD`**: small Elder Futhark gebo + dagaz hairline, lower-left of the foot band, opacity ~0.22. Replaces the old ABC watermark.
- **Watermark (Mark)**: 52px circular grayscale colophon, bottom-right, `filter: grayscale(100%)`, low opacity (~0.22), `pointer-events: none`, z-index behind the sheet. Quieter on Concept 01 bleed.
- **Whisper quotes**: 8px mono colophon, lower-right of the sheet, opacity ~0.14. Random line from `src/data/quotes.ts` (`tot 7 x 70 x`, `de heer heeft met mij ook geduld`, …). Click cycles. Hover or select. No pointer capture on Concept 01.

## Don’t

- Flat digital greys (`#e8e8e6` without grain).
- Italic type anywhere (`font-style: italic`, `<em>`, italic quotes).
- Visible collider outlines on Concept 01.
- Large saturated fills behind long reading text.
- Drop shadows, glassmorphism, or pill-shaped app buttons on the chrome.
- Invent a fifth “brand colour” without adding it here first.
