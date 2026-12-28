/**
 * Rrrtfolio catalog.
 *
 * To add a work, idea, or concept to any section, push an entry onto
 * that section's `items` array. The nav, side list, and stage all
 * read from this module — no routing or layout changes required.
 *
 * Optional `credits` on any entry unlock a SOURCE / CREDITS toggle
 * in the post action row. Omit the field when there is nothing
 * factual to cite. SHARE is always available.
 */

import { SOUNDCLOUD_ENTRIES, type SoundCloudEntry } from './soundcloud.ts'

export const SECTION_IDS = [
  'concepts',
  '3apps',
  'music',
  'cartoons',
  'memes',
  'portraits',
  'stickers',
] as const

export type SectionId = (typeof SECTION_IDS)[number]

/** Old hashes that still need to resolve after the six-item nav. */
export const SECTION_ALIASES: Record<string, SectionId> = {
  cartoon: 'cartoons',
  sketches: 'concepts',
}

/** Short permalinks such as `#cafe-14` or `#/the-waves`. */
export const ITEM_ALIASES: Record<string, { section: SectionId; item: string }> =
  {
    '3bs-weekend-nuggets': { section: 'music', item: '3bs-weekend-nuggets' },
    'next-thing-touching': { section: 'music', item: 'next-thing-touching' },
    'cafe-14': { section: 'portraits', item: 'cafe-14' },
    'the-waves': { section: 'portraits', item: 'the-waves' },
    'el-banyo-es-guytarded': {
      section: 'portraits',
      item: 'el-banyo-es-guytarded',
    },
    'el-banyo': { section: 'portraits', item: 'el-banyo-es-guytarded' },
    'trench-sers': { section: 'stickers', item: 'trench-sers' },
    'rob-en-raf-sticker': { section: 'stickers', item: 'rob-en-raf-sticker' },
    'get-in-loser-rave': { section: 'stickers', item: 'get-in-loser-rave' },
    'sky-rider': { section: 'stickers', item: 'sky-rider' },
    'listening-freq': { section: 'stickers', item: 'listening-freq' },
    'ourcelia': { section: 'stickers', item: 'ourcelia' },
    'lonely-hunter': { section: 'stickers', item: 'lonely-hunter' },
    'what-the-fractal': { section: 'stickers', item: 'what-the-fractal' },
    'beesnees': { section: 'stickers', item: 'beesnees' },
    'hidden-truth': { section: 'stickers', item: 'hidden-truth' },
    'psy-frog': { section: 'stickers', item: 'psy-frog' },
    'holy-cheezus': { section: 'stickers', item: 'holy-cheezus' },
    'mr-fries': { section: 'stickers', item: 'mr-fries' },
    'discotheque': { section: 'stickers', item: 'discotheque' },
    'long-train': { section: 'stickers', item: 'long-train' },
    'wasnt-me': { section: 'stickers', item: 'wasnt-me' },
    'kofi': { section: 'stickers', item: 'kofi' },
    'atcq': { section: 'stickers', item: 'atcq' },
    'bionic-dub': { section: 'stickers', item: 'bionic-dub' },
    'de-onzekeringskastjes': {
      section: 'cartoons',
      item: 'de-onzekeringskastjes',
    },
    'rob-en-raf': { section: 'cartoons', item: 'rob-en-raf-bergbeklimmers' },
    'rob-en-raf-bergbeklimmers': {
      section: 'cartoons',
      item: 'rob-en-raf-bergbeklimmers',
    },
    'het-rope-proces': { section: 'cartoons', item: 'het-rope-proces' },
    'watermark-mark': { section: 'cartoons', item: 'watermark-mark' },
    watermark: { section: 'cartoons', item: 'watermark-mark' },
    irv: { section: 'cartoons', item: 'watermark-mark' },
    windy: { section: 'cartoons', item: 'watermark-mark' },
    dei: { section: 'cartoons', item: 'watermark-mark' },
    'the-4-elements': { section: 'cartoons', item: 'watermark-mark' },
    'bilbo-fluffy-socks': { section: 'memes', item: 'bilbo-fluffy-socks' },
    nomsayin: { section: 'stickers', item: 'nomsayin' },
    'peace-among-worlds': { section: 'stickers', item: 'peace-among-worlds' },
    piratata: { section: 'stickers', item: 'piratata' },
    '314rrratata': { section: 'stickers', item: '314rrratata' },
    'piratata-notext': { section: 'stickers', item: 'piratata-notext' },
    'sweet-cheezus': { section: 'stickers', item: 'sweet-cheezus' },
    'good-lard-stained-glass': { section: 'stickers', item: 'good-lard-stained-glass' },
    'heavenly-grease-stained-glass': { section: 'stickers', item: 'heavenly-grease-stained-glass' },
    'trinity-stained-glass': { section: 'stickers', item: 'trinity-stained-glass' },
    'good-lard-text': { section: 'stickers', item: 'good-lard-text' },
    'heavenly-grease-text': { section: 'stickers', item: 'heavenly-grease-text' },
    'sweet-cheezus-text': { section: 'stickers', item: 'sweet-cheezus-text' },
    'trinity-text': { section: 'stickers', item: 'trinity-text' },
    'de-vage-bond': { section: 'stickers', item: 'de-vage-bond' },
    'iggy-and-i-ride': { section: 'stickers', item: 'iggy-and-i-ride' },
    'lemme-smashburger': { section: 'stickers', item: 'lemme-smashburger' },
    'lemme-smashburger-stamp': { section: 'stickers', item: 'lemme-smashburger-stamp' },
    'canino-camino': { section: 'stickers', item: 'canino-camino' },
    'dancer-in-the-waterfall': {
      section: 'stickers',
      item: 'dancer-in-the-waterfall',
    },
    'preloader-malvah-studio': {
      section: 'concepts',
      item: 'preloader-malvah-studio',
    },
  }


