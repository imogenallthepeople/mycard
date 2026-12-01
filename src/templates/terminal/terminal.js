import './terminal.css';
import { h } from '../../dom.js';
import { BRAND } from '../../brand.js';
import { iconSvg } from '../../icons.js';
import { seedFor, idFor, statsFor } from '../../seed.js';
import { formatDate, pad2, splitColumns, columnLayouts, titled, countCut, accentOf } from '../shared.js';

// A terminal window: each list is the output of `ls ~/favourites/<list>`,
// several columns become side-by-side panes, and it ends on a cursor block.

// Colour themes per accent. canvas: behind the window; chrome: title bar.
const ACCENTS = {
  pink: { canvas: '#f3e1ea', bg: '#1f1a23', chrome: '#2c2531', fg: '#f3e6ee', dim: '#8e7a8a', prompt: '#ff8fc0', bright: '#ffc2dc' },
  mint: { canvas: '#dcefe3', bg: '#0f1913', chrome: '#1a261e', fg: '#c9f3d5', dim: '#5d8a6b', prompt: '#4fdc84', bright: '#9cf5bb' },
  sky: { canvas: '#dce8f4', bg: '#121a26', chrome: '#1c2533', fg: '#dce7f7', dim: '#6c809b', prompt: '#6cb6ff', bright: '#a9d4ff' },
  butter: { canvas: '#f5ecc6', bg: '#1b150b', chrome: '#272014', fg: '#ffdc95', dim: '#94794b', prompt: '#ffb000', bright: '#ffcf63' },
  lilac: { canvas: '#e6dff3', bg: '#1b1726', chrome: '#262035', fg: '#e7dffa', dim: '#7f7399', prompt: '#b392f0', bright: '#d4c1ff' },
  ink: { canvas: '#2b2730', bg: '#f7f5f0', chrome: '#e7e3dc', fg: '#26222b', dim: '#8b8590', prompt: '#c93a70', bright: '#8a2c55' },
};
for (const a of Object.values(ACCENTS)) a.swatch = [a.canvas, a.prompt];

// "Top 10 Movies!" → "top-10-movies"
const slug = (s, i) =>
  s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || `list-${i + 1}`;

const prompt = (cmd, right) =>
  h(
    'div',
    { class: 'tm-line tm-cmdline' },
    h('span', { class: 'tm-prompt' }, '$'),
    h('span', { class: 'tm-cmd' }, cmd),
    right && h('span', { class: 'tm-rprompt' }, right)
  );

export default {
  id: 'terminal',
  label: 'Terminal',
  accents: ACCENTS,
  wrapMode: 'truncate',
  fontSize: { max: 30, comfortable: 20, min: 14, grow: 22 },
  labels: { name: 'USER', id: 'SESSION' },
  defaults: {
    subtitle: '~/favourites',
    footer: 'thanks for stopping by',
    smallPrint: `made with ${BRAND.url}`,
  },

  truncated(card) {
    return countCut(card, '.tm-text, .tm-cmd');
  },

  layouts: columnLayouts,

  render(data, size, layout = { columns: 1 }) {
    const cols = layout.columns;
    const t = accentOf(this, data.accent);
    const padY = Math.max(40, Math.round(size.height * 0.05));
    const padX = 64;
    const subtitle = data.subtitle ?? this.defaults.subtitle;
    const footer = data.footer ?? this.defaults.footer;
    const smallPrint = data.smallPrint ?? this.defaults.smallPrint;
    const seed = seedFor(data.categories);
    const stats = statsFor(data.categories);

    // Number lists before splitting so each keeps its own directory name.
    const cats = titled(data.categories).map((c, i) => ({ ...c, dir: slug(c.title, i) }));
    const listBlock = (cat) =>
      h(
        'div',
        { class: 'tm-list' },
        prompt(`ls ~/favourites/${cat.dir}`, [cat.icon && iconSvg(cat.icon, 'tm-icon'), h('span', {}, String(cat.items.length))]),
        cat.items.map((item, i) =>
          h('div', { class: 'tm-line tm-item' }, h('span', { class: 'tm-num' }, pad2(i + 1)), h('span', { class: 'tm-text' }, item))
        )
      );

    const panes = cats.length
      ? splitColumns(cats, cols).map((group) => h('div', { class: 'tm-pane' }, group.map(listBlock)))
      : [h('div', { class: 'tm-pane' }, prompt('ls ~/favourites'), h('div', { class: 'tm-line tm-dim' }, '(empty)'))];

    const win = h(
      'div',
      { class: 'tm-window' },
      h(
        'div',
        { class: 'tm-titlebar' },
        h('span', { class: 'tm-dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
        h('span', { class: 'tm-title' }, subtitle || BRAND.url),
        h('span', { class: 'tm-dots tm-spacer', 'aria-hidden': 'true' }) // balances the dots so the title is centred
      ),
      h(
        'div',
        { class: 'tm-body' },
        h('div', { class: 'tm-line tm-dim' }, `Last login: ${formatDate(data.date).toLowerCase()} · ${this.labels.id.toLowerCase()} ${idFor(seed)}`),
        h('div', { class: 'tm-line tm-bright' }, data.name ? `Welcome back, ${data.name}.` : 'Welcome back.'),
        h('div', { class: 'tm-panes', 'data-columns': cols }, panes),
        h(
          'div',
          { class: 'tm-tail' },
          prompt('count ~/favourites'),
          h('div', { class: 'tm-line' }, `${stats.lists} ${stats.lists === 1 ? 'list' : 'lists'} · `, h('b', {}, `${stats.items} ${stats.items === 1 ? 'item' : 'items'}`)),
          footer && h('div', { class: 'tm-line tm-dim' }, `# ${footer}`),
          h('div', { class: 'tm-line tm-cmdline' }, h('span', { class: 'tm-prompt' }, '$'), h('span', { class: 'tm-cursor' }))
        )
      ),
      h(
        'div',
        { class: 'tm-status' },
        h('span', {}, `[0] ${data.name || 'guest'}`),
        smallPrint && h('span', { class: 'tm-small' }, smallPrint)
      )
    );

    return h(
      'div',
      {
        class: 'card tpl-terminal',
        style: {
          width: `${size.width}px`,
          height: `${size.height}px`,
          padding: `${padY}px ${padX}px`,
          background: t.canvas,
          '--bg': t.bg,
          '--chrome': t.chrome,
          '--fg': t.fg,
          '--dim': t.dim,
          '--prompt': t.prompt,
          '--bright': t.bright,
        },
      },
      win
    );
  },
};
