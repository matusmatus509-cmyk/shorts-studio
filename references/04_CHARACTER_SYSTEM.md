# 04 · Unlimited Modular Character System (Zero Recycled Casts)

The user loves the expressive 2D-cutout / stick-limb / white-ball-head character style, **but hates seeing the same 13 characters repeated across videos**.

Our upgraded engine replaces the hardcoded 13-character 1930s list with a **dynamic character registry (`registerCast`)** plus expanded modern, everyday, and story-specific traits.

---

## 1. How Custom Casts Work (`cast.ts`)

Every video defines its own `cast.ts` file and calls `registerCast(...)` at module load time. You can create **unlimited characters per video** with any string ID (`'hero'`, `'boss'`, `'burglar'`, `'dad'`, `'mom'`, `'daughter'`, `'cop'`, `'coworker_ken'`, `'scientist'`, etc.).

```ts
import { registerCast, type CustomCharDef } from '../../engine/chars/registry';

export const CAST: Record<string, CustomCharDef> = {
  hero: {
    look: {
      skin: '#f7e4d2',
      hair: '#1e1b24',
      hairStyle: 'part',
      outfit: 'shirt_tie',
      main: '#4a8fe7',       // crisp modern blue dress shirt
      second: '#e8f0fa',     // collar / badge
      accent: '#233b6e',     // tie
      lanyard: true,         // office ID badge!
      shoe: '#26222a',
    },
    shape: { w: 1.01, h: 0.99, jaw: 0.02, sq: 2.1, sk: 0.01, lean: 0.01, tilt: 0 },
  },
  boss: {
    look: {
      skin: '#f4dcc6',
      hair: '#787d8a',       // graying executive hair
      hairStyle: 'slick',
      outfit: 'suit',
      main: '#242c44',       // navy suit
      second: '#f8f6f2',     // white shirt
      accent: '#d62828',     // power red tie
      pants: '#1c2236',
      wide: 1.12,            // slightly broader authoritative torso
      shoe: '#1a1820',
    },
    shape: { w: 1.05, h: 0.96, jaw: 0.12, sq: 2.35, sk: 0.02, lean: 0.015, tilt: 0 },
  },
  burglar: {
    look: {
      skin: '#f0d2b6',
      hair: '#1a1a22',
      hairStyle: 'bald',
      hat: 'beanie',
      hatCol: '#242630',
      hatBand: '#3f4456',
      mask: 'ski',           // black ski mask with eye/mouth cutout!
      outfit: 'hoodie',
      main: '#1f222e',
      second: '#2e3242',
      accent: '#e0a82e',     // gold belt buckle
      belt: true,
      shoe: '#18181f',
    },
    shape: { w: 1.0, h: 1.0, jaw: 0.0, sq: 2.15, sk: -0.02, lean: -0.015, tilt: -0.06 },
  },
};

registerCast(CAST);
```

---

## 2. Expanded Visual Traits (Modern + Historical + Stylized)

When designing a video's cast, mix & match from these traits so **every character reads in 0.2 seconds** even in a wide shot:

### Outfits (`outfit`)
- **Modern / Everyday**: `tshirt`, `hoodie`, `shirt_tie` (with optional `lanyard: true` ID badge), `sweater`, `jacket`, `labcoat`, `uniform` (police/security/delivery with badge), `suit`, `dress`, `overalls`, `vest`, `kid`
- **Accessories**: `apron`, `lanyard`, `belt`, `badge`, `glasses` (`'round' | 'square' | 'shades' | true`), `mustache`, `beard`, `blush`, `mask` (`'ski' | 'medical'`), `headlamp` (glowing headlamp strap for night/burglar/miner!)

### Hairstyles (`hairStyle`)
- `part` (neat side part), `slick` (swept back), `messy` (stressed/woke up spikes!), `spiky`, `bob`, `bun` (top bun with hairstick option), `ponytail`, `wave`, `kid`, `bald`, `buzz`

### Hats (`hat`)
- `cap` (baseball cap), `beanie`, `police` (peaked officer cap with gold star), `hardhat`, `chef`, `fedora`, `cloche`, `boater`, `crown`, `none`

### Silhouette & Proportions (`shape` & `look`)
Never give two main characters the same silhouette! Vary:
- **Height (`scale`)**: kids `0.62–0.70`, average adult `0.96–1.02`, tall/imposing `1.08–1.15`
- **Torso width (`wide`)**: slim `0.88`, normal `1.0`, broad/boss/strong `1.12–1.20`
- **Head shape (`w`, `h`, `jaw`, `sq`)**: round egg (`sq: 2.0, jaw: -0.04`), classic ball (`sq: 2.15, jaw: 0.02`), square jaw (`sq: 2.4, jaw: 0.12`)
- **Color separation**: Every character in the same scene must have a **distinct torso color** that contrasts with the room's walls! (Example: teal shirt dad + pink shirt mom + yellow shirt kid against warm cream living room walls; blue shirt worker + dark navy boss against mint-green storage room walls.)

---

## 3. Expressive Face & Acting Rules
- **Exaggerated readable expressions**: Use `expr` transitions on exact beats (`neutral` → `smile` → `smug` → `grin` → `shock` → `worried` → `angry` → `tired` → `squint`).
- **Dynamic state changes**: A character's look can evolve during the video! Register variants like `'dad_fresh'` vs `'dad_stressed'` (messy hair + dark eye bags + sweat drops) or `'burglar_masked'` vs `'burglar_unmasked'` (beanie + smug smile) to sell the comedic escalation!
- **Non-human sidekicks (Pets & Mascots)**: For pets (e.g. a grumpy orange tabby cat watching the couch move, a lucky waving Maneki-neko cat on an office desk, a pigeon on a skyscraper ledge), build a simple stylized 2D-plane or low-poly 3D rig with matching dark ink outlines and expressive eyes!

---

## 4. Rick's Clips face and body rules (see `12` §2-3)
- A lone character stands dead centre in the 9:16 frame. A second character is half cropped at an edge. Crowds are a row of small heads cropped along the bottom edge.
- The face is a wide ball (face height about 0.77 of its width). Expression comes from brows and mouth, eyes stay simple. Change the expression on the spoken word. Blink always.
- Clothes and beards wrap around the body so trims slide when it turns. A hero accessory (crown, badge, coin) gets a light sweep when on screen.
- Every prop a hand touches is its own 3D object, so the hand has something to close on.
