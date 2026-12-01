import { sanitize, today, LIMITS } from './state.js';
import { getIcon } from './icons.js';
import { TEMPLATES } from './templates/index.js';
import { SIZES } from './sizes.js';
import { BRAND } from './brand.js';

// Plain-text save format, meant to be readable and hand-editable:
//
//   # my.card list. Edit freely, then use "Import .txt" to load it back.
//   name: mousey41
//   template: receipt
//   ...
//
//   ## Albums [icon: cd]
//   - Heaven Knows - PinkPantheress
//   - Be the Cowboy - Mitski
//
// Settings are "key: value" lines before the first list. "## " starts a list,
// "- " (or any other non-empty line) is an item. Lines starting with a single
// "#" are comments. Subtitle/footer/small print only appear when customised;
// an empty value means "hidden".

const TEXT_KEYS = [
  ['subtitle', 'subtitle'],
  ['footer', 'footer'],
  ['small print', 'smallPrint'],
];

export function toText(state) {
  const lines = [
    `# ${BRAND.name} list. Edit freely, then use "Import .txt" to load it back.`,
    '# Lists start with "## ", items with "- ". Up to 6 lists of 10 items.',
    '',
    `name: ${state.name}`,
  ];
  for (const [label, key] of TEXT_KEYS) if (state[key] != null) lines.push(`${label}: ${state[key]}`);
  lines.push(
    `template: ${state.template}`,
    `size: ${state.size}`,
    `height: ${state.grow ? 'grow' : 'fixed'}`,
    `colour: ${state.accent}`
  );
  for (const c of state.categories) {
    const icon = c.icon && c.icon !== 'auto' ? ` [icon: ${c.icon}]` : '';
    lines.push('', `## ${c.title.trim() || 'Untitled'}${icon}`);
    for (const item of c.items) if (item.trim()) lines.push(`- ${item.trim()}`);
  }
  return lines.join('\n') + '\n';
}

// Returns { state, dropped: [notes about anything over the limits] },
// or throws an Error with a message for the user.
export function fromText(text, current) {
  const raw = { ...current, name: '', subtitle: null, footer: null, smallPrint: null, categories: [] };
  let cat = null;

  for (const line of String(text).replace(/^﻿/, '').split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;

    const heading = t.match(/^##\s*(.*?)\s*(?:\[icon:\s*([\w-]+)\s*\])?$/i);
    if (heading) {
      const title = heading[1] === 'Untitled' ? '' : heading[1];
      const icon = heading[2]?.toLowerCase();
      cat = { title, icon: icon === 'none' || getIcon(icon) ? icon : 'auto', items: [] };
      raw.categories.push(cat);
      continue;
    }
    if (t.startsWith('#')) continue; // comment

    if (!cat) {
      const kv = t.match(/^([a-z ]+):\s?(.*)$/i);
      if (!kv) continue;
      const key = kv[1].trim().toLowerCase();
      const value = kv[2].trim();
      const text = TEXT_KEYS.find(([label]) => label === key);
      if (key === 'name') raw.name = value;
      else if (text) raw[text[1]] = value;
      else if (key === 'template' && TEMPLATES[value]) raw.template = value;
      else if (key === 'size' && SIZES[value]) raw.size = value;
      else if (key === 'height') raw.grow = value.toLowerCase() === 'grow';
      else if (key === 'colour' || key === 'color') raw.accent = value.toLowerCase();
      continue;
    }

    // An item: "- text", "* text", "1. text" or just "text".
    cat.items.push(t.replace(/^(?:[-*•]|\d{1,2}[.)])\s*/, ''));
  }

  if (!raw.categories.length) {
    throw new Error('No lists found in that file. Lists start with "## " followed by the list name.');
  }
  // Tell the user about anything over the limits that sanitize() will drop.
  const notes = [];
  const extraLists = raw.categories.length - LIMITS.maxCategories;
  if (extraLists > 0) notes.push(`${extraLists} list${extraLists > 1 ? 's' : ''} past the first ${LIMITS.maxCategories}`);
  const extraItems = raw.categories
    .slice(0, LIMITS.maxCategories)
    .reduce((n, c) => n + Math.max(0, c.items.length - LIMITS.maxItems), 0);
  if (extraItems > 0) notes.push(`${extraItems} item${extraItems > 1 ? 's' : ''} past ${LIMITS.maxItems} in a list`);

  // sanitize() applies the length/count limits; the date is always today's.
  return { state: { ...sanitize(raw), date: today() }, dropped: notes };
}
