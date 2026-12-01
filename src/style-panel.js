import { h } from './dom.js';
import { SIZES, getSize } from './sizes.js';
import { TEMPLATES, getTemplate } from './templates/index.js';
import { ACCENT_IDS, ACCENT_LABELS } from './templates/shared.js';
import { resolveIcon } from './icons.js';

// Controls above the preview: template, size, height mode and colour.

// Thumbnails always show the same short sample list, so they stay readable and
// don't re-render on every keystroke. They do follow the chosen colour.
const SAMPLE = [
  { title: 'Albums', icon: resolveIcon('auto', 'Albums'), items: ['Blue Hour', 'Golden Static', 'Night Swim'] },
  { title: 'Movies', icon: resolveIcon('auto', 'Movies'), items: ['The Long Summer', 'Paper Moons', 'Quiet City'] },
];
const THUMB_SIZE = getSize('portrait');
const THUMB_FS = 34;

function thumbnail(template, state) {
  const box = h('span', { class: 'tpl-thumb', 'aria-hidden': 'true' });
  const data = { ...state, name: 'you', subtitle: null, footer: null, smallPrint: null, categories: SAMPLE };
  const card = template.render(data, THUMB_SIZE, { columns: 1 });
  card.style.setProperty('--fs', `${THUMB_FS}px`);
  card.style.transformOrigin = '0 0';
  box.append(card);
  // finalize() measures, so it runs once the thumbnail is in the page.
  requestAnimationFrame(() => template.finalize?.(card));
  return box;
}

// Thumbnails stretch to their box, so scale each card to the box's width.
function scaleThumbs(root) {
  for (const box of root.querySelectorAll('.tpl-thumb')) {
    const card = box.firstElementChild;
    if (card) card.style.transform = `scale(${box.clientWidth / THUMB_SIZE.width})`;
  }
}

export function mountStylePanel(root, store) {
  // Rebuild after a click, keeping focus on the option that was picked.
  const pick = (fn, focusSel) => {
    store.update(fn);
    root.replaceChildren(...build());
    scaleThumbs(root);
    root.querySelector(focusSel)?.focus();
  };

  const radio = (checked, attrs, ...children) =>
    h('button', { type: 'button', role: 'radio', 'aria-checked': String(checked), ...attrs }, ...children);

  function build() {
    const state = store.get();
    const template = getTemplate(state.template);

    const templates = Object.values(TEMPLATES).map((t) =>
      radio(
        t.id === template.id,
        { class: 'tpl-option', onclick: () => pick((s) => (s.template = t.id), '.tpl-picker [aria-checked="true"]') },
        thumbnail(t, state),
        h('span', { class: 'tpl-label' }, t.label)
      )
    );

    const sizes = Object.entries(SIZES).map(([key, s]) => {
      // A tiny rectangle with the size's aspect ratio, max 18px on the long side.
      const k = 18 / Math.max(s.width, s.height);
      return radio(
        key === state.size,
        {
          class: 'size-option',
          title: state.grow ? `${s.width} wide, at least ${s.height} tall` : `${s.width} × ${s.height}`,
          onclick: () => pick((st) => (st.size = key), '.size-picker [aria-checked="true"]'),
        },
        h('span', { class: `ratio${state.grow ? ' ratio-grow' : ''}`, style: { width: `${Math.round(s.width * k)}px`, height: `${Math.round(s.height * k)}px` } }),
        h('span', { class: 'size-label' }, s.label),
        h('span', { class: 'size-dims' }, state.grow ? `${s.width}×${s.height}+` : `${s.width}×${s.height}`)
      );
    });

    const heightOption = (value, label, hint) =>
      radio(
        state.grow === value,
        { class: 'seg-option', title: hint, onclick: () => pick((st) => (st.grow = value), '.height-mode [aria-checked="true"]') },
        label
      );

    // Every template maps the same colour names to its own palette.
    const current = template.accents[state.accent] ? state.accent : ACCENT_IDS[0];
    const swatches = ACCENT_IDS.map((id) => {
      const [a, b] = template.accents[id].swatch;
      return radio(id === current, {
        class: 'swatch',
        title: ACCENT_LABELS[id],
        'aria-label': ACCENT_LABELS[id],
        style: { background: `linear-gradient(135deg, ${a} 0 55%, ${b} 55% 100%)` },
        onclick: () => pick((st) => (st.accent = id), '.swatches [aria-checked="true"]'),
      });
    });

    return [
      h('div', { class: 'tpl-picker', role: 'radiogroup', 'aria-label': 'Template' }, templates),
      h('div', { class: 'size-picker', role: 'radiogroup', 'aria-label': 'Card size' }, sizes),
      h(
        'div',
        { class: 'style-row' },
        h(
          'div',
          { class: 'height-mode', role: 'radiogroup', 'aria-label': 'Card height' },
          heightOption(false, 'Fixed height', 'The card is exactly this size; text shrinks to fit.'),
          heightOption(true, 'Grow to fit', 'Keeps the width; the card gets longer instead of the text getting small.')
        ),
        h('div', { class: 'swatches', role: 'radiogroup', 'aria-label': 'Colour' }, swatches)
      ),
    ];
  }
  const refresh = () => {
    root.replaceChildren(...build());
    scaleThumbs(root);
  };
  refresh();
  new ResizeObserver(() => scaleThumbs(root)).observe(root);
  return { refresh };
}
