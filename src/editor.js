import { LIMITS, emptyCategory } from './state.js';
import { h } from './dom.js';
import { ICONS, getIcon, guessIcon, resolveIcon, iconSvg } from './icons.js';
import { getTemplate } from './templates/index.js';

// Tabbed editor: one category visible at a time, items as slim rows,
// and a single "add item" box at the bottom of the list.
export function mountEditor(root, store) {
  let active = 0; // which tab is open (UI-only, not saved)

  // Typing only mutates state (no re-render) so inputs keep focus.
  // Structural changes (add/remove/move/switch) call rerender(), optionally focusing a field after.
  function rerender(focusSelector) {
    // Drop items the user emptied out.
    store.update((s) => {
      s.categories.forEach((c) => (c.items = c.items.filter((i) => i.trim())));
    });
    active = Math.min(active, store.get().categories.length - 1);
    root.replaceChildren(build());
    if (focusSelector) root.querySelector(focusSelector)?.focus();
  }

  const count = (cat) => cat.items.filter((i) => i.trim()).length;
  const tabLabel = (cat, i) => cat.title.trim() || `List ${i + 1}`;
  const catIcon = (cat) => resolveIcon(cat.icon, cat.title);

  function build() {
    const state = store.get();
    const cats = state.categories;
    return h(
      'div',
      { class: 'editor' },
      cardFields(state),
      tabBar(cats),
      categoryPanel(cats[active], active, cats.length)
    );
  }

  // ---------- Name, subtitle, footer ----------

  function cardFields(state) {
    const defaults = getTemplate(state.template).defaults || {};

    const nameField = h(
      'label',
      { class: 'field name-field' },
      h('span', { class: 'field-label' }, 'Your name or handle (optional)'),
      h('input', {
        type: 'text',
        value: state.name,
        maxLength: LIMITS.nameLength,
        placeholder: 'e.g. mousey41',
        oninput: (e) => store.update((s) => (s.name = e.target.value)),
      })
    );

    // Subtitle/footer start as the template's default text. Editing makes it custom;
    // clearing it hides the line; the reset button brings the default back.
    const textField = (key, label, max) => {
      const custom = state[key] != null;
      const reset = h('button', {
        type: 'button',
        class: 'reset-btn',
        title: `Reset to "${defaults[key]}"`,
        'aria-label': `Reset ${label.toLowerCase()} to default`,
        hidden: !custom,
        onclick: () => {
          store.update((s) => (s[key] = null));
          rerender(`[data-field="${key}"]`);
        },
      }, '↺');
      return h(
        'label',
        { class: 'field' },
        h('span', { class: 'field-label' }, label),
        h(
          'span',
          { class: 'input-with-btn' },
          h('input', {
            type: 'text',
            'data-field': key,
            value: custom ? state[key] : defaults[key] || '',
            maxLength: max,
            placeholder: 'Hidden on the card',
            oninput: (e) => {
              store.update((s) => (s[key] = e.target.value === defaults[key] ? null : e.target.value));
              reset.hidden = store.get()[key] == null;
            },
          }),
          reset
        )
      );
    };

    return h(
      'div',
      { class: 'card-fields' },
      nameField,
      h(
        'div',
        { class: 'field-pair' },
        textField('subtitle', 'Subtitle', LIMITS.subtitleLength),
        textField('footer', 'Footer', LIMITS.footerLength),
        textField('smallPrint', 'Small print (bottom line)', LIMITS.smallPrintLength)
      )
    );
  }

  // ---------- Tabs ----------

  function tabBar(cats) {
    const select = (i) => {
      active = i;
      rerender(`.tab[data-tab="${i}"]`);
    };

    const tabs = cats.map((cat, i) =>
      h(
        'button',
        {
          type: 'button',
          role: 'tab',
          class: 'tab',
          id: `tab-${i}`,
          'data-tab': i,
          'aria-selected': String(i === active),
          'aria-controls': 'tab-panel',
          tabIndex: i === active ? 0 : -1,
          onclick: () => select(i),
          onkeydown: (e) => {
            // Arrow keys move between tabs (standard tablist behaviour).
            const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (!dir) return;
            e.preventDefault();
            select((i + dir + cats.length) % cats.length);
          },
        },
        h('span', { class: 'tab-icon' }, catIcon(cat) && iconSvg(catIcon(cat))),
        h('span', { class: 'tab-name' }, tabLabel(cat, i)),
        h('span', { class: 'tab-count' }, String(count(cat)))
      )
    );

    const full = cats.length >= LIMITS.maxCategories;
    const addTab = h(
      'button',
      {
        type: 'button',
        class: 'tab tab-add',
        disabled: full,
        title: full ? `Maximum ${LIMITS.maxCategories} categories` : 'Add category',
        'aria-label': full ? `Maximum ${LIMITS.maxCategories} categories` : 'Add category',
        onclick: () => {
          store.update((s) => s.categories.push(emptyCategory()));
          active = cats.length; // cats is the live array, so this is the new index
          rerender('.cat-title');
        },
      },
      '+'
    );

    return h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Categories' }, tabs, addTab);
  }

  // ---------- Icon picker ----------

  function iconPicker(cat, ci) {
    const current = cat.icon || 'auto';
    const guessed = guessIcon(cat.title);

    const button = h('button', {
      type: 'button',
      class: 'icon-pick',
      title: 'Choose icon',
      'aria-label': 'Choose icon',
      'aria-haspopup': 'true',
      'aria-expanded': 'false',
    });
    const paintButton = () => {
      const id = catIcon(cat);
      button.replaceChildren(id ? iconSvg(id) : h('span', { class: 'icon-none' }, '?'));
      button.classList.toggle('is-empty', !id);
    };
    paintButton();

    const choose = (value) => {
      close(false);
      store.update((s) => (s.categories[ci].icon = value));
      rerender('.icon-pick');
    };

    const option = (value, content, label) =>
      h(
        'button',
        {
          type: 'button',
          class: 'icon-option',
          title: label,
          'aria-label': label,
          'aria-pressed': String(current === value),
          onclick: () => choose(value),
        },
        content
      );

    const menu = h(
      'div',
      { class: 'icon-menu', hidden: true, role: 'dialog', 'aria-label': 'Choose an icon' },
      h(
        'div',
        { class: 'icon-menu-row' },
        option(
          'auto',
          h('span', { class: 'icon-option-wide' }, guessed ? iconSvg(guessed) : null, 'Auto'),
          guessed ? `Auto (${getIcon(guessed).label}, from the name)` : 'Auto: picks an icon from the name'
        ),
        option('none', h('span', { class: 'icon-option-wide' }, 'None'), 'No icon')
      ),
      h('div', { class: 'icon-grid' }, ICONS.map((i) => option(i.id, iconSvg(i.id), i.label)))
    );

    const close = (refocus) => {
      menu.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      document.removeEventListener('pointerdown', onOutside, true);
      if (refocus) button.focus();
    };
    const onOutside = (e) => {
      if (!wrap.contains(e.target)) close(false);
    };
    button.addEventListener('click', () => {
      if (!menu.hidden) return close(false);
      menu.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      document.addEventListener('pointerdown', onOutside, true);
      menu.querySelector('[aria-pressed="true"]')?.focus();
    });
    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close(true);
    });

    const wrap = h('div', { class: 'icon-pick-wrap' }, button, menu);
    wrap.paint = paintButton; // lets the title field refresh the icon while typing
    return wrap;
  }

  // ---------- Category panel ----------

  function categoryPanel(cat, ci, total) {
    const move = (dir) => {
      store.update((s) => {
        const [c] = s.categories.splice(ci, 1);
        s.categories.splice(ci + dir, 0, c);
      });
      active = ci + dir;
      rerender(`.move-${dir < 0 ? 'left' : 'right'}`);
    };

    const picker = iconPicker(cat, ci);

    const header = h(
      'div',
      { class: 'cat-header' },
      picker,
      h('input', {
        type: 'text',
        class: 'cat-title',
        value: cat.title,
        maxLength: LIMITS.titleLength,
        placeholder: 'Category name, e.g. Albums',
        'aria-label': 'Category name',
        oninput: (e) => {
          store.update((s) => (s.categories[ci].title = e.target.value));
          // Update the tab label and auto icon live without re-rendering (keeps focus here).
          const tab = root.querySelector(`.tab[data-tab="${ci}"]`);
          tab.querySelector('.tab-name').textContent = tabLabel(cat, ci);
          const id = catIcon(cat);
          tab.querySelector('.tab-icon').replaceChildren(id ? iconSvg(id) : '');
          picker.paint();
        },
      }),
      h(
        'div',
        { class: 'cat-actions' },
        h('button', {
          type: 'button',
          class: 'icon-btn move-left',
          title: 'Move tab left',
          'aria-label': 'Move category earlier',
          disabled: ci === 0,
          onclick: () => move(-1),
        }, '←'),
        h('button', {
          type: 'button',
          class: 'icon-btn move-right',
          title: 'Move tab right',
          'aria-label': 'Move category later',
          disabled: ci === total - 1,
          onclick: () => move(1),
        }, '→'),
        h('button', {
          type: 'button',
          class: 'icon-btn remove',
          title: 'Delete category',
          'aria-label': 'Delete category',
          disabled: total <= LIMITS.minCategories,
          onclick: () => {
            const hasContent = cat.title.trim() || count(cat);
            if (hasContent && !confirm(`Delete "${tabLabel(cat, ci)}" and its items?`)) return;
            store.update((s) => s.categories.splice(ci, 1));
            active = Math.max(0, ci - 1);
            rerender();
          },
        }, '✕')
      )
    );

    const removeItem = (ii, focusAfter) => {
      store.update((s) => s.categories[ci].items.splice(ii, 1));
      rerender(focusAfter);
    };

    const rows = h(
      'ol',
      { class: 'items' },
      cat.items.map((item, ii) =>
        h(
          'li',
          { class: 'item-row' },
          h('span', { class: 'item-num', 'aria-hidden': 'true' }, String(ii + 1).padStart(2, '0')),
          h('input', {
            type: 'text',
            class: 'item',
            'data-item': ii,
            value: item,
            maxLength: LIMITS.itemLength,
            'aria-label': `Item ${ii + 1}`,
            oninput: (e) => store.update((s) => (s.categories[ci].items[ii] = e.target.value)),
            onkeydown: (e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                root.querySelector('.add-item')?.focus();
              } else if (e.key === 'Backspace' && e.target.value === '') {
                // Backspace on an empty row deletes it and jumps to the row above.
                e.preventDefault();
                removeItem(ii, ii > 0 ? `[data-item="${ii - 1}"]` : '.add-item');
              }
            },
          }),
          h('button', {
            type: 'button',
            class: 'row-remove',
            title: 'Remove item',
            'aria-label': `Remove item ${ii + 1}`,
            onclick: () => removeItem(ii, '.add-item'),
          }, '✕')
        )
      )
    );

    const full = cat.items.length >= LIMITS.maxItems;

    // Adds one or more items (pasting several lines adds each line).
    const addItems = (texts) => {
      const clean = texts.map((t) => t.trim().slice(0, LIMITS.itemLength)).filter(Boolean);
      if (!clean.length) return;
      store.update((s) => {
        const items = s.categories[ci].items;
        items.push(...clean.slice(0, LIMITS.maxItems - items.length));
      });
      rerender('.add-item');
    };

    const addBox = full
      ? h('p', { class: 'hint' }, `That's ${LIMITS.maxItems}, the maximum for one list.`)
      : h('input', {
          type: 'text',
          class: 'add-item',
          maxLength: LIMITS.itemLength,
          placeholder: cat.items.length ? 'Add another, press Enter' : 'Type an item, press Enter',
          'aria-label': 'Add item',
          onkeydown: (e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            addItems([e.target.value]);
          },
          onpaste: (e) => {
            const text = e.clipboardData?.getData('text') || '';
            if (!text.includes('\n')) return;
            e.preventDefault();
            addItems(text.split(/\r?\n/));
          },
        });

    const footer = h(
      'div',
      { class: 'panel-footer' },
      addBox,
      h('span', { class: 'counter' }, `${count(cat)}/${LIMITS.maxItems}`)
    );

    return h(
      'section',
      { class: 'tab-panel', id: 'tab-panel', role: 'tabpanel', 'aria-labelledby': `tab-${ci}` },
      header,
      rows,
      footer
    );
  }

  rerender();

  // Default subtitle/footer texts come from the template, so refresh the
  // fields when the template changes (without stealing focus otherwise).
  let lastTemplate = store.get().template;
  store.subscribe((s) => {
    if (s.template === lastTemplate) return;
    lastTemplate = s.template;
    root.replaceChildren(build());
  });

  return { rerender };
}
