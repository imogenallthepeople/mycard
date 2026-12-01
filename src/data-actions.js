import { h } from './dom.js';
import { defaultState } from './state.js';
import { toText, fromText } from './text-format.js';
import { fileName } from './export.js';

// Buttons under the editor: import/export the list as a .txt file, and clear
// everything. Clearing and importing replace what's there, so both offer Undo.
export function mountDataActions(root, store, { onReplace }) {
  let undoState = null;

  const status = h('p', { class: 'data-status', role: 'status', hidden: true });
  let lastEl = status; // where the last message went, so "Restored." shows there too
  const say = (message, { undo = false, error = false, el = status } = {}) => {
    lastEl = el;
    el.hidden = false;
    el.classList.toggle('is-error', error);
    el.replaceChildren(message);
    if (undo) el.append(h('button', { type: 'button', class: 'link-btn', onclick: restore }, 'Undo'));
  };

  // Swap the whole state, keeping a copy so it can be undone.
  // `el`: show the message there instead of under the buttons.
  function replace(next, message, { undo = true, el } = {}) {
    undoState = undo ? structuredClone(store.get()) : null;
    store.update((s) => {
      for (const k of Object.keys(s)) delete s[k];
      Object.assign(s, next);
    });
    onReplace();
    say(message, { undo, el });
  }

  function restore() {
    if (!undoState) return;
    const prev = undoState;
    undoState = null;
    store.update((s) => {
      for (const k of Object.keys(s)) delete s[k];
      Object.assign(s, prev);
    });
    onReplace();
    say('Restored.', { el: lastEl });
  }

  function exportText() {
    const state = store.get();
    const blob = new Blob([toText(state)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: fileName(state).replace(/\.png$/, '.txt') });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    say('Saved as a .txt file. Use "Import .txt" to load it back later.');
  }

  const fileInput = h('input', {
    type: 'file',
    accept: '.txt,text/plain',
    hidden: true,
    onchange: async () => {
      const file = fileInput.files[0];
      fileInput.value = ''; // so picking the same file again still triggers
      if (!file) return;
      try {
        if (file.size > 200_000) throw new Error('That file is too big to be a list file.');
        const { state, dropped } = fromText(await file.text(), store.get());
        const items = state.categories.reduce((n, c) => n + c.items.length, 0);
        const lists = state.categories.length;
        let message = `Imported ${lists} ${lists === 1 ? 'list' : 'lists'}, ${items} ${items === 1 ? 'item' : 'items'}.`;
        if (dropped.length) message += ` Left out (over the limits): ${dropped.join(', ')}.`;
        replace(state, message + ' ');
      } catch (err) {
        say(err.message || 'Sorry, that file could not be read.', { error: true });
      }
    },
  });

  function clearAll() {
    const s = store.get();
    // Keep the look (template, size, colour); clear the content.
    const fresh = { ...defaultState(), template: s.template, size: s.size, grow: s.grow, accent: s.accent };
    replace(fresh, 'Everything cleared. ');
  }

  root.replaceChildren(
    h(
      'div',
      { class: 'data-actions' },
      h('button', { type: 'button', class: 'btn', onclick: () => fileInput.click() }, 'Import .txt'),
      h('button', { type: 'button', class: 'btn', onclick: exportText }, 'Export .txt'),
      h('button', { type: 'button', class: 'btn btn-danger', onclick: clearAll }, 'Clear all')
    ),
    fileInput,
    status
  );

  return { replace, say };
}
