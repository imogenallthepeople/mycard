// Everything "random" on a card comes from a seed made from the list itself,
// so the same list always produces the same barcode, ID and so on.
//
// Only the lists count (category names + items, in order). The handle, date and
// card text don't, so two people with identical lists get identical codes.

// cyrb53: small, fast, well-distributed 53-bit string hash (public domain).
export function cyrb53(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

// Lowercase, trim, collapse spaces; empty items are already gone in renderable().
export function normalise(categories) {
  const clean = (s) => s.toLowerCase().trim().replace(/\s+/g, ' ');
  return categories.map((c) => [clean(c.title), ...c.items.map(clean)].join('\n')).join('\n\n');
}

export const seedFor = (categories) => cyrb53(normalise(categories));

// mulberry32: tiny seeded PRNG. Returns a function giving floats in [0, 1).
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// "#4F2A-91C3": 8 hex digits from the seed.
export function idFor(seed) {
  const hex = (seed % 4294967296).toString(16).toUpperCase().padStart(8, '0');
  return `#${hex.slice(0, 4)}-${hex.slice(4)}`;
}

// Decorative barcode: guard bars, then bar/space pairs whose widths (1–4 units)
// come from the seed, then guard bars. Returns bars as [x, width] in units,
// the total width in units, and 12 digits to print underneath.
export function barcodeFor(seed, pairs = 34) {
  const rand = rng(Math.floor(seed / 4294967296) ^ (seed >>> 0));
  const bars = [];
  let x = 0;
  const bar = (w) => {
    bars.push([x, w]);
    x += w;
  };
  const gap = (w) => (x += w);

  bar(1); gap(1); bar(1); gap(1); // start guard
  for (let i = 0; i < pairs; i++) {
    bar(1 + Math.floor(rand() * 4));
    gap(1 + Math.floor(rand() * 3));
  }
  bar(1); gap(1); bar(1); // end guard

  const digits = Array.from({ length: 12 }, () => Math.floor(rand() * 10)).join('');
  return { bars, width: x, digits: `${digits[0]} ${digits.slice(1, 6)} ${digits.slice(6, 11)} ${digits[11]}` };
}

// Fun stats templates can pick from.
export function statsFor(categories) {
  const items = categories.flatMap((c) => c.items);
  let longest = '';
  for (const i of items) if ([...i].length > [...longest].length) longest = i;

  // Most common first letter (or digit) across all items; ties go alphabetically.
  const counts = new Map();
  for (const i of items) {
    const m = i.match(/[\p{L}\p{N}]/u);
    if (!m) continue;
    const ch = m[0].toLocaleUpperCase();
    counts.set(ch, (counts.get(ch) || 0) + 1);
  }
  let topLetter = null;
  for (const [ch, n] of [...counts].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (!topLetter || n > topLetter.count) topLetter = { letter: ch, count: n };
  }

  return {
    lists: categories.length,
    items: items.length,
    longest: { text: longest, length: [...longest].length },
    topLetter, // { letter, count } or null
  };
}

// SVG element for a barcode (scales to whatever box CSS gives it).
export function barcodeSvg(code, className = 'barcode') {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('viewBox', `0 0 ${code.width} 10`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('aria-hidden', 'true');
  for (const [x, w] of code.bars) {
    const r = document.createElementNS(ns, 'rect');
    r.setAttribute('x', x);
    r.setAttribute('width', w);
    r.setAttribute('height', 10);
    r.setAttribute('fill', 'currentColor');
    svg.append(r);
  }
  return svg;
}