export interface CreditRef {
  label: string
  role?: string
  url?: string
  note?: string
}

export type PlaceholderItem = {
  id: string
  title: string
  kind: 'placeholder'
  kicker: string
  note: string
  credits?: CreditRef[]
}

export type ConceptItem = {
  id: string
  title: string
  kind: 'concept'
  kicker: string
  concept: 'dynamic-text' | 'reserved' | 'reference' | 'extruded-3d' | 'ascii-art' | 'xd-scroll' | 'bu-zit-dae'
  note: string
  href?: string
  hrefLabel?: string
  credits?: CreditRef[]
}

export type AppOverviewItem = {
  id: string
  title: string
  kind: 'apps-overview'
  kicker: string
  credits?: CreditRef[]
}

export type AppItem = {
  id: string
  title: string
  kind: 'app'
  kicker: string
  url: string
  image: string
  description: string
  tags: string[]
  credits?: CreditRef[]
}

export type GalleryShot = {
  src: string
  alt: string
  caption: string
  width: number
  height: number
}

export type WorkGroup = {
  id: string
  label: string
  intro: string
}

export type WorkItem = {
  id: string
  title: string
  kind: 'work'
  kicker: string
  note: string
  series?: string
  image: string
  alt: string
  width: number
  height: number
  frame?: boolean
  wide?: boolean
  gallery?: GalleryShot[]
  group?: WorkGroup
  credits?: CreditRef[]
}

export type MusicItem = {
  id: string
  title: string
  kind: 'music'
  kicker: string
  note: string
  soundcloudUrl: string
  credits?: CreditRef[]
}

function musicItemFromEntry(entry: SoundCloudEntry): MusicItem {
  return {
    id: entry.id,
    title: entry.title,
    kind: 'music',
    kicker: entry.kicker,
    note: entry.note,
    soundcloudUrl: entry.url,
    credits: entry.credits,
  }
}

export type CatalogItem =
  | PlaceholderItem
  | ConceptItem
  | AppOverviewItem
  | AppItem
  | WorkItem
  | MusicItem

export type Section = {
  id: SectionId
  label: string
  indexLabel: string
  deck: string
  items: CatalogItem[]
}

const forthcoming = (
  id: string,
  title: string,
  kicker: string,
  note: string,
): PlaceholderItem => ({
  id,
  title,
  kind: 'placeholder',
  kicker,
  note,
})

