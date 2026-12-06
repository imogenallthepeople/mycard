# Notes & reminders

Running notes for the project. The full spec lives in [list-generator-plan.md](list-generator-plan.md).

## To change later
- [ ] **Tool name.** "my.card" is a placeholder (decided 2026-12-01). It appears in the card title, the footer and the page header. Keep it in one place (`src/brand.js` once M2 exists) so renaming is a one-line change.

## Decisions made
- **2026-12-01:** Name for now: **my.card**.
- **2026-12-01:** Receipt font: **JetBrains Mono** (self-hosted in `public/fonts`). Library card: **Courier Prime** (OFL) + **Special Elite** (Apache 2.0). Terminal: JetBrains Mono. Ticket stub: **Abril Fatface** + **Oswald**. Mixtape: **Permanent Marker** + **Caveat**. Licences are next to the font files.
- **2026-12-01:** Editor must stay compact. People list a lot (books, movies, websites, games, music…), so the item-entry UI shouldn't turn into a long scroll.

- **2026-12-01:** Editor uses **tabs**: one category on screen at a time, slim item rows, and one "add item" box (Enter adds; pasting several lines adds each line).

- **2026-12-01:** **Subtitle and footer are editable.** Defaults are "TASTE RECEIPT" and "THANK YOU, COME AGAIN" (set per template in `defaults`). Clearing a field hides that line; ↺ restores the default. The bottom "small print" line (default "MADE WITH my.card") is editable the same way.
- **2026-12-01:** **Category icons.** 24 original solid icons in `src/icons.js`. Auto-picked from the category name (first matching word wins), or chosen manually / turned off from the picker beside the category name. Requested ones: Albums → CD, Artists → singer with ponytail and mic, Songs → beamed eighth notes, Movies → film projector, Games → controller. Added later: Hero → caped figure, hands on hips (25 icons total).

