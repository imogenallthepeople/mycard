import './ticket.css';
import { h } from '../../dom.js';
import { BRAND } from '../../brand.js';
import { iconSvg } from '../../icons.js';
import { seedFor, idFor, rng, statsFor } from '../../seed.js';
import { formatDate, splitColumns, columnLayouts, titled, countCut, accentOf } from '../shared.js';

// A vintage theatre ticket: coloured card stock, a double printed frame, the
// lists as the acts of the show, a perforated tear line with notches, and a
// stub with "Admit One" and a red serial number. On landscape cards the stub
// sits on the right; otherwise along the bottom.

// canvas: behind the ticket (a deep shade of the card colour, so the ticket
// stands out); paper: card stock; ink: print; red: second ink.
const ACCENTS = {
  pink: { canvas: '#7a2d41', paper: '#f5cfc6', ink: '#4a1c24', red: '#ad2238' },
  mint: { canvas: '#2b5743', paper: '#cfe5cd', ink: '#1d3d2b', red: '#a8322d' },
  sky: { canvas: '#27436b', paper: '#c9dbed', ink: '#1c2f4f', red: '#ad2838' },
  butter: { canvas: '#86591b', paper: '#f1d88f', ink: '#4a3010', red: '#a2291e' },
  lilac: { canvas: '#463775', paper: '#d8cdee', ink: '#33245a', red: '#a52649' },
  ink: { canvas: '#2b2730', paper: '#ecdfc3', ink: '#3a2415', red: '#a3241c' },
};
for (const a of Object.values(ACCENTS)) a.swatch = [a.canvas, a.paper];

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

const cell = (label, value, cls = '') =>
  h('div', { class: `tk-cell ${cls}` }, h('span', { class: 'tk-label' }, label), h('span', { class: 'tk-value' }, value));