export const SECTIONS: Section[] = [
  {
    id: 'concepts',
    label: 'ideas',
    indexLabel: '314R8ED ideas',
    deck: 'A dock of stolen, reworked, and remixed cool art ideas.',
    items: [
      {
        id: 'dynamic-text',
        title: 'Dynamic text wrapping',
        kind: 'concept',
        kicker: '01 — live',
        concept: 'dynamic-text',
        note: 'After Turner Motion. Invisible circular colliders. Justified IBM Plex Mono. 60fps.',
      },
      {
        id: 'preloader-malvah-studio',
        title: '3D extruded text',
        kind: 'concept',
        kicker: '02 — live',
        concept: 'extruded-3d',
        note: 'Static 3D extruded text, after Malvah Studio on Awwwards. Large monochrome letterforms in CSS perspective with depth-of-field blur, film grain, and soft glow.',
        href: 'https://www.awwwards.com/inspiration/preloader-malvah-studio',
        hrefLabel: 'Original on Awwwards ↗',
        credits: [
          {
            role: 'inspired by',
            label: 'Malvah Studio',
            url: 'https://www.awwwards.com/inspiration/preloader-malvah-studio',
            note: 'Original on Awwwards',
          },
        ],
      },
      {
        id: 'ascii-art',
        title: 'ASCII Art Generator',
        kind: 'concept',
        kicker: '03 — live',
        concept: 'ascii-art',
        note: 'Interactive ASCII art generator with 8 crisp styles. Pure TypeScript, no external fonts or network calls. Supports letters, digits, and punctuation with live preview.',
      },
      {
        id: 'xd-scroll',
        title: 'xD drift',
        kind: 'concept',
        kicker: '04 — live',
        concept: 'xd-scroll',
        note: 'Kinetic typography with dense rows of xD and Xd scrolling at varied speeds, sizes, and opacities. Seamless infinite marquee animation.',
      },
      {
        id: 'bu-zit-dae',
        title: 'Bu zit dae?',
        kind: 'concept',
        kicker: '05 — POC',
        concept: 'bu-zit-dae',
        note: 'Kenst dich m vinde? — Wheres Waldo-style Limburg search-and-find book (2 POC pages).',
        credits: [
          {
            role: 'inspired by',
            label: "Where's Waldo",
          },
        ],
      },
    ],
  },
  {
    id: '3apps',
    label: '3apps',
    indexLabel: '3apps',
    deck: 'Small, self-made web apps by Tom. Free, no sign-up — they run right in your browser.',
    items: [
      {
        id: 'all',
        title: 'All 3apps',
        kind: 'apps-overview',
        kicker: 'Overview',
      },
      {
        id: '3sticker',
        title: '3sticker',
        kind: 'app',
        kicker: 'Stickers',
        url: 'https://1luvbruv.github.io/3apps/3sticker/',
        image: '/assets/3sticker.webp',
        description:
          'Turn any image or GIF frame into a sticker: AI finds the person, objects, text and background so you can pick what to keep, then cartoonify, upscale and add a sticker border. Runs on your device — nothing is uploaded.',
        tags: [
          'Background removal',
          'Pick person / text / background',
          'Click to add or remove',
          'Cartoon / comic / pop art / sketch',
          'AI upscale 2× / 4×',
          'Sticker border & shadow',
          'Transparent PNG',
        ],
      },
      {
        id: '3notion',
        title: '3notion',
        kind: 'app',
        kicker: 'Notes',
        url: 'https://1luvbruv.github.io/3apps/3notion/',
        image: '/assets/3notion.webp',
        description:
          'A free, offline-friendly Notion-like notes app that runs in your browser. Notes are stored locally in your own browser — nothing is uploaded.',
        tags: [
          'Categories sidebar',
          'Rich text',
          'Collapsible headings',
          'Tables',
          'Images',
          'Drag to reorder',
          'Undo/redo',
          'Export/import backups',
        ],
      },
      {
        id: '3zipper',
        title: '3zipper',
        kind: 'app',
        kicker: 'Archives',
        url: 'https://1luvbruv.github.io/3apps/3zipper/',
        image: '/assets/3zipper.webp',
        description:
          'A WinRAR-like extractor in your browser: open ZIP, RAR, 7z and TAR archives, pick files and extract them to a folder — nothing is uploaded.',
        tags: [
          'ZIP / RAR / 7z / TAR',
          'File tree with sizes',
          'Extract to folder',
          'Download as ZIP',
          'Password ZIP',
          'Offline WASM',
        ],
      },
      {
        id: '3pdf',
        title: '3pdf',
        kind: 'app',
        kicker: 'Documents',
        url: 'https://1luvbruv.github.io/3apps/3pdf/',
        image: '/assets/3pdf.webp',
        description:
          'Sign PDFs with your own signature image, fill in forms, and turn JPG, PNG or WebP images into a PDF — place and resize signatures on any page, then download. Nothing is uploaded.',
        tags: [
          'Signature images',
          'Auto transparent background',
          'Saved signatures',
          'Fill in forms',
          'Image → PDF',
          'Reorder/delete/merge pages',
        ],
      },
    ],
  },
  {
    id: 'music',
    label: 'music',
    indexLabel: 'Music',
    deck: "Stingin' Roger on SoundCloud — mixes, shanties, and field recordings.",
    items: SOUNDCLOUD_ENTRIES.map(musicItemFromEntry),
  },
  {
    id: 'cartoons',
    label: 'cartoons',
    indexLabel: 'Cartoons',
    deck: 'Panels, captains, and browser gags. Ink still wet in the data file.',
    items: [
      {
        id: 'rob-en-raf-bergbeklimmers',
        title: 'ROB & RAF — De Beste Bergbeklimmers van heel België',
        kind: 'work',
        kicker: '4-panel comic',
        note: '4-panel comic · Bad Kingdom Indigo Ink · Flemish',
        credits: [
          {
            role: 'print',
            label: 'Bad Kingdom Indigo Ink',
          },
        ],
        image: '/assets/rob-en-raf-modern-frituur-brak.jpg',
        alt: 'ROB & RAF — De Beste Bergbeklimmers van heel België, four-panel comic with modern climbing gear and FRITUUR BRAK',
        width: 2400,
        height: 1824,
        frame: false,
      },
      {
        id: 'het-rope-proces',
        title: 'K, nope / Het Rope-proces',
        kind: 'work',
        kicker: 'Babel & Beeld',
        series: 'Babel & Beeld',
        note: '3-panel risograph zine · Babel & Beeld · Flemish',
        credits: [
          {
            role: 'print',
            label: 'Babel & Beeld',
          },
        ],
        image: '/assets/rope-proces-3panel-riso.jpg',
        alt: 'K, nope / Het Rope-proces, three-panel risograph comic by Babel & Beeld',
        width: 2820,
        height: 972,
        frame: false,
        wide: true,
      },
      {
        id: 'de-onzekeringskastjes',
        title: 'DE (ON)ZEKERINGSKASTJES',
        kind: 'work',
        kicker: '6-panel comic',
        note: 'A 2×3 risograph zine in Flemish. Two buff breaker cabinets in lightning-bolt sunglasses walk into Praatgroep De Twijfelkontjes, then meet the cacti. Navy, coral, and ochre on cream paper.',
        image: '/assets/onzekeringskastjes-6panel.jpg',
        alt: 'DE (ON)ZEKERINGSKASTJES, six-panel Flemish risograph zine of fuse-box characters at a twijfelkontjes group',
        width: 2400,
        height: 2712,
        frame: false,
      },
      {
        id: 'watermark-mark',
        title: 'The 4 elements',
        kind: 'work',
        kicker: 'Stamps',
        note: 'Four circular risograph-and-ink stamps, one element each. Square, cream paper, a double ring on the full figure. Mark melts into a puddle. Irv stands as a mound of soil. Windy opens her arms into cloud. DEI stands in a pool of flame, deadpan, with DEI in capitals.',
        image: '/assets/stamps/watermark-full.jpg',
        alt: 'The 4 elements stamp series: water, earth, air, fire',
        width: 1024,
        height: 1024,
        frame: false,
        gallery: [
          {
            src: '/assets/stamps/watermark-full.jpg',
            alt: 'Watermark (Mark), circular stamp of a man made of water melting into a puddle',
            caption: 'Water: Mark',
            width: 1024,
            height: 1024,
          },
          {
            src: '/assets/stamps/irv-full.jpg',
            alt: 'Irv, circular earth stamp of a man made of soil and pebbles',
            caption: 'Earth: Irv',
            width: 1024,
            height: 1024,
          },
          {
            src: '/assets/stamps/windy-full.jpg',
            alt: 'Windy, circular air stamp of a girl made of wind and cloud',
            caption: 'Air: Windy',
            width: 1024,
            height: 1024,
          },
          {
            src: '/assets/stamps/dei-full.jpg',
            alt: 'DEI, circular fire stamp of a man made of flame',
            caption: 'Fire: DEI',
            width: 1024,
            height: 1024,
          },
        ],
      },
    ],
  },
  {
    id: 'memes',
    label: 'memes',
    indexLabel: 'Memes',
    deck: 'Formats worth stealing. Internal jokes of a privateer studio.',
    items: [
      {
        id: 'bilbo-fluffy-socks',
        title: 'after all… why not? (fluffy socks edition)',
        kind: 'work',
        kicker: 'Meme',
        note: 'me looking at my socks after a long day: After all… why not? Why shouldn\'t I nunchuck with them?',
        credits: [
          {
            role: 'pirated from',
            label: 'The Lord of the Rings — Bilbo Baggins',
          },
        ],
        image: '/assets/bilbo-nunchuck-with-fluffy-socks.jpg',
        alt: 'Bilbo holding patterned socks: After all… why not? Why shouldn\'t I nunchuck with them?',
        width: 1024,
        height: 1138,
        frame: false,
      },
    ],
  },
  {
    id: 'portraits',
    label: 'portraits',
    indexLabel: 'portraits',
    deck: 'Faces in lantern light. Studies waiting for a sitter, a lens, or a line.',
    items: [
      {
        id: 'el-banyo-es-guytarded',
        title: 'el banyo es GUYTARDED',
        kind: 'work',
        kicker: 'Risograph · Babel & Beeld',
        series: 'Babel & Beeld',
        note: 'A 3:4 Babel & Beeld risograph poster. A deadpan mariachi band on a bathroom-tile desert; the fourth sits on the toilet, still scratching. Two finals: BIA cap and no-hat.',
        credits: [
          {
            role: 'print',
            label: 'Babel & Beeld',
          },
        ],
        image: '/assets/el-banyo-es-guytarded.jpg',
        alt: 'el banyo es GUYTARDED, poster of a mariachi band on a checkerboard floor under a desert sun',
        width: 864,
        height: 1152,
        frame: false,
        gallery: [
          {
            src: '/assets/el-banyo/bia-cap.jpg',
            alt: 'el banyo es GUYTARDED, keeper with BIA cap on the burro',
            caption: 'BIA cap',
            width: 864,
            height: 1152,
          },
          {
            src: '/assets/el-banyo/no-hat.jpg',
            alt: 'el banyo es GUYTARDED, alternate with the burro bare-headed',
            caption: 'No hat',
            width: 864,
            height: 1152,
          },
        ],
      },
      {
        id: 'the-waves',
        title: 'The Waves',
        kind: 'work',
        kicker: 'Risograph · Babel & Beeld',
        series: 'Babel & Beeld',
        note: 'A 3:4 Babel & Beeld risograph poster. The waves are three women; a man on the beach says it is kind of a beach, you sea. Deep navy, coral, and ochre on cream paper.',
        credits: [
          {
            role: 'print',
            label: 'Babel & Beeld',
          },
        ],
        image: '/assets/the-waves.jpg',
        alt: 'The Waves, poster of three wave-women rising from a rust-and-navy sea while a man in a coat walks the beach',
        width: 864,
        height: 1152,
        frame: false,
      },
      {
        id: 'cafe-14',
        title: 'Cafe 14',
        kind: 'work',
        kicker: 'Wide scene',
        note: 'A 16:9 Flemish tavern tapestry in Bad Kingdom indigo. Cafe 14 is Louis XIV behind the bar; King Louie orders a pint. Two inks: indigo on off-white, forest green only on the Green Gang.',
        credits: [
          {
            role: 'reference',
            label: 'Louis XIV — Green Gang',
            url: 'https://en.wikipedia.org/wiki/Louis_XIV#Death',
            note: 'Louis XIV died of gangrene ("ganggreen") — the pun behind the Green Gang.',
          },
          {
            role: 'reference',
            label: 'King Louie (The Jungle Book)',
            url: 'https://en.wikipedia.org/wiki/King_Louie',
            note: 'King Louie from The Jungle Book ordering a pintje.',
          },
          {
            role: 'print',
            label: 'Bad Kingdom indigo',
          },
        ],
        image: '/assets/cafe-14.jpg',
        alt: 'Cafe 14, a crowded indigo tavern with monkeys, a yeti, an ape at the bar, and a golden-hour banner',
        width: 1280,
        height: 720,
        frame: false,
        wide: true,
        gallery: [
          {
            src: '/assets/cafe-14/01-portrait-closeup.jpg',
            alt: 'Cafe 14 pass 01, portrait close-up',
            caption: '01 — portrait',
            width: 864,
            height: 1152,
          },
          {
            src: '/assets/cafe-14/02-tapestry-neon-green.jpg',
            alt: 'Cafe 14 pass 02, neon green tapestry',
            caption: '02 — neon green',
            width: 1280,
            height: 720,
          },
          {
            src: '/assets/cafe-14/03-tapestry-muted-green.jpg',
            alt: 'Cafe 14 pass 03, muted green before the lock',
            caption: '03 — muted green',
            width: 1280,
            height: 720,
          },
          {
            src: '/assets/cafe-14/03b-green-lock-sausage.jpg',
            alt: 'Cafe 14 pass 03b, green lock and sausage',
            caption: '03b — sausage',
            width: 1280,
            height: 720,
          },
          {
            src: '/assets/cafe-14/04-ra-midground-and-bread.jpg',
            alt: 'Cafe 14 pass 04, Ra in the midground and bread',
            caption: '04 — Ra, bread',
            width: 1280,
            height: 720,
          },
          {
            src: '/assets/cafe-14/05-villalobos-huichilobos-ra-above.jpg',
            alt: 'Cafe 14 pass 05, Villalobos and Ra above the sign',
            caption: '05 — Villalobos',
            width: 1280,
            height: 720,
          },
        ],
      },
    ],
  },
  {
    id: 'stickers',
    label: 'stickers',
    indexLabel: 'Stickers',
    deck: 'Peelable packs and drops. The sheet is waiting.',
    items: [
      {
        id: 'iggy-and-i-ride',
        title: '& I Ride (The Passenger)',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Iggy Pop + 4 Laa-Laas',
        credits: [
          {
            role: 'pirated from',
            label: 'Iggy Pop — "The Passenger"',
          },
          {
            role: 'pirated from',
            label: 'Teletubbies (Laa-Laa)',
          },
        ],
        image: '/assets/iggy-and-i-ride.png',
        alt: 'Iggy Pop and four Laa-Laas die-cut sticker with & I Ride speech bubble',
        width: 1239,
        height: 468,
        frame: false,
      },
      {
        id: 'de-vage-bond',
        title: 'De Vage Bond (Risograph Zine)',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: De Vage Bond (Risograph Zine).',
        image: '/assets/de-vage-bond.png',
        alt: 'De Vage Bond risograph zine die-cut sticker',
        width: 1024,
        height: 1024,
        frame: false,
      },
      {
        id: 'lemme-smashburger',
        title: 'Lemme Smashburger',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: Lemme Smashburger bowerbird riso.',
        image: '/assets/lemme-smashburger.png',
        alt: 'Lemme Smashburger die-cut sticker',
        width: 981,
        height: 897,
        frame: false,
      },
      {
        id: 'lemme-smashburger-stamp',
        title: 'Lemme Smashburger (Stamp)',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: Lemme Smashburger riso text stamp.',
        image: '/assets/lemme-smashburger-stamp.png',
        alt: 'Lemme Smashburger stamp die-cut sticker',
        width: 978,
        height: 602,
        frame: false,
      },
      {
        id: 'piratata',
        title: 'Piratata',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: Piratata.',
        credits: [
          {
            role: 'pirated from',
            label: 'Pokémon (Rattata)',
          },
        ],
        image: '/assets/piratata-v2.png',
        alt: 'Piratata die-cut sticker',
        width: 997,
        height: 1097,
        frame: false,
      },
      {
        id: '314rrratata',
        title: '3.14rrratata',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: 3.14rrratata.',
        credits: [
          {
            role: 'pirated from',
            label: 'Pokémon (Rattata)',
          },
        ],
        image: '/assets/314rrratata-v2.png',
        alt: '3.14rrratata die-cut sticker',
        width: 997,
        height: 1100,
        frame: false,
      },
      {
        id: 'piratata-notext',
        title: 'Piratata — No Text',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: Piratata without text.',
        credits: [
          {
            role: 'pirated from',
            label: 'Pokémon (Rattata)',
          },
        ],
        image: '/assets/piratata-v2-notext.png',
        alt: 'Piratata no text die-cut sticker',
        width: 997,
        height: 965,
        frame: false,
      },
      {
        id: 'sweet-cheezus',
        title: 'Sweet Cheezus',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: Sweet Cheezus.',
        image: '/assets/sweet-cheezus-v2.png',
        alt: 'Sweet Cheezus die-cut sticker',
        width: 1032,
        height: 1022,
        frame: false,
      },
      {
        id: 'good-lard-stained-glass',
        title: 'Good Lard',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: Good Lard stained glass.',
        image: '/assets/good-lard-stained-glass.png',
        alt: 'Good Lard stained glass die-cut sticker',
        width: 997,
        height: 1027,
        frame: false,
      },
      {
        id: 'heavenly-grease-stained-glass',
        title: 'Heavenly Grease',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: Heavenly Grease stained glass.',
        image: '/assets/heavenly-grease-stained-glass.png',
        alt: 'Heavenly Grease stained glass die-cut sticker',
        width: 1020,
        height: 1024,
        frame: false,
      },
      {
        id: 'trinity-stained-glass',
        title: 'Good Lard, Heavenly Grease & Sweet Cheezus — Trinity',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: Good Lard, Heavenly Grease & Sweet Cheezus trinity stained glass.',
        image: '/assets/trinity-stained-glass.png',
        alt: 'Good Lard, Heavenly Grease & Sweet Cheezus trinity stained glass die-cut sticker',
        width: 1044,
        height: 1347,
        frame: false,
      },
      {
        id: 'good-lard-text',
        title: 'Good Lard — Text',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: Good Lard text.',
        image: '/assets/good-lard-text.png',
        alt: 'Good Lard text die-cut sticker',
        width: 775,
        height: 304,
        frame: false,
      },
      {
        id: 'heavenly-grease-text',
        title: 'Heavenly Grease — Text',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: Heavenly Grease text.',
        image: '/assets/heavenly-grease-text.png',
        alt: 'Heavenly Grease text die-cut sticker',
        width: 870,
        height: 293,
        frame: false,
      },
      {
        id: 'sweet-cheezus-text',
        title: 'Sweet Cheezus — Text',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: Sweet Cheezus text.',
        image: '/assets/sweet-cheezus-text.png',
        alt: 'Sweet Cheezus text die-cut sticker',
        width: 897,
        height: 294,
        frame: false,
      },
      {
        id: 'trinity-text',
        title: 'Good Lard, Heavenly Grease & Sweet Cheezus — Combined Text',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: Good Lard, Heavenly Grease & Sweet Cheezus combined text.',
        image: '/assets/trinity-text.png',
        alt: 'Good Lard, Heavenly Grease & Sweet Cheezus combined text die-cut sticker',
        width: 905,
        height: 773,
        frame: false,
      },
      {
        id: 'peace-among-worlds',
        title: 'Peace Among Worlds',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker: Peace among worlds.',
        credits: [
          {
            role: 'pirated from',
            label: 'Rick and Morty',
          },
        ],
        image: '/assets/peace-among-worlds.png',
        alt: 'Peace Among Worlds die-cut sticker',
        width: 858,
        height: 958,
        frame: false,
      },
      {
        id: 'nomsayin',
        title: 'nomsayin',
        kind: 'work',
        kicker: 'Sticker',
        note: 'A still from a GIF. Two people at a car door. NOMSAYINNNN.',
        image: '/assets/nomsayin.png',
        alt: 'Two people at a car door, caption NOMSAYINNNN',
        width: 569,
        height: 429,
        frame: false,
      },
      {
        id: 'bionic-dub',
        title: 'bionic dub',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut sticker: bionic dub.',
        image: '/assets/bionic-dub.png',
        alt: 'bionic dub die-cut sticker',
        width: 1000,
        height: 1000,
        frame: false,
      },
      {
        id: 'atcq',
        title: 'a tribe called quest',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut sticker: a tribe called quest.',
        credits: [
          {
            role: 'pirated from',
            label: 'A Tribe Called Quest',
          },
        ],
        image: '/assets/atcq.png',
        alt: 'a tribe called quest die-cut sticker',
        width: 1000,
        height: 979,
        frame: false,
      },
      {
        id: 'kofi',
        title: 'kofi watering the flowers',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut sticker: kofi watering the flowers.',
        image: '/assets/kofi.png',
        alt: 'kofi watering the flowers die-cut sticker',
        width: 574,
        height: 650,
        frame: false,
      },
      {
        id: 'wasnt-me',
        title: 'it wasnt me',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut sticker: it wasnt me.',
        image: '/assets/wasnt-me.png',
        alt: 'it wasnt me die-cut sticker',
        width: 831,
        height: 900,
        frame: false,
      },
      {
        id: 'long-train',
        title: "long train runnin'",
        kind: 'work',
        kicker: 'Sticker',
        note: "Die-cut sticker: long train runnin'.",
        image: '/assets/long-train.png',
        alt: "long train runnin' die-cut sticker",
        width: 1000,
        height: 824,
        frame: false,
      },
      {
        id: 'discotheque',
        title: 'no crying at the discotheque',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut sticker: no crying at the discotheque.',
        image: '/assets/discotheque.png',
        alt: 'no crying at the discotheque die-cut sticker',
        width: 1000,
        height: 719,
        frame: false,
      },
      {
        id: 'mr-fries',
        title: 'mr fries',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut sticker: mr fries.',
        image: '/assets/mr-fries.png',
        alt: 'mr fries die-cut sticker',
        width: 692,
        height: 1000,
        frame: false,
      },
      {
        id: 'holy-cheezus',
        title: 'good lard, heavenly grease & holy cheezus',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut sticker: good lard, heavenly grease & holy cheezus.',
        image: '/assets/holy-cheezus.png',
        alt: 'good lard, heavenly grease & holy cheezus die-cut sticker',
        width: 900,
        height: 480,
        frame: false,
      },
      {
        id: 'psy-frog',
        title: 'psy frog',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut sticker: psy frog.',
        image: '/assets/psy-frog.png',
        alt: 'psy frog die-cut sticker',
        width: 700,
        height: 601,
        frame: false,
      },
      {
        id: 'hidden-truth',
        title: 'the ultimate hidden truth',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut sticker: the ultimate hidden truth.',
        image: '/assets/hidden-truth.png',
        alt: 'the ultimate hidden truth die-cut sticker',
        width: 1000,
        height: 718,
        frame: false,
      },
      {
        id: 'beesnees',
        title: "music, it's the beesnees",
        kind: 'work',
        kicker: 'Sticker',
        note: "Die-cut sticker: music, it's the beesnees.",
        image: '/assets/beesnees.png',
        alt: "music, it's the beesnees die-cut sticker",
        width: 592,
        height: 800,
        frame: false,
      },
      {
        id: 'what-the-fractal',
        title: 'what the fractal',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut sticker: what the fractal.',
        image: '/assets/what-the-fractal.png',
        alt: 'what the fractal die-cut sticker',
        width: 1000,
        height: 665,
        frame: false,
      },
      {
        id: 'lonely-hunter',
        title: 'lonely hunter',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut sticker: lonely hunter.',
        image: '/assets/lonely-hunter.png',
        alt: 'lonely hunter die-cut sticker',
        width: 593,
        height: 700,
        frame: false,
      },
      {
        id: 'ourcelia',
        title: 'mycelia? ourcelia!',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut sticker: mycelia? ourcelia!',
        image: '/assets/ourcelia.png',
        alt: 'mycelia? ourcelia! die-cut sticker',
        width: 672,
        height: 700,
        frame: false,
      },
      {
        id: 'listening-freq',
        title: 'listening freq / growing hertz',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Two die-cut stickers: indigo square with sine wave and spectrum bars; off-white sticker with a waveform-leaf sprout.',
        image: '/assets/listening-freq.png',
        alt: 'listening freq, indigo square sticker with sine wave and spectrum bars',
        width: 750,
        height: 742,
        frame: false,
        gallery: [
          {
            src: '/assets/listening-freq.png',
            alt: 'listening freq, indigo square sticker with sine wave and spectrum bars',
            caption: 'listening freq',
            width: 907,
            height: 898,
          },
          {
            src: '/assets/growing-hertz.png',
            alt: 'growing hertz, off-white sticker with a waveform-leaf sprout',
            caption: 'growing hertz',
            width: 845,
            height: 846,
          },
        ],
      },
      {
        id: 'sky-rider',
        title: 'sky rider',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Indigo ink die-cut sticker: a kid riding a giant moth-owl through clouds.',
        image: '/assets/sky-rider.png',
        alt: 'sky rider, indigo ink die-cut sticker of a kid riding a giant moth-owl through clouds',
        width: 650,
        height: 592,
        frame: false,
      },
      {
        id: 'get-in-loser-rave',
        title: 'get in loser',
        kind: 'work',
        kicker: 'Sticker',
        note: "Indigo glitter die-cut sticker: get in loser we're going to a rave.",
        image: '/assets/get-in-loser-rave.png',
        alt: "get in loser we're going to a rave, indigo glitter die-cut sticker",
        width: 800,
        height: 450,
        frame: false,
      },
      {
        id: 'rob-en-raf-sticker',
        title: 'ROB & RAF',
        kind: 'work',
        kicker: 'Sticker',
        note: 'Die-cut transparent sticker of ROB & RAF.',
        image: '/assets/rob-en-raf-sticker.png',
        alt: 'ROB & RAF die-cut sticker',
        width: 800,
        height: 424,
        frame: false,
      },
      forthcoming(
        'pack-01',
        'Pack 01',
        '01 — open berth',
        'A sticker drop. Peel a pack onto this sheet when it exists.',
      ),
      forthcoming(
        'pack-02',
        'Pack 02',
        '02 — forthcoming',
        'Second berth. Same paper, no frame — drop the pack when it is ready.',
      ),
      forthcoming(
        'pack-03',
        'Pack 03',
        '03 — forthcoming',
        'Third berth. The index will hold the sheet until the stickers board.',
      ),
      forthcoming(
        'canino-camino',
        'canino camino',
        'IT marks the spot',
        'A sticker for the camper van and for the dog — hond / Honda. IT marks the spot.',
      ),
      forthcoming(
        'dancer-in-the-waterfall',
        'dancer in the waterfall',
        'forthcoming',
        'A sticker berth. Drop the dancer when the sheet is ready.',
      ),
      forthcoming(
        'trench-sers',
        'trench sers',
        'forthcoming',
        'A sticker berth. Drop trench sers when the sheet is ready.',
      ),
    ],
  },
]

