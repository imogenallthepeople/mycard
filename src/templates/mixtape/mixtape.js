import './mixtape.css';
import { h } from '../../dom.js';
import { BRAND } from '../../brand.js';
import { iconSvg } from '../../icons.js';
import { seedFor, idFor, rng, statsFor } from '../../seed.js';
import { formatDate, splitColumns, columnLayouts, titled, countCut, accentOf } from '../shared.js';

// A handmade mixtape: a coloured cassette with a hand-lettered label, and the
// tracklist insert (J-card) below it, held on with masking tape. Each list is a
// "side" (A, B, C…) written on ruled lines. Landscape puts the cassette on the
// left and the insert on the right.
//
// Like the library card, every row of the tracklist is exactly one ruled line
// (--lh) tall, so the handwriting sits on the printed lines.

// canvas: the desk; shell: cassette plastic; ink: stripes, rules and side badges.
const ACCENTS = {
  pink: { canvas: '#f6dbe4', shell: '#ee9fbb', ink: '#d6336c' },
  mint: { canvas: '#d8efe2', shell: '#93d4b3', ink: '#1d9a62' },
  sky: { canvas: '#d9e7f6', shell: '#a0c4ee', ink: '#2b6cd4' },
  butter: { canvas: '#f6ecc4', shell: '#f3cf6a', ink: '#e0761b' },
  lilac: { canvas: '#e5dcf5', shell: '#bda9ea', ink: '#7448d6' },
  ink: { canvas: '#24222a', shell: '#3b3742', ink: '#ef4b4b' },
};
for (const a of Object.values(ACCENTS)) a.swatch = [a.shell, a.ink];

const SIDES = 'ABCDEFGH';
const TAPES = [46, 60, 90, 120]; // standard cassette lengths in minutes

const rgba = (hex, alpha) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};

// The cassette shell, drawn in SVG (1000 × 636, the proportions of a real tape).
// Text on the label is HTML laid over it (see .mx-label-* in mixtape.css).
function cassetteSvg(accent, leftReel, rightReel) {
  const ns = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, ...kids) => {
    const node = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    node.append(...kids);
    return node;
  };
  const screw = (x, y) =>
    el('g', {}, el('circle', { cx: x, cy: y, r: 13, fill: 'rgba(0,0,0,0.16)' }), el('path', { d: `M${x - 7} ${y}h14M${x} ${y - 7}v14`, stroke: 'rgba(0,0,0,0.3)', 'stroke-width': 3 }));
  // Reel: brown tape pack, white hub with six teeth.
  const reel = (cx, r) =>
    el(
      'g',
      {},
      el('circle', { cx, cy: 320, r, fill: '#6a4636' }),
      el('circle', { cx, cy: 320, r: 30, fill: '#f6f3ec' }),
      el('circle', { cx, cy: 320, r: 15, fill: '#2b2522' }),
      ...Array.from({ length: 6 }, (_, i) =>
        el('rect', { x: cx - 3.5, y: 320 - 15 - 9, width: 7, height: 10, fill: '#f6f3ec', transform: `rotate(${i * 60} ${cx} 320)` })
      )
    );

  return el(
    'svg',
    { viewBox: '0 0 1000 636', class: 'mx-shell', 'aria-hidden': 'true' },
    el('rect', { x: 4, y: 4, width: 992, height: 628, rx: 40, fill: accent.shell, stroke: 'rgba(0,0,0,0.25)', 'stroke-width': 4 }),
    el('rect', { x: 16, y: 16, width: 968, height: 604, rx: 32, fill: 'none', stroke: 'rgba(255,255,255,0.35)', 'stroke-width': 3 }),
    screw(42, 42), screw(958, 42), screw(42, 594), screw(958, 594),
    // Paper label with two writing lines and two colour stripes around the window.
    el('rect', { x: 70, y: 46, width: 860, height: 424, rx: 16, fill: '#fffaf0' }),
    el('path', { d: 'M110 136H890M110 196H890', stroke: '#d9d2c4', 'stroke-width': 3 }),
    el('rect', { x: 70, y: 232, width: 860, height: 8, fill: accent.ink }),
    el('rect', { x: 70, y: 402, width: 860, height: 8, fill: accent.ink }),
    // Window with the two reels; how much tape is on each comes from the seed.
    el('rect', { x: 296, y: 262, width: 408, height: 116, rx: 58, fill: '#2b2522' }),
    reel(392, leftReel),
    reel(608, rightReel),
    el('rect', { x: 296, y: 262, width: 408, height: 40, rx: 20, fill: 'rgba(255,255,255,0.08)' }),
    // Bottom edge where the tape heads go.
    el('path', { d: 'M226 636L274 520H726L774 636Z', fill: 'rgba(0,0,0,0.1)', stroke: 'rgba(0,0,0,0.2)', 'stroke-width': 3 }),
    el('circle', { cx: 336, cy: 592, r: 15, fill: 'rgba(0,0,0,0.32)' }),
    el('circle', { cx: 664, cy: 592, r: 15, fill: 'rgba(0,0,0,0.32)' }),
    el('rect', { x: 424, y: 574, width: 26, height: 34, rx: 4, fill: 'rgba(0,0,0,0.32)' }),
    el('rect', { x: 550, y: 574, width: 26, height: 34, rx: 4, fill: 'rgba(0,0,0,0.32)' })
  );
}

