import { resolveIcon } from './icons.js';

// The single data object that drives the whole app.
// Templates only ever read from it; the editor writes to it through the helpers below.

export const LIMITS = {
  minCategories: 1,
  maxCategories: 6,
  maxItems: 10,
  titleLength: 30,
  itemLength: 60,
  nameLength: 20,
  subtitleLength: 24,
  footerLength: 36,
  smallPrintLength: 36,
};

const STORAGE_KEY = 'mycard:v1';

export function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function emptyCategory() {
  // icon: 'auto' (guess from the name), 'none', or an icon id from icons.js
  return { title: '', icon: 'auto', items: [] };
}

export function defaultState() {
  return {
    name: '',
    subtitle: null, // null = use the template's default text; '' = hide the line
    footer: null,
    smallPrint: null,
    date: today(),
    categories: [emptyCategory()],
    template: 'receipt',
    size: 'story',
    // false: the card is exactly the chosen size and the text shrinks to fit.
    // true: the card keeps the chosen width but grows taller once the text
    // would get smaller than the template's "grow" size (a long receipt).
    grow: false,
    accent: 'pink',
  };
}

const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');

// Coerce anything (old saves, hand-edited URLs) into a valid state object.
export function sanitize(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;

  let categories = Array.isArray(raw.categories) ? raw.categories : [];
  categories = categories.slice(0, LIMITS.maxCategories).map((c) => {
    const items = Array.isArray(c?.items) ? c.items : [];
    return {
      title: str(c?.title, LIMITS.titleLength),
      icon: typeof c?.icon === 'string' ? c.icon : 'auto',
      items: items
        .map((i) => str(i, LIMITS.itemLength))
        .filter((i) => i.trim())
        .slice(0, LIMITS.maxItems),
    };
  });
  if (categories.length === 0) categories = base.categories;

  return {
    name: str(raw.name, LIMITS.nameLength),
    subtitle: raw.subtitle == null ? null : str(raw.subtitle, LIMITS.subtitleLength),
    footer: raw.footer == null ? null : str(raw.footer, LIMITS.footerLength),
    smallPrint: raw.smallPrint == null ? null : str(raw.smallPrint, LIMITS.smallPrintLength),
    date: typeof raw.date === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(raw.date) ? raw.date : base.date,
    categories,
    template: typeof raw.template === 'string' ? raw.template : base.template,
    size: typeof raw.size === 'string' ? raw.size : base.size,
    grow: raw.grow === true,
    accent: typeof raw.accent === 'string' ? raw.accent : base.accent,
  };
}

// The clean version templates render from: trimmed, empties dropped.
export function renderable(state) {
  return {
    ...state,
    name: state.name.trim(),
    subtitle: state.subtitle == null ? null : state.subtitle.trim(),
    footer: state.footer == null ? null : state.footer.trim(),
    smallPrint: state.smallPrint == null ? null : state.smallPrint.trim(),
    categories: state.categories
      .map((c) => ({
        title: c.title.trim(),
        icon: resolveIcon(c.icon, c.title), // icon id or null
        items: c.items.map((i) => i.trim()).filter(Boolean),
      }))
      .filter((c) => c.title || c.items.length),
  };
}

export function load() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    // Date shows when the card was made, so a returning visitor gets today's date.
    if (saved) return { ...sanitize(JSON.parse(saved)), date: today() };
  } catch {
    // Private mode, quota, or corrupt JSON: start fresh.
  }
  return defaultState();
}

export function save(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage failures; the app still works in-memory.
  }
}

// Tiny store: mutate via update(), listeners get the new state.
export function createStore(initial) {
  let state = initial;
  const listeners = new Set();
  return {
    get: () => state,
    update(fn) {
      fn(state);
      save(state);
      listeners.forEach((l) => l(state));
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