export const DEFAULT_SECTION_ID: SectionId = 'concepts'
export const DEFAULT_ITEM_ID = 'dynamic-text'

export function getSection(id: string | undefined): Section {
  return SECTIONS.find((section) => section.id === id) ?? SECTIONS[SECTIONS.length - 1]
}

export function getItem(section: Section, itemId: string | undefined): CatalogItem {
  return section.items.find((item) => item.id === itemId) ?? section.items[0]
}

export function appsIn(section: Section): AppItem[] {
  return section.items.filter((item): item is AppItem => item.kind === 'app')
}

export const STICKER_PACK_IDS = [
  'all',
  'food',
  'music',
  'characters',
  'trippy',
  'text',
  'forthcoming',
] as const

export type StickerPackId = (typeof STICKER_PACK_IDS)[number]

export const STICKER_PACKS: { id: StickerPackId; label: string }[] = [
  { id: 'all', label: 'all' },
  { id: 'food', label: 'food' },
  { id: 'music', label: 'music' },
  { id: 'characters', label: 'characters' },
  { id: 'trippy', label: 'trippy' },
  { id: 'text', label: 'text' },
  { id: 'forthcoming', label: 'forthcoming' },
]

/** Pack membership. Order inside a pack follows the stickers section (newest first). */
export const STICKER_PACK_MEMBERS: Record<
  Exclude<StickerPackId, 'all'>,
  readonly string[]