export default {
  id: 'ticket',
  label: 'Ticket stub',
  accents: ACCENTS,
  wrapMode: 'truncate',
  fontSize: { max: 32, comfortable: 20, min: 14, grow: 22 },
  labels: { name: 'GUEST', id: 'No.' },
  defaults: {
    subtitle: 'AN EVENING OF FAVOURITES',
    footer: 'NO REFUNDS · NO EXCHANGES',
    smallPrint: `MADE WITH ${BRAND.url}`,
  },

  truncated(card) {
    return countCut(card, '.tk-text, .tk-act-title > span');
  },

  // The stub takes some width on landscape, so allow at most 4 columns there.
  layouts(size, data) {
    return columnLayouts(size, data, { landscape: 4 });
  },

  render(data, size, layout = { columns: 1 }) {
    const cols = layout.columns;
    const t = accentOf(this, data.accent);
    const sideStub = size.width > size.height;
    // Short cards with several columns put the title and the details side by side.
    const compact = sideStub || cols >= 3 || (cols >= 2 && size.height / size.width < 1.5);
    const padY = Math.max(40, Math.round(size.height * 0.05));
    const padX = 64;
    const subtitle = data.subtitle ?? this.defaults.subtitle;
    const footer = data.footer ?? this.defaults.footer;
    const smallPrint = data.smallPrint ?? this.defaults.smallPrint;
    const seed = seedFor(data.categories);
    const stats = statsFor(data.categories);

    // Seat from the list's seed, so the same list always gets the same seat.
    const rand = rng(seed % 4294967296);
    const row = 'ABCDEFGHJKLMNP'[Math.floor(rand() * 14)];
    const seat = String(1 + Math.floor(rand() * 40));
    const serial = idFor(seed).slice(1);

    const titles = [
      h('div', { class: 'tk-admit' }, '★ ADMIT ONE ★'),
      h('div', { class: 'tk-brand' }, BRAND.name),
      subtitle && h('div', { class: 'tk-sub' }, subtitle),
    ];
    const info = h(
      'div',
      { class: 'tk-info' },
      data.name && cell(this.labels.name, data.name, 'tk-guest'),
      cell('DATE', formatDate(data.date)),
      cell('ROW', row),
      cell('SEAT', seat)
    );
    const ornament = h('div', { class: 'tk-orn', 'aria-hidden': 'true' }, h('span'), h('i'), h('span'));

    const act = (cat, n) =>
      h(
        'div',
        { class: 'tk-act' },
        h(
          'div',
          { class: 'tk-act-head' },
          h('span', { class: 'tk-act-no' }, `Act ${ROMAN[n] ?? n + 1}`),
          h('span', { class: 'tk-act-title' }, cat.icon && iconSvg(cat.icon, 'tk-icon'), h('span', {}, cat.title)),
          h('span', { class: 'tk-act-count' }, `×${cat.items.length}`)
        ),
        cat.items.map((item, i) =>
          h('div', { class: 'tk-item' }, h('span', { class: 'tk-num' }, `${i + 1}.`), h('span', { class: 'tk-text' }, item))
        )
      );

    // Number acts before splitting so "Act IV" stays Act IV whichever column it's in.
    const cats = titled(data.categories).map((c, i) => ({ ...c, n: i }));
    const lists = cats.length
      ? splitColumns(cats, cols).map((group) => h('div', { class: 'tk-col' }, group.map((c) => act(c, c.n))))
      : [h('div', { class: 'tk-empty' }, 'Programme to be announced')];

    const main = h(
      'div',
      { class: 'tk-main' },
      h('div', { class: 'tk-frame', 'aria-hidden': 'true' }),
      compact ? h('div', { class: 'tk-head tk-head-wide' }, h('div', { class: 'tk-titles' }, titles), info) : [h('div', { class: 'tk-head' }, titles), info],
      ornament,
      h('div', { class: 'tk-lists', 'data-columns': cols }, lists),
      footer && h('div', { class: 'tk-foot' }, footer)
    );

    const perf = h('div', { class: 'tk-perf', 'aria-hidden': 'true' }, h('i', { class: 'tk-notch' }), h('span', { class: 'tk-dots' }), h('i', { class: 'tk-notch' }));

    const stub = h(
      'div',
      { class: 'tk-stub' },
      h(
        'div',
        { class: 'tk-stub-a' },
        h('div', { class: 'tk-stub-admit' }, h('span', {}, 'Admit'), ' ', h('span', {}, 'One')),
        h('div', { class: 'tk-serial' }, `№ ${serial}`)
      ),
      h(
        'div',
        { class: 'tk-stub-b' },
        // Pairs sit on one line on a bottom stub and stack on a side stub.
        h('div', { class: 'tk-stub-seat' }, h('span', {}, `ROW ${row}`), h('span', { class: 'tk-dot' }, ' · '), h('span', {}, `SEAT ${seat}`)),
        h(
          'div',
          { class: 'tk-stub-stats' },
          h('span', {}, `${stats.lists} ${stats.lists === 1 ? 'ACT' : 'ACTS'}`),
          h('span', { class: 'tk-dot' }, ' · '),
          h('span', {}, `${stats.items} ${stats.items === 1 ? 'ITEM' : 'ITEMS'}`)
        ),
        smallPrint && h('div', { class: 'tk-small' }, smallPrint)
      )
    );

    return h(
      'div',
      {
        class: `card tpl-ticket${sideStub ? ' tk-side' : ''}`,
        style: {
          width: `${size.width}px`,
          height: `${size.height}px`,
          padding: `${padY}px ${padX}px`,
          background: t.canvas,
          '--canvas': t.canvas,
          '--paper': t.paper,
          '--ink': t.ink,
          '--red': t.red,
        },
      },
      h(
        'div',
        { class: 'tk-ticket' },
        ['tl', 'tr', 'bl', 'br'].map((c) => h('i', { class: `tk-corner tk-${c}`, 'aria-hidden': 'true' })),
        main,
        perf,
        stub
      )
    );
  },
};
