// Helpers shared by the templates.

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// "2026-12-01" → "01 DEC 2026"
export function formatDate(iso) {
  const [y, m, d] = iso.split('-');
  return `${d} ${MONTHS[Number(m) - 1] ?? ''} ${y}`;
}

// "2026-12-01" + 13 days → "14 DEC 26" (short form for date stamps)
export function stampDate(iso, addDays) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + addDays));
  return `${String(t.getUTCDate()).padStart(2, '0')} ${MONTHS[t.getUTCMonth()]} ${String(t.getUTCFullYear()).slice(2)}`;
}

export const pad2 = (n) => String(n).padStart(2, '0');

// Accent colours. Every template offers the same set of names, each mapped to
// its own palette, so switching templates keeps the "vibe" the user picked.
export const ACCENT_IDS = ['pink', 'mint', 'sky', 'butter', 'lilac', 'ink'];
export const ACCENT_LABELS = { pink: 'Pink', mint: 'Mint', sky: 'Sky', butter: 'Butter', lilac: 'Lilac', ink: 'Ink' };
export const accentOf = (template, id) => template.accents[id] ?? template.accents[ACCENT_IDS[0]];

// Split lists into `cols` groups, keeping their order, so the tallest column is
// as short as possible. Height is estimated in lines (header + items + gap).
// Small inputs (≤6 lists, ≤6 columns), so trying every split is instant.
export function splitColumns(cats, cols) {
  const weight = (c) => c.items.length + 2;
  let best = null;
  const trySplits = (start, left, groups) => {
    if (left === 1) {
      const all = [...groups, cats.slice(start)];
      if (all.some((g) => !g.length)) return;
      const tallest = Math.max(...all.map((g) => g.reduce((n, c) => n + weight(c), 0)));
      // On a tie the later split wins, which keeps more lists in the left
      // columns (reads more naturally than a short first column).
      if (!best || tallest <= best.tallest) best = { tallest, all };
      return;
    }
    for (let end = start + 1; end < cats.length; end++) trySplits(end, left - 1, [...groups, cats.slice(start, end)]);
  };
  trySplits(0, cols, []);
  return best ? best.all : [cats];
}

// Column layouts the fit logic may try, fewest first. More columns only help
// when there are enough lists to spread out (at most one column per list).
export function columnLayouts(size, data, limits = {}) {
  const maxCols = { story: 2, portrait: 3, square: 3, landscape: 6, ...limits }[size.key] ?? 2;
  const n = Math.max(1, Math.min(maxCols, data.categories.length));
  return Array.from({ length: n }, (_, i) => ({ columns: i + 1 }));
}

// Lists get a fallback title so "LIST 4" stays "LIST 4" whichever column it lands in.
export const titled = (categories) => categories.map((c, i) => ({ ...c, title: c.title || `List ${i + 1}` }));

// Count elements whose text is cut off with "…" (wider than their box).
// Width only: fonts with tall letters can report a taller scroll height
// without anything being cut.
export function countCut(card, selector) {
  let n = 0;
  for (const el of card.querySelectorAll(selector)) if (el.scrollWidth > el.clientWidth + 1) n++;
  return n;
}
