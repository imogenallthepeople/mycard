import './library-card.css';
import { h } from '../../dom.js';
import { BRAND } from '../../brand.js';
import { iconSvg } from '../../icons.js';
import { seedFor, idFor, rng, statsFor } from '../../seed.js';
import { formatDate, stampDate, splitColumns, columnLayouts, titled, accentOf } from '../shared.js';

// An old library lending card: manila card stock, typewriter text on ruled
// lines, and a red rubber-stamped due date beside every item.
//
// Everything in the ruled area is a whole number of lines tall (--lh), so the
// text sits on the printed rules, which are a background that keeps going to
// the bottom of the card.

// canvas: the desk behind the card; rule: colour of the printed lines.
const ACCENTS = {
  pink: { canvas: '#efd8e1', rule: '#e3a9bd' },
  mint: { canvas: '#d3e9dc', rule: '#97c6aa' },
  sky: { canvas: '#d5e2ef', rule: '#9cb8d6' },
  butter: { canvas: '#e2cf96', rule: '#c9b06a' },
  lilac: { canvas: '#e1d9f0', rule: '#b4a5d8' },
  ink: { canvas: '#2b2730', rule: '#9cb8d6' },
};
for (const a of Object.values(ACCENTS)) a.swatch = [a.canvas, a.rule];

const field = (label, value, cls = '') =>
  h('div', { class: `lb-field ${cls}` }, h('span', { class: 'lb-label' }, label), h('span', { class: 'lb-value' }, value));

export default {
  id: 'library',
  label: 'Library card',
  accents: ACCENTS,
  // Long items wrap onto a second line; past that they're cut off with "…".
  wrapMode: 'wrap',
  fontSize: { max: 32, comfortable: 20, min: 14, grow: 22 },
  labels: { name: 'BORROWER', id: 'CARD NO.' },
  defaults: {
    subtitle: 'LENDING CARD',
    footer: 'RETURN BY THE LAST DATE STAMPED',
    smallPrint: `MADE WITH ${BRAND.url}`,
  },

  // Items cut off after two lines count fully; items that merely wrap count a
  // little, so the fit logic prefers layouts where most items fit on one line.
  truncated(card) {
    let n = 0;
    for (const el of card.querySelectorAll('.lb-text')) {
      if (el.scrollHeight > el.clientHeight + 1) n += 1;
      else if (el.getClientRects().length && el.clientHeight > parseFloat(getComputedStyle(el).lineHeight) * 1.5) n += 0.25;
    }
    for (const el of card.querySelectorAll('.lb-section-title')) if (el.scrollWidth > el.clientWidth + 1) n += 1;
    return n;
  },

  // Each column count with items wrapping to two lines, then (as a fallback
  // for very full cards) cut to one line. Earlier entries win ties.
  layouts(size, data) {
    // At most 3 columns: each one carries its own number and date-due columns,
    // so with more the titles get too narrow to read.
    return columnLayouts(size, data, { landscape: 3 }).flatMap((l) => [{ ...l, lines: 2 }, { ...l, lines: 1 }]);
  },

  render(data, size, layout = { columns: 1, lines: 2 }) {
    const cols = layout.columns;
    const accent = accentOf(this, data.accent);
    const padY = Math.max(40, Math.round(size.height * 0.05));
    const padX = 64;
    const subtitle = data.subtitle ?? this.defaults.subtitle;
    const footer = data.footer ?? this.defaults.footer;
    const smallPrint = data.smallPrint ?? this.defaults.smallPrint;
    const seed = seedFor(data.categories);
    const stats = statsFor(data.categories);

    // Due dates: two weeks after the issue date, then a few days apart down the
    // card. Stamp angle, nudge and ink strength vary, all from the list's seed.
    const rand = rng(seed % 4294967296);
    let days = 14;
    const stamp = () => {
      days += 1 + Math.floor(rand() * 6);
      const style = {
        transform: `translate(${((rand() - 0.5) * 0.5).toFixed(2)}em, ${((rand() - 0.5) * 0.14).toFixed(2)}em) rotate(${((rand() - 0.5) * 12).toFixed(1)}deg)`,
        opacity: (0.72 + rand() * 0.24).toFixed(2),
      };
      return h('span', { class: 'lb-stamp', style }, stampDate(data.date, days));
    };
    // Made-up shelf mark per section, e.g. "781.64".
    const shelfMark = () => `${100 + Math.floor(rand() * 900)}.${String(Math.floor(rand() * 100)).padStart(2, '0')}`;

    const section = (cat, first) => [
      h(
        'div',
        { class: `lb-row lb-section${first ? ' lb-first' : ''}` },
        h('span', { class: 'lb-num' }),
        h('span', { class: 'lb-section-title' }, cat.icon && iconSvg(cat.icon, 'lb-icon'), h('span', {}, cat.title)),
        h('span', { class: 'lb-due lb-mark' }, shelfMark())
      ),
      cat.items.map((item, i) =>
        h(
          'div',
          { class: 'lb-row lb-item' },
          h('span', { class: 'lb-num' }, String(i + 1)),
          h('span', { class: 'lb-text' }, item),
          h('span', { class: 'lb-due' }, stamp())
        )
      ),
    ];

    const cats = titled(data.categories);
    const columns = cats.length
      ? splitColumns(cats, cols).map((group) =>
          h(
            'div',
            { class: 'lb-col' },
            h('div', { class: 'lb-row lb-colhead' }, h('span', { class: 'lb-num' }, 'NO.'), h('span', {}, 'TITLE'), h('span', { class: 'lb-due' }, 'DATE DUE')),
            group.map((cat, i) => section(cat, i === 0))
          )
        )
      : [h('div', { class: 'lb-col' }, h('div', { class: 'lb-row lb-empty' }, 'No items yet'))];

    const card = h(
      'div',
      { class: `lb-card${layout.lines === 1 ? ' lb-one-line' : ''}` },
      h(
        'div',
        { class: 'lb-head' },
        h(
          'div',
          { class: 'lb-top' },
          h('div', { class: 'lb-titles' }, h('div', { class: 'lb-brand' }, BRAND.name), subtitle && h('div', { class: 'lb-sub' }, subtitle)),
          h('div', { class: 'lb-no' }, h('span', { class: 'lb-label' }, this.labels.id), h('span', { class: 'lb-id' }, idFor(seed)))
        ),
        h(
          'div',
          { class: 'lb-fields' },
          field(this.labels.name, data.name || '', 'lb-grow'),
          field('ISSUED', formatDate(data.date))
        )
      ),
      h('div', { class: 'lb-lists', 'data-columns': cols }, columns),
      h(
        'div',
        { class: 'lb-foot' },
        h('span', { class: 'lb-stats' }, `${stats.items} ON LOAN · ${stats.lists} ${stats.lists === 1 ? 'SECTION' : 'SECTIONS'}`),
        footer && h('span', { class: 'lb-footer' }, footer),
        smallPrint && h('span', { class: 'lb-small' }, smallPrint)
      )
    );

    return h(
      'div',
      {
        class: 'card tpl-library',
        style: {
          width: `${size.width}px`,
          height: `${size.height}px`,
          padding: `${padY}px ${padX}px`,
          background: accent.canvas,
          '--rule': accent.rule,
        },
      },
      card
    );
  },
};
