import './receipt.css';
import { h } from '../../dom.js';
import { BRAND } from '../../brand.js';
import { iconSvg } from '../../icons.js';
import { seedFor, idFor, barcodeFor, barcodeSvg, statsFor } from '../../seed.js';
import { formatDate, pad2, splitColumns, columnLayouts, titled, countCut, accentOf } from '../shared.js';

// Background behind the paper, per accent.
const ACCENTS = {
  pink: { canvas: '#f3e1ea' },
  mint: { canvas: '#dcefe3' },
  sky: { canvas: '#dce8f4' },
  butter: { canvas: '#f5ecc6' },
  lilac: { canvas: '#e6dff3' },
  ink: { canvas: '#2b2730' },
};
for (const a of Object.values(ACCENTS)) a.swatch = [a.canvas, '#ffffff'];

const TOOTH = 32; // zig-zag tooth width in px
const DEPTH = 16; // zig-zag tooth depth in px

// clip-path polygon that cuts zig-zag teeth into the top and bottom edges.
function zigzag(width) {
  const n = Math.round(width / TOOTH);
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(`${i * TOOTH}px ${i % 2 ? 0 : DEPTH}px`);
  for (let i = n; i >= 0; i--) pts.push(`${i * TOOTH}px calc(100% - ${i % 2 ? 0 : DEPTH}px)`);
  return `polygon(${pts.join(', ')})`;
}

