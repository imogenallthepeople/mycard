# List Card Generator — Project Plan

A small web tool where someone names their own categories, types up to 10 favourites in each, picks a visual template and an output size, and downloads a shareable image (like a "receipt" of their taste).

This document is the spec and build plan. Build it in the order of the milestones at the bottom, and check in with me after each milestone before moving on.

---

## 1. Goals and non-goals

**Goals**
- Dead simple input: category name + up to 10 items, repeatable for several categories.
- Several visual templates that all render from the same data.
- Several output sizes (portrait, square, landscape) where the layout adapts, not just stretches.
- One-click PNG download, and native share sheet on mobile.
- Runs entirely in the browser. No backend, no accounts, no database.

**Non-goals (for now)**
- User accounts or saved history on a server.
- Fetching album art, posters or book covers from APIs.
- Video export (possible later for a "credits" template).

---

## 2. Tech stack

- **Vite + vanilla JavaScript** (no framework). Keep it small and readable.
- **HTML + CSS** for the card layouts. Each template is a CSS-styled DOM block.
- **`html-to-image`** (npm) to export the card element to PNG at exact pixel sizes.
- **Fonts:** free, self-hosted font files in `/public/fonts` (e.g. JetBrains Mono, IBM Plex Mono, Courier Prime, a handwriting font like Caveat). Self-hosting matters: `html-to-image` must be able to embed the fonts, and export must wait until fonts are loaded (`document.fonts.ready`).
- No other dependencies unless clearly needed. Ask before adding one.

---

## 3. User flow

1. **Edit screen**
   - Optional "name / handle" field (shown on the card as customer, owner, passenger, etc.).
   - A list of category blocks. Each block has:
     - Category name (free text, e.g. "Albums", "Comfort films", "Things I'd save in a fire").
     - Up to 10 item fields. Start with 5 visible and an "add item" button up to 10.
     - Remove-category button, and drag or up/down buttons to reorder categories.
   - "Add category" button (cap at 6 categories).
   - Empty items are ignored when rendering.
2. **Style screen** (can be the same page, side panel on desktop and stacked on mobile)
   - Template picker: thumbnails of each template.
   - Size picker: Story, Square, Portrait post, Landscape.
   - Colour / background accent picker (a few presets per template).
   - Live preview of the card, scaled down to fit the screen.
3. **Export**
   - "Download PNG" renders at the real size (e.g. 1080×1920) and saves it.
   - "Share" uses the Web Share API with the PNG file when available (iPhone Safari supports this), otherwise falls back to download.
   - "Copy link" puts the current list into a shareable URL (see section 7).

---

## 4. Data model

One plain object drives everything. Templates only read it.

```
{
  name: "mousey41",
  date: "2026-12-01",
  categories: [
    { title: "Albums", items: ["Heaven Knows - PinkPantheress", "..."] },
    { title: "Movies", items: ["Aftersun", "..."] }
  ],
  template: "receipt",
  size: "story",
  accent: "pink"
}
```

**Limits and validation**
- Categories: 1 to 6.
- Items per category: up to 10.
- Category title: max ~30 characters.
- Item text: max ~60 characters.
- Name: max ~20 characters.
- Trim whitespace and drop empty items before rendering.

Save the current state to `localStorage` on every change (wrapped in try/catch) so a refresh doesn't lose work.

---

## 5. Output sizes

| Key        | Pixels      | Ratio | Use                         | Layout                     |
|------------|-------------|-------|-----------------------------|----------------------------|
| `story`    | 1080 × 1920 | 9:16  | Instagram/WhatsApp stories  | Single column, stacked     |
| `portrait` | 1080 × 1350 | 4:5   | Instagram feed              | Single column, tighter     |
| `square`   | 1080 × 1080 | 1:1   | Feed posts                  | Two columns if > 2 categories |
| `landscape`| 1600 × 900  | 16:9  | X, Discord, link previews   | 2–3 columns side by side   |

**Layout rules**
- The card is built at its real pixel size in a hidden/offscreen container, and the on-screen preview is the same element scaled with CSS `transform: scale()`. This keeps preview and export identical.
- If content overflows the card, shrink the font size step by step down to a minimum. If it still doesn't fit, switch to more columns. If it still doesn't fit, show a clear warning ("Too much for this size — try Story or remove a category") instead of silently clipping.
- Long item text: wrap to a second line by default. Templates that need the strict one-line look (receipt, terminal) may truncate with "…" instead. Make this a per-template setting.

---

## 6. Templates

Each template is a module that exports:
- `id`, `label`, a thumbnail
- `render(data, size)` → returns a DOM element (or HTML string)
- its own CSS file
- `wrapMode`: `"wrap"` or `"truncate"`
- labels it uses for flavour text (e.g. what to call the name field)

All templates are **original designs**. Don't copy the branding, wordmark or exact layout of existing sites (e.g. tennies.top). Use our own title text, such as the tool's name.