## Progress
- [x] M1: skeleton + editor (reworked into tabs)
- [x] M2: receipt template at Story size + PNG download (tested in headless Chrome: 1080×1920, fonts embedded, matches preview)
- [x] M3: all four sizes + fit logic. For each column layout (1–2, or up to 3 on Landscape) the preview finds the biggest text that fits, and keeps the fewest columns that still give text ≥ 20px. If nothing fits even at 14px it shows a warning. Tested: a full 6 × 10 list fits on Story and Portrait, and warns on Square and Landscape; nothing clips silently.
- [x] Fit follow-up (2026-12-01): **every list now fits every size**, so no extra limits were needed. Changes: wide cards (Landscape, or 3+ columns) use a compact header/footer (name left, customer/date right; totals, footer and small print on one line); up to 6 columns on Landscape, 3 on Square/Portrait, 2 on Story; the layout is chosen by a score (+1 per item cut off with "…", +3 per px of text below 20px), lowest wins, ties go to fewer columns. Download is blocked whenever the warning shows. Stress-tested with every field at max length (6 × 10 × 60 chars) on all four sizes: all fit.
- [x] M4: seed features (`src/seed.js`). The list (category names + items, in order, lowercased/trimmed) is hashed with cyrb53; that seed drives the ORDER number (`#2137-1859`), the barcode bars and its 12 digits. Name, date and card text don't affect it, so identical lists get identical codes. Receipt stats: lists, longest title (chars), top first letter, items. Wide/short cards put the barcode in the header. Tested: same list → same codes (also across reloads and edit-then-undo), case/spacing ignored, 20,000 different lists → 20,000 different IDs; worst case still fits every size.
- [x] Follow-up (2026-12-01): **stats trimmed** to LISTS and ITEMS (longest title and top letter switched off; `statsFor()` still computes them if we want them back). **Barcode moved** out of the side-by-side header (it overlapped the subtitle on Portrait) into the middle of the side-by-side footer: stats | barcode | footer + small print.
- [x] **"Grow to fit" height mode** (2026-12-01, `state.grow`). Fixed height / Grow to fit switch under the size picker. In grow mode the card keeps the chosen width, text never goes below 22px (`fontSize.grow`), and the card gets taller instead. Fixed and taller layouts are scored together: +1 per item cut off, +4 per extra preset-height of length, so it only goes long when that saves cut-offs. Realistic 6 × 10 list: Story/Portrait/Square → 1 column, ~1080 × 3000; Landscape → 2 columns, 1600 × 1550. Preview scrolls for long cards; a note under it shows the real export size.
- [x] M5 (2026-12-01): **Library card** and **Terminal** templates, template picker with live mini thumbnails, six colour presets.
  - Library card: manila card, Courier Prime text on ruled lines (every row is a whole number of lines so text sits on the rules), Special Elite for the brand/borrower/date, red rubber-stamped due dates (angle, nudge and ink strength from the list's seed), made-up shelf marks per section. Items wrap to 2 lines; on very full cards it falls back to 1 line. Max 3 columns (each column carries its own number + date-due columns).
  - Terminal: window with traffic-light dots, `$ ls ~/favourites/<list>` per list with icon + count as a right-hand prompt, panes for multiple columns, `count` stats, footer as a `#` comment, cursor block, status bar with the small print.
  - Colours: every template offers the same six names (Pink, Mint, Sky, Butter, Lilac, Ink) mapped to its own palette, so switching template keeps the colour.
  - Default subtitle/footer/small print are per template (terminal ones are lowercase); custom text carries across templates.
  - Tested all 3 templates × 4 sizes with a realistic and a worst-case full list: everything fits. Grow to fit works for all three.
- [x] Extras (2026-12-01):
  - **Import .txt / Export .txt / Clear all** buttons under the editor (`src/data-actions.js`). The .txt format (`src/text-format.js`) is human-editable: `key: value` settings, `## List name [icon: cd]`, `- item`. Custom subtitle/footer/small print only appear when changed (empty value = hidden). Import accepts numbered/bulleted/plain lines, ignores `#` comments, and reports anything over the limits it left out. Clear all keeps the template, size and colour. Clear and Import both show an **Undo** link. Tested: export → import round-trips exactly.
  - **Ticket stub** template (`src/templates/ticket/`): vintage theatre ticket in Abril Fatface + Oswald (both OFL), card-stock colours, double printed frame, lists as "Act I, Act II…", cut-out corners, perforated tear line with notches, stub with "Admit One", red serial number (the list's ID), row/seat (from the seed). Stub sits at the bottom, or on the right on Landscape. Up to 4 columns on Landscape. Fits all sizes with realistic and worst-case lists.
  - Ticket backgrounds are deep shades of each card colour (pink → wine, mint → forest, sky → navy, butter → bronze, lilac → violet) so the ticket stands out (changed 2026-12-01 at the user's request). Template thumbnails now scale to their box, so the picker fits any number of templates.
  - Fix: the shared "is this text cut off?" check also compared heights, which made every Oswald line look cut off. It now checks width only (Library card keeps its own two-line check).
- [x] M6 (2026-12-02): sharing.
  - **Copy link**: the whole list (incl. template, size, colour, texts, date) goes in the URL hash (`#z=…`, deflate-compressed with the browser's built-in CompressionStream, so no lz-string dependency; `#d=…` uncompressed fallback). The hash is never sent to a server. A realistic 6 × 10 list → ~1,100-character link. If the clipboard is blocked, the link is shown in a box to copy by hand.
  - **Opening a link** loads the list (always through `sanitize()`), removes the hash from the address bar (so a reload doesn't undo later edits), and shows a banner at the top. If the visitor already had a different list, the banner has **Undo**. Damaged links show an error and leave the current list alone.
  - **Share image** (Web Share API with the PNG): shown only where the browser can share files. The image is prepared in the background 1.5 s after the last change, so a tap opens the share sheet immediately (Safari refuses if the tap was too long ago); if it still refuses, it says "tap Share again". Download and Share now reuse the same rendered image.
  - Code: `src/link.js` (encode/decode), `src/export.js` (share helpers), `src/main.js` (buttons, opening links).
  - Also fixed: preview height now allows for the page header (Download/Share/Copy link were below the fold on a laptop screen); phone layout no longer overflows sideways; a stray "false" after the "Saved as a .txt file" message.
- [x] **Mixtape** template (2026-12-02, `src/templates/mixtape/`): coloured cassette drawn in SVG with a hand-lettered label (title = subtitle, "a mix by <name>", side A, tape length C46/C60/C90/C120 from the number of items), reels showing how much has played (from the seed), slightly tilted. Below it a tracklist insert held on with masking tape: spine line (title · name · date), each list a side (A–F) on coloured ruled lines, each handwritten line slightly crooked (from the seed). Landscape puts the cassette on the left. Fonts: Permanent Marker (Apache 2.0) + Caveat (OFL). Inspired by a user-supplied photo of someone else's mixtape; the design is our own. Fits all sizes with realistic and worst-case lists. Template picker now fits any number of templates in one row.
- [ ] **iPhone Safari test still to do.** Share and clipboard only work on https pages, so this needs either a deployed copy (hosting decision) or https on the dev server (`@vitejs/plugin-basic-ssl`, a new dev dependency: ask first). Over plain http on the local network the app works but the Share button is hidden.
- [ ] M7: polish, mobile, accessibility, README.
- Not done yet (on purpose): the "generated title" (e.g. "The Melancholic Cinephile"). It's only used by the tarot/trading-card templates in the backlog, so it'll be built with those.

## Things to check later
- **Decided 2026-12-01:** Download is blocked while the "too much" warning shows.
- [ ] Layout scoring trade-off: a realistic full 6 × 10 list on Square now uses 2 columns at 14px with nothing cut off, rather than 3 columns at 18px with ~26 items cut off. Tunable via `SMALL_TEXT_PENALTY` in `src/preview.js`.
- [ ] Square with a full 6 × 10 list fits at 20px in 3 columns, but long items get cut off with "…" (about half of them in a realistic list). Options if it bothers people: let items wrap to two lines on wide layouts, or suggest Story/Landscape.
- [ ] Lessons: CSS multi-column and CSS `round()` both misbehaved (hidden overflow column / not carried into the export). The receipt now splits columns and counts separator characters in JS. Prefer explicit layout over clever CSS in templates.
- [ ] Test PNG download on iPhone Safari (export renders twice to work around Safari dropping fonts on the first pass).
- [ ] With 6 categories (and now icons) the tab row scrolls sideways. Fine for now; revisit on mobile (M7), e.g. icon-only tabs when space is tight.
- [ ] Icon keywords are English only. Add more words as real category names come in (`keywords` in `src/icons.js`).
- [ ] Very long items get cut off with "…" on the receipt (by design for this template).

- [ ] Grow to fit still cuts very long items with "…" (same as fixed). Since height isn't a constraint there, letting items wrap to two lines in grow mode would be a natural next step.

- [ ] Terminal with a full 6 × 10 list on Story picks 1 column at 15px (2 panes would cut off lots of items). Same trade-off as the receipt's scoring; tune via `SMALL_TEXT_PENALTY` if it reads too small.
- [ ] Template thumbnails use a fixed sample list (not the user's), so they don't re-render on every keystroke.

## Hosting / going public (noted 2026-12-02)
- Code is on GitHub at `imogenallthepeople/mycard` (public, for Pages). The account was renamed on 2026-12-07 to keep the real name off it; same account and repo. Commits use GitHub's no-reply address `214010441+imogenallthepeople@users.noreply.github.com` (set for this project only, in `.git/config`).
- Not decided yet: GitHub Pages needs a **public** repo (free plan); Netlify / Vercel / Cloudflare Pages work with a private one.
- 2026-12-07: the user published a public copy on GitHub Pages at `imogenallthepeople.github.io/mycard/`. At first it showed a blank app: Pages was serving the *source* `index.html` (which loads `/src/main.js`, only valid under the Vite dev server), and root-absolute paths miss the `/mycard/` folder. Fixes:
  - `vite.config.js` sets `base: './'`, so built paths are relative and work from any folder.
  - `.github/workflows/deploy.yml` builds with `npm run build` and publishes `dist/` on every push to `main`. Needs Settings → Pages → Source: **GitHub Actions** (once, per repo).
- The user shares it widely (Twitter, Facebook…), so the account has no real name and no personal email. Instead of a separate account, they renamed the existing one.
  - 2026-12-07: history rewritten (force push) so every commit, and every version of this file, uses the new name only.
  - Also check the notes/plan files for anything personal before making anything public.

## Open questions (from the plan, still to decide)
- Preset category chips ("Albums", "Movies", "Books", "Games", "Places")?
- "Randomise template" button?
- Hosting: GitHub Pages for now (see above).