// A row of separator characters. The exact count is set in finalize(), once the
// font size is known, so the line is always whole characters (no half-cut "=").
const sep = (char) => h('div', { class: 'rc-sep', 'data-char': char, 'aria-hidden': 'true' }, char.repeat(200));
const row = (left, right, cls = '') => h('div', { class: `rc-row ${cls}` }, h('span', {}, left), h('span', {}, right));
export default {
  id: 'receipt',
  label: 'Receipt',
  accents: ACCENTS,
  wrapMode: 'truncate',
  // The fit logic prefers fewer columns as long as text stays at least `comfortable`.
  // `grow` is the text size used when the card is allowed to grow taller.
  fontSize: { max: 30, comfortable: 20, min: 14, grow: 22 },
  labels: { name: 'CUSTOMER', id: 'ORDER' },
  // Shown until the user writes their own; clearing the field hides the line.
  defaults: {
    subtitle: 'TASTE RECEIPT',
    footer: 'THANK YOU, COME AGAIN',
    smallPrint: `MADE WITH ${BRAND.url}`,
  },

  // Called by the preview after the font size has been fitted.
  finalize(card) {
    const fs = parseFloat(card.style.getPropertyValue('--fs')) || this.fontSize.max;
    const charWidth = fs * 0.6; // JetBrains Mono glyphs are 0.6em wide
    for (const el of card.querySelectorAll('.rc-sep')) {
      const n = Math.floor(el.clientWidth / charWidth + 0.001);
      el.textContent = el.dataset.char.repeat(n);
    }
  },

  // How many items/titles are cut off with "…". The fit logic uses this to
  // avoid layouts with narrow columns when a roomier one also fits.
  truncated(card) {
    return countCut(card, '.rc-text, .rc-cat-title > span');
  },

  layouts: columnLayouts,

  render(data, size, layout = { columns: 1 }) {
    const cols = layout.columns;
    const padY = Math.max(40, Math.round(size.height * 0.05));
    const padX = 64;
    // One column keeps the classic narrow strip; more columns widen the paper.
    // Paper width is a whole number of teeth so the zig-zag ends cleanly.
    const maxPaper = cols === 1 ? Math.min(820, size.width - 2 * padX) : size.width - 2 * padX;
    const paperWidth = Math.floor(maxPaper / (TOOTH * 2)) * TOOTH * 2;
    const subtitle = data.subtitle ?? this.defaults.subtitle;
    const footer = data.footer ?? this.defaults.footer;
    const smallPrint = data.smallPrint ?? this.defaults.smallPrint;
    // Barcode, order number and stats all come from the list itself (see seed.js).
    const seed = seedFor(data.categories);
    const code = barcodeFor(seed);
    const stats = statsFor(data.categories);
    // statsFor() also gives the longest title and most common first letter;
    // they're switched off for now to keep the receipt uncluttered.
    const statRows = [['LISTS', String(stats.lists)]];
    const barcode = (cls) =>
      h('div', { class: `rc-barcode ${cls}` }, barcodeSvg(code, 'rc-bars'), h('div', { class: 'rc-digits' }, code.digits));
    // Short cards (anything but Story) with several columns, and every landscape
    // card, put the header and footer side by side instead of stacking them,
    // to save height for the lists. The barcode then sits in the middle of the
    // footer (the header has no room for it next to a long name or subtitle).
    const compact = size.width > size.height || cols >= 3 || (cols >= 2 && size.height / size.width < 1.5);

    const numbered = titled(data.categories);
    const listBlock = (cat, first) =>
          h(
            'div',
            { class: 'rc-list' },
            !first && sep('-'),
            h(
              'div',
              { class: 'rc-row rc-cat' },
              h('span', { class: 'rc-cat-title' }, cat.icon && iconSvg(cat.icon, 'rc-icon'), h('span', {}, cat.title)),
              h('span', {}, `×${cat.items.length}`)
            ),
            cat.items.map((item, ii) =>
              h('div', { class: 'rc-item' }, h('span', { class: 'rc-num' }, pad2(ii + 1)), h('span', { class: 'rc-text' }, item))
            )
          );

    const lists = numbered.length
      ? splitColumns(numbered, cols).map((group) =>
          h('div', { class: 'rc-col' }, group.map((cat, i) => listBlock(cat, i === 0)))
        )
      : [h('div', { class: 'rc-empty' }, 'NO ITEMS YET')];

    const paper = h(
      'div',
      { class: 'rc-paper', style: { width: `${paperWidth}px`, clipPath: zigzag(paperWidth) } },
      compact
        ? h(
            'div',
            { class: 'rc-head-wide' },
            h('div', { class: 'rc-head-left' }, h('div', { class: 'rc-brand' }, BRAND.name), subtitle && h('div', { class: 'rc-sub' }, subtitle)),
            h(
              'div',
              { class: 'rc-head-right' },
              data.name && row(this.labels.name, data.name),
              row('DATE', formatDate(data.date)),
              row(this.labels.id, idFor(seed))
            )
          )
        : [
            h('div', { class: 'rc-brand' }, BRAND.name),
            subtitle && h('div', { class: 'rc-sub' }, subtitle),
            data.name && row(this.labels.name, data.name),
            row('DATE', formatDate(data.date)),
            row(this.labels.id, idFor(seed)),
          ],
      sep('='),
      h('div', { class: 'rc-lists', 'data-columns': cols }, lists),
      sep('='),
      compact
        ? h(
            'div',
            { class: 'rc-foot-wide' },
            h(
              'div',
              { class: 'rc-foot-stats' },
              statRows.map(([k, v]) => h('div', {}, `${k} ${v}`)),
              h('b', {}, `ITEMS ${stats.items}`)
            ),
            barcode('rc-barcode-wide'),
            h(
              'div',
              { class: 'rc-foot-end' },
              footer && h('div', {}, footer),
              smallPrint && h('div', { class: 'rc-small' }, smallPrint)
            )
          )
        : [
            statRows.map(([k, v]) => row(k, v)),
            row('ITEMS', String(stats.items), 'rc-total'),
            sep('-'),
            footer && h('div', { class: 'rc-center' }, footer),
            barcode('rc-barcode-stacked'),
            smallPrint && h('div', { class: 'rc-center rc-small' }, smallPrint),
          ]
    );

    return h(
      'div',
      {
        class: 'card tpl-receipt',
        style: {
          width: `${size.width}px`,
          height: `${size.height}px`,
          padding: `${padY}px ${padX}px`,
          background: accentOf(this, data.accent).canvas,
        },
      },
      h('div', { class: 'rc-shadow' }, paper)
    );
  },
};