**Version 1 templates (build these first)**
1. **Receipt** — white paper strip with zig-zag top and bottom edges, monospace caps, `====` and `----` separators, numbered items, a "TOTAL" section with stats, a decorative barcode, and a footer line.
2. **Library card** — yellowed index card, typewriter font, ruled lines, each item gets a stamped "due date" in a red rubber-stamp style, slightly rotated.
3. **Terminal** — dark window with three traffic-light dots, prompt lines like `$ ls ~/favourites/albums`, items printed as the output, blinking-cursor block at the end (static in the PNG).

**Later templates (backlog)**
- Boarding pass / ticket stub (categories as "gates", tear-off stub)
- Cassette J-card (categories as Side A / Side B)
- Restaurant menu (categories as courses, dotted leader lines)
- Nutrition facts label (items as ingredients, made-up % daily values)
- Report card (categories as subjects)
- Tarot / trading card (with a generated title)
- Newspaper classifieds
- Notebook page / sticky notes (handwriting font)

---

## 7. "Generator" features

**Deterministic hash**
- Normalise the list (lowercase, trimmed, joined) and run a small string hash (e.g. cyrb53 or FNV-1a) on it.
- Use that number as a seed for everything "random" below, so the same list always gives the same card.

**From the seed**
- **Barcode:** an SVG of bars whose widths come from the seed bits. Decorative only, doesn't need to scan.
- **ID number:** e.g. `#4F2A-91C3`, shown as order number, ticket number or card number depending on the template.
- **Generated title (for tarot/trading card later):** pick from small word lists, e.g. "The [adjective] [noun]" → "The Melancholic Cinephile".

**Stats** (templates choose which to show)
- Number of lists
- Total items
- Longest title
- Most common first letter

**Shareable link**
- Serialise the data object to JSON, base64url-encode it, and put it in the URL **hash** (`#d=...`) so it never gets sent to a server.
- On page load, if a hash exists, load that list into the editor.
- If the encoded string gets very long, consider `lz-string` compression (ask first).

---

## 8. Suggested file structure

```
/
├─ index.html
├─ package.json
├─ public/
│  └─ fonts/
├─ src/
│  ├─ main.js            # app start, wires everything together
│  ├─ state.js           # data object, validation, localStorage, URL hash
│  ├─ editor.js          # category/item form UI
│  ├─ preview.js         # builds card at real size, scales for preview, fit/overflow logic
│  ├─ export.js          # html-to-image PNG, Web Share, download fallback
│  ├─ seed.js            # hash, barcode, ID, generated titles, stats
│  ├─ sizes.js           # size presets table
│  ├─ styles/
│  │  └─ app.css         # editor/page UI styles
│  └─ templates/
│     ├─ index.js        # template registry
│     ├─ receipt/        # receipt.js + receipt.css
│     ├─ library-card/
│     └─ terminal/
└─ README.md
```

---

## 9. Milestones

**M1 — Skeleton and editor**
- Vite project set up, editor form working (add/remove categories, up to 10 items each, limits enforced).
- State saved to localStorage.
- Done when: I can type 3 categories of items, refresh, and they're still there.

**M2 — Receipt template + one size**
- Receipt template rendering at Story size, with live scaled preview.
- Download PNG works at exactly 1080×1920 with correct fonts.
- Done when: the downloaded PNG looks identical to the preview.

**M3 — All sizes + fit logic**
- Square, Portrait post and Landscape sizes.
- Multi-column layout and font-shrink overflow handling, with the warning message.
- Done when: a full 6 × 10 list either fits or shows the warning in every size, never clips silently.

**M4 — Seed features**
- Hash, barcode, ID, stats on the receipt.
- Done when: the same list always produces the same barcode and ID.

**M5 — More templates**
- Library card and Terminal.
- Template picker with thumbnails, accent colour presets.

**M6 — Sharing**
- Shareable URL hash, Web Share API on mobile, "copy link" button.
- Test on iPhone Safari and desktop Chrome.

**M7 — Polish**
- Mobile layout, keyboard friendliness (Enter moves to next item field), basic accessibility labels, README.

---

## 10. Things to watch out for

- **Fonts in exports:** wait for `document.fonts.ready` before exporting, and self-host fonts so they get embedded. Missing fonts are the most common html-to-image bug.
- **Pixel ratio:** export at `pixelRatio: 1` with the card already at real size, otherwise retina screens double the dimensions.
- **iOS Safari:** test download and share there specifically. Sharing a `File` via `navigator.share` is the most reliable way to get the image into Photos.
- **Emoji and non-Latin text:** people may type emoji or Hindi/other scripts. Make sure font fallbacks exist so nothing renders as empty boxes.
- **No silent clipping:** overflow must always either fit or warn.

---

## 11. Open questions (ask me when you reach them)

- Name for the tool (used as the card title/footer).
- Whether categories should have optional preset suggestions ("Albums", "Movies", "Books", "Games", "Places") as quick-add chips.
- Whether to add a "randomise template" button.
- Where to host it (Netlify, Vercel, GitHub Pages).