> = {
  food: [
    'lemme-smashburger',
    'lemme-smashburger-stamp',
    'sweet-cheezus',
    'good-lard-stained-glass',
    'heavenly-grease-stained-glass',
    'trinity-stained-glass',
    'good-lard-text',
    'heavenly-grease-text',
    'sweet-cheezus-text',
    'trinity-text',
    'mr-fries',
    'holy-cheezus',
  ],
  music: [
    'iggy-and-i-ride',
    'bionic-dub',
    'atcq',
    'wasnt-me',
    'long-train',
    'discotheque',
    'beesnees',
    'listening-freq',
    'get-in-loser-rave',
  ],
  characters: [
    'iggy-and-i-ride',
    'de-vage-bond',
    'piratata',
    '314rrratata',
    'piratata-notext',
    'peace-among-worlds',
    'nomsayin',
    'kofi',
    'rob-en-raf-sticker',
  ],
  trippy: [
    'psy-frog',
    'hidden-truth',
    'what-the-fractal',
    'lonely-hunter',
    'ourcelia',
    'sky-rider',
  ],
  text: [
    'lemme-smashburger-stamp',
    'good-lard-text',
    'heavenly-grease-text',
    'sweet-cheezus-text',
    'trinity-text',
    'holy-cheezus',
    'get-in-loser-rave',
  ],
  forthcoming: [
    'pack-01',
    'pack-02',
    'pack-03',
    'canino-camino',
    'dancer-in-the-waterfall',
    'trench-sers',
  ],
}

export function stickerPackItems(
  section: Section,
  pack: StickerPackId,
): CatalogItem[] {
  if (pack === 'all') {
    return section.items.filter((item) => item.kind === 'work')
  }
  const members = new Set(STICKER_PACK_MEMBERS[pack])
  return section.items.filter((item) => members.has(item.id))
}

export function packContainingSticker(
  item: CatalogItem,
  current: StickerPackId,
  section: Section,
): StickerPackId {
  if (stickerPackItems(section, current).some((entry) => entry.id === item.id)) {
    return current
  }
  return item.kind === 'placeholder' ? 'forthcoming' : 'all'
}