export default {
  id: 'mixtape',
  label: 'Mixtape',
  accents: ACCENTS,
  wrapMode: 'truncate',
  fontSize: { max: 32, comfortable: 20, min: 14, grow: 22 },
  labels: { name: 'a mix by', id: 'NO.' },
  defaults: {
    subtitle: 'favourites vol. 1',
    footer: 'play it loud',
    smallPrint: `made with ${BRAND.url}`,
  },

  truncated(card) {
    return countCut(card, '.mx-track, .mx-side-title > span');
  },

  // The cassette takes some width on landscape, so at most 3 columns there.
  layouts(size, data) {
    return columnLayouts(size, data, { landscape: 3 });
  },

  render(data, size, layout = { columns: 1 }) {
    const cols = layout.columns;
    const accent = accentOf(this, data.accent);
    const sideBySide = size.width > size.height;
    const padY = Math.max(40, Math.round(size.height * 0.05));
    const padX = 64;
    const subtitle = data.subtitle ?? this.defaults.subtitle;
    const footer = data.footer ?? this.defaults.footer;
    const smallPrint = data.smallPrint ?? this.defaults.smallPrint;
    const seed = seedFor(data.categories);
    const stats = statsFor(data.categories);
    const tape = TAPES.find((m) => m >= stats.items * 4) ?? TAPES[TAPES.length - 1];

    // Everything "random" (reels, wobbly handwriting) comes from the list's seed.
    const rand = rng(seed % 4294967296);
    const played = rand();
    const wobble = () => ({ transform: `rotate(${((rand() - 0.5) * 1.4).toFixed(2)}deg) translateX(${((rand() - 0.5) * 0.25).toFixed(2)}em)` });

    const cassette = h(
      'div',
      { class: 'mx-cassette' },
      cassetteSvg(accent, Math.round(34 + played * 20), Math.round(54 - played * 20)),
      h('div', { class: 'mx-label-title' }, subtitle || ' '),
      h('div', { class: 'mx-label-side' }, 'A'),
      h('div', { class: 'mx-label-tape' }, `C${tape}`),
      data.name && h('div', { class: 'mx-label-by' }, `${this.labels.name} ${data.name}`)
    );

    const side = (cat, i, first) =>
      h(
        'div',
        { class: `mx-side${first ? ' mx-first' : ''}` },
        h(
          'div',
          { class: 'mx-side-head' },
          h('span', { class: 'mx-badge' }, SIDES[i] ?? String(i + 1)),
          h('span', { class: 'mx-side-title' }, cat.icon && iconSvg(cat.icon, 'mx-icon'), h('span', {}, cat.title)),
          h('span', { class: 'mx-count' }, `${cat.items.length} ${cat.items.length === 1 ? 'track' : 'tracks'}`)
        ),
        cat.items.map((item) => h('div', { class: 'mx-track', style: wobble() }, item))
      );

    // Letter the sides before splitting so side C stays side C whichever column it's in.
    const cats = titled(data.categories).map((c, i) => ({ ...c, i }));
    const columns = cats.length
      ? splitColumns(cats, cols).map((group) => h('div', { class: 'mx-col' }, group.map((c, j) => side(c, c.i, j === 0))))
      : [h('div', { class: 'mx-col' }, h('div', { class: 'mx-track mx-empty' }, 'nothing on this tape yet…'))];

    const jcard = h(
      'div',
      { class: 'mx-jcard' },
      h('i', { class: 'mx-masking mx-masking-l', 'aria-hidden': 'true' }),
      h('i', { class: 'mx-masking mx-masking-r', 'aria-hidden': 'true' }),
      h(
        'div',
        { class: 'mx-spine' },
        h('span', { class: 'mx-spine-title' }, subtitle || BRAND.name),
        h('span', { class: 'mx-spine-meta' }, [data.name, formatDate(data.date).toLowerCase()].filter(Boolean).join(' · '))
      ),
      h('div', { class: 'mx-lists', 'data-columns': cols }, columns),
      h(
        'div',
        { class: 'mx-foot' },
        footer && h('span', { class: 'mx-footer' }, footer),
        h(
          'span',
          { class: 'mx-meta' },
          h('span', {}, `${stats.lists} ${stats.lists === 1 ? 'side' : 'sides'} · ${stats.items} ${stats.items === 1 ? 'track' : 'tracks'} · C${tape} · ${this.labels.id} ${idFor(seed).slice(1)}`),
          smallPrint && h('span', { class: 'mx-small' }, smallPrint)
        )
      )
    );

    return h(
      'div',
      {
        class: `card tpl-mixtape${sideBySide ? ' mx-wide' : ''}`,
        style: {
          width: `${size.width}px`,
          height: `${size.height}px`,
          padding: `${padY}px ${padX}px`,
          background: accent.canvas,
          '--ink': accent.ink,
          '--rule': rgba(accent.ink, 0.45),
        },
      },
      h('div', { class: 'mx-wrap' }, cassette, jcard)
    );
  },
};
