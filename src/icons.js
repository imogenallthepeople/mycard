// Small category icons, drawn on a 24×24 grid in solid "ink" style so they
// print well on any template. All original artwork.
//
// Each icon: id, label (shown in the picker), keywords (matched against the
// category name to pick an icon automatically), and inner SVG markup.

const S = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';

export const ICONS = [
  {
    id: 'cd',
    label: 'CD',
    keywords: ['album', 'cd', 'record', 'vinyl', 'ep', 'lp', 'discography'],
    svg: `<path fill-rule="evenodd" d="M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20Z M12 7.4a4.6 4.6 0 1 0 0 9.2a4.6 4.6 0 1 0 0-9.2Z M12 8.2a3.8 3.8 0 1 1 0 7.6a3.8 3.8 0 1 1 0-7.6Z M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4Z M4.48 9.26A8 8 0 0 1 9.26 4.48L9.67 5.61A6.8 6.8 0 0 0 5.61 9.67Z"/>`,
  },
  {
    id: 'singer',
    label: 'Singer',
    keywords: ['artist', 'singer', 'musician', 'band', 'diva', 'popstar', 'vocalist', 'rapper', 'idol'],
    svg: `<circle cx="11.2" cy="7.2" r="3.4"/>
      <path d="M9.6 4.2C7.6 2.6 4.6 3.4 4.1 6.4C3.7 8.8 5.2 10.6 4.6 12.8C6.9 11.9 7.9 9.6 7.6 7.4C7.5 6.5 7.9 5.6 8.7 5.2Z"/>
      <path d="M9.9 9.8h2.6l.4 3.6H9.5Z"/>
      <path d="M3.8 22C3.8 17.2 6 14 9.6 13.2H12.6C14.4 13.5 15.4 14.4 15.8 15.4L15 22Z"/>
      <path ${S} stroke-width="2.4" d="M13.6 14.2L17.6 16.9L15.5 12.6"/>
      <path ${S} stroke-width="1.5" d="M15.5 12.6L16.1 10.6"/>
      <circle cx="16.4" cy="8.9" r="2"/>`,
  },
  {
    id: 'note',
    label: 'Music note',
    keywords: ['song', 'track', 'single', 'tune', 'banger', 'anthem', 'soundtrack', 'ost'],
    svg: `<path d="M7.6 5.8L19.2 2.8V5.8L7.6 8.8Z"/>
      <path d="M7.6 6.5h1.6v11.3H7.6Z M17.6 3.5h1.6v11.6h-1.6Z"/>
      <ellipse cx="5.9" cy="17.9" rx="3.2" ry="2.3" transform="rotate(-22 5.9 17.9)"/>
      <ellipse cx="15.9" cy="15.2" rx="3.2" ry="2.3" transform="rotate(-22 15.9 15.2)"/>`,
  },
  {
    id: 'projector',
    label: 'Film projector',
    keywords: ['movie', 'film', 'cinema', 'flick', 'documentary', 'doc', 'director', 'actor', 'actress'],
    svg: `<path fill-rule="evenodd" d="M6.5 2.5a3.6 3.6 0 1 1 0 7.2a3.6 3.6 0 1 1 0-7.2Z M6.5 4a.9.9 0 1 0 0 1.8a.9.9 0 1 0 0-1.8Z M4.7 6.9a.9.9 0 1 0 0 1.8a.9.9 0 1 0 0-1.8Z M8.3 6.9a.9.9 0 1 0 0 1.8a.9.9 0 1 0 0-1.8Z"/>
      <path fill-rule="evenodd" d="M14.5 1.5a4.2 4.2 0 1 1 0 8.4a4.2 4.2 0 1 1 0-8.4Z M14.5 3.1a1 1 0 1 0 0 2a1 1 0 1 0 0-2Z M12.4 6.5a1 1 0 1 0 0 2a1 1 0 1 0 0-2Z M16.6 6.5a1 1 0 1 0 0 2a1 1 0 1 0 0-2Z"/>
      <path d="M3.5 11h11a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 2 17.5v-5A1.5 1.5 0 0 1 3.5 11Z"/>
      <path d="M16.5 13L21.5 11V19L16.5 17Z"/>
      <path d="M4 19.5h2.2L5.5 22H3.3Z M11.8 19.5H14L14.7 22h-2.2Z"/>`,
  },
  {
    id: 'controller',
    label: 'Game controller',
    keywords: ['game', 'videogame', 'gaming', 'console', 'gamer', 'esport'],
    svg: `<path fill-rule="evenodd" d="M7 6h10c3 0 4.6 2 5.3 5l1 5c.5 2.4-.8 4-2.7 4c-1.4 0-2.3-.8-3.1-2l-1.2-1.8H7.7L6.5 18c-.8 1.2-1.7 2-3.1 2C1.5 20 .2 18.4.7 16l1-5C2.4 8 4 6 7 6Z M5.9 9.1h1.2v1.8h1.8v1.2H7.1v1.8H5.9v-1.8H4.1v-1.2h1.8Z M18.6 9.55a1.05 1.05 0 1 0 0 2.1a1.05 1.05 0 1 0 0-2.1Z M16.5 11.55a1.05 1.05 0 1 0 0 2.1a1.05 1.05 0 1 0 0-2.1Z"/>`,
  },
  {
    id: 'book',
    label: 'Book',
    keywords: ['book', 'novel', 'read', 'reading', 'author', 'writer', 'manga', 'comic', 'library'],
    svg: `<path d="M2 5.5C5 4.5 8.5 4.8 11.2 6.5V19.5C8.5 18 5 17.6 2 18.6Z M12.8 6.5C15.5 4.8 19 4.5 22 5.5V18.6C19 17.6 15.5 18 12.8 19.5Z"/>`,
  },
  {
    id: 'tv',
    label: 'TV',
    keywords: ['tv', 'show', 'series', 'sitcom', 'anime', 'drama', 'kdrama', 'cartoon', 'netflix', 'episode', 'television'],
    svg: `<path ${S} stroke-width="1.6" d="M12 7.5L8 3M12 7.5L16 3"/>
      <path fill-rule="evenodd" d="M3 7.5h18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z M3.3 9.6h13.4v8.8H3.3Z M19.8 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2Z M19.8 14.5a1 1 0 1 0 0 2a1 1 0 1 0 0-2Z"/>
      <path d="M6 20.5h3v1.5H6Z M15 20.5h3v1.5h-3Z"/>`,
  },
  {
    id: 'headphones',
    label: 'Headphones',
    keywords: ['music', 'playlist', 'genre', 'radio', 'listen', 'listening', 'producer', 'dj', 'mix'],
    svg: `<path ${S} stroke-width="2" d="M4 15v-3a8 8 0 0 1 16 0v3"/>
      <rect x="2.5" y="13" width="5" height="8" rx="1.6"/>
      <rect x="16.5" y="13" width="5" height="8" rx="1.6"/>`,
  },
  {
    id: 'mic',
    label: 'Microphone',
    keywords: ['podcast', 'karaoke', 'comedian', 'comedy', 'standup', 'speech', 'talk', 'interview'],
    svg: `<rect x="8.5" y="2" width="7" height="12" rx="3.5"/>
      <path ${S} stroke-width="1.8" d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>`,
  },
  {
    id: 'ticket',
    label: 'Ticket',
    keywords: ['concert', 'gig', 'event', 'festival', 'tour', 'musical', 'theatre', 'theater', 'play', 'ballet', 'opera'],
    svg: `<path fill-rule="evenodd" d="M3 6h18a1 1 0 0 1 1 1v3a2 2 0 0 0 0 4v3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-3a2 2 0 0 0 0-4V7a1 1 0 0 1 1-1Z M15.2 7.6h1.1v1.8h-1.1Z M15.2 11.1h1.1v1.8h-1.1Z M15.2 14.6h1.1v1.8h-1.1Z"/>`,
  },
  {
    id: 'web',
    label: 'Website',
    keywords: ['website', 'site', 'web', 'blog', 'internet', 'link', 'newsletter', 'url', 'online', 'youtube', 'youtuber', 'creator', 'streamer'],
    svg: `<path fill-rule="evenodd" d="M3 4h18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M2.8 8.5h18.4v9.3a.7.7 0 0 1-.7.7H3.5a.7.7 0 0 1-.7-.7Z M4.5 5.45a.75.75 0 1 0 0 1.5a.75.75 0 1 0 0-1.5Z M6.8 5.45a.75.75 0 1 0 0 1.5a.75.75 0 1 0 0-1.5Z M9.1 5.45a.75.75 0 1 0 0 1.5a.75.75 0 1 0 0-1.5Z"/>
      <path d="M5 11h9v1.4H5Z M5 13.8h12v1.4H5Z"/>`,
  },
  {
    id: 'phone',
    label: 'Phone / app',
    keywords: ['app', 'phone', 'gadget', 'tech', 'social', 'account', 'tiktok', 'instagram'],
    svg: `<path fill-rule="evenodd" d="M7 1.5h10a2 2 0 0 1 2 2v17a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-17a2 2 0 0 1 2-2Z M6.8 4.2h10.4v13.6H6.8Z M12 19.1a.9.9 0 1 0 0 1.8a.9.9 0 1 0 0-1.8Z"/>`,
  },
  {
    id: 'food',
    label: 'Food',
    keywords: ['food', 'restaurant', 'dish', 'meal', 'snack', 'recipe', 'eat', 'eats', 'dessert', 'cuisine', 'dinner', 'lunch', 'breakfast', 'pizza', 'sweet', 'candy'],
    svg: `<path ${S} stroke-width="1.6" d="M5 2.5v4.5M7.2 2.5v4.5M9.4 2.5v4.5M5 7c0 2.2 1 3.4 2.2 3.6c1.2-.2 2.2-1.4 2.2-3.6M7.2 10.6V21.5"/>
      <path d="M18.2 2c-3 1.6-3.6 6.8-3 10.5h2.1v9a1 1 0 0 0 2 0V2.8c0-.6-.5-1-1.1-.8Z"/>`,
  },
  {
    id: 'cup',
    label: 'Drink',
    keywords: ['drink', 'coffee', 'cafe', 'tea', 'cocktail', 'bar', 'beverage', 'wine', 'beer', 'matcha', 'boba'],
    svg: `<path d="M3.5 9h13v5.5a5.5 5.5 0 0 1-5.5 5.5h-2a5.5 5.5 0 0 1-5.5-5.5Z"/>
      <path ${S} stroke-width="1.8" d="M16.5 10.5h1.2a2.8 2.8 0 0 1 0 5.6h-1.6M8 6.5c-.8-.9-.8-1.8 0-2.7s.8-1.8 0-2.7M12 6.5c-.8-.9-.8-1.8 0-2.7s.8-1.8 0-2.7M2.5 22h16"/>`,
  },
  {
    id: 'pin',
    label: 'Place',
    keywords: ['place', 'city', 'cities', 'travel', 'destination', 'country', 'countries', 'trip', 'spot', 'vacation', 'holiday', 'location', 'neighbourhood', 'neighborhood', 'beach'],
    svg: `<path fill-rule="evenodd" d="M12 1.5c-4.1 0-7.2 3.1-7.2 7.2C4.8 14 12 22.5 12 22.5s7.2-8.5 7.2-13.8c0-4.1-3.1-7.2-7.2-7.2Z M12 6a2.7 2.7 0 1 0 0 5.4a2.7 2.7 0 1 0 0-5.4Z"/>`,
  },
  {
    id: 'camera',
    label: 'Camera',
    keywords: ['photo', 'photographer', 'photography', 'picture', 'pic', 'selfie', 'camera'],
    svg: `<path fill-rule="evenodd" d="M4 7h3l1.6-2.4h6.8L17 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z M12 8.9a4.3 4.3 0 1 0 0 8.6a4.3 4.3 0 1 0 0-8.6Z M12 10.6a2.6 2.6 0 1 1 0 5.2a2.6 2.6 0 1 1 0-5.2Z M18.5 8.9a.9.9 0 1 0 0 1.8a.9.9 0 1 0 0-1.8Z"/>`,
  },
  {
    id: 'palette',
    label: 'Art',
    keywords: ['art', 'painting', 'painter', 'museum', 'gallery', 'galleries', 'artwork', 'illustrator', 'drawing', 'design', 'designer'],
    svg: `<path fill-rule="evenodd" d="M12 2.5C6.5 2.5 2 6.6 2 11.8C2 17 6.3 21.5 11.4 21.5c1.6 0 2.3-1 2.3-2.1c0-1.3-1-1.7-1-2.9c0-1.1.9-1.9 2-1.9h2.4c2.9 0 5.3-2.3 5.3-5.2C22 5.8 17.5 2.5 12 2.5Z M7 10.7a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3Z M8.3 6.1a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3Z M12.6 4.3a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3Z M17 6.3a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3Z"/>`,
  },
  {
    id: 'quote',
    label: 'Quote',
    keywords: ['quote', 'lyric', 'poem', 'poetry', 'poet', 'line', 'saying', 'word', 'phrase', 'motto'],
    svg: `<path d="M3 19v-5C3 9.4 5.2 6.3 9.6 5.2l.7 1.7C7.9 7.8 6.8 9.5 6.7 11.6H10V19Z M13 19v-5c0-4.6 2.2-7.7 6.6-8.8l.7 1.7c-2.4.9-3.5 2.6-3.6 4.7H20V19Z"/>`,
  },
  {
    id: 'heart',
    label: 'Heart',
    keywords: ['love', 'crush', 'people', 'person', 'friend', 'romance', 'couple', 'ship', 'heart'],
    svg: `<path d="M12 21C12 21 2 14.5 2 8.2C2 5.3 4.3 3 7 3C9 3 10.8 4.2 12 6C13.2 4.2 15 3 17 3C19.7 3 22 5.3 22 8.2C22 14.5 12 21 12 21Z"/>`,
  },
  {
    id: 'star',
    label: 'Star',
    keywords: ['star', 'celebrity', 'celebrities', 'icon', 'legend', 'goat'],
    svg: `<path d="M12 2.5l2.9 6l6.6.8l-4.8 4.6l1.2 6.5L12 17.3l-5.9 3.1l1.2-6.5L2.5 9.3l6.6-.8Z"/>`,
  },
  {
    id: 'hero',
    label: 'Hero',
    keywords: ['hero', 'heroes', 'superhero', 'heroine', 'villain', 'avenger', 'vigilante', 'sidekick'],
    // Caped figure, hands on hips. The mask cuts a thin gap around the body so the
    // cape reads as separate. A function, because each copy needs its own mask id.
    svg: (id) => {
      const head = '<circle cx="12" cy="4.4" r="2.5"/>';
      const torso = 'M9.2 7.4h5.6l-.4 6.4H9.6Z';
      const legs = 'M9.6 13.4h2.1v8.2H9.4Z M12.3 13.4h2.1l.2 8.2h-2.3Z';
      const arms = 'M9.4 8.4L6.6 11.3L9.6 13.4M14.6 8.4L17.4 11.3L14.4 13.4';
      return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#fff"/>
          <g fill="#000" stroke="#000" stroke-width="1.7" stroke-linejoin="round">${head}<path d="${torso}"/><path d="${legs}"/></g>
          <path d="${arms}" fill="none" stroke="#000" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
        </mask>
        <path mask="url(#${id})" d="M8.4 7.2h7.2c2.6 2.6 4.6 8.4 6 14.6c-3.2-1-6.4-.6-9.6.1c-3.2-.7-6.4-1.1-9.6-.1c1.4-6.2 3.4-12 6-14.6Z"/>
        ${head}
        <path fill-rule="evenodd" d="${torso} M12 8.5l1.3 1.6L12 11.7l-1.3-1.6Z"/>
        <path d="${legs}"/>
        <path ${S} stroke-width="1.9" d="${arms}"/>`;
    },
  },
  {
    id: 'hanger',
    label: 'Fashion',
    keywords: ['fashion', 'clothes', 'clothing', 'outfit', 'brand', 'style', 'wardrobe', 'shoe', 'sneaker', 'shop', 'store', 'shopping'],
    svg: `<path ${S} stroke-width="1.7" d="M10 5.2a2 2 0 1 1 2 2.2v1.6L2.8 16.2a1 1 0 0 0 .6 1.8h17.2a1 1 0 0 0 .6-1.8L12 9"/>`,
  },
  {
    id: 'ball',
    label: 'Sport',
    keywords: ['sport', 'team', 'athlete', 'player', 'club', 'football', 'soccer', 'basketball', 'tennis', 'league', 'match', 'workout', 'fitness'],
    svg: `<path ${S} stroke-width="1.6" d="M12 2.5a9.5 9.5 0 1 1 0 19a9.5 9.5 0 1 1 0-19ZM2.5 12h19M12 2.5v19M5.3 5.3c2.6 2.6 2.6 10.8 0 13.4M18.7 5.3c-2.6 2.6-2.6 10.8 0 13.4"/>`,
  },
  {
    id: 'paw',
    label: 'Pets',
    keywords: ['pet', 'animal', 'dog', 'cat', 'puppy', 'kitten', 'bird', 'creature'],
    svg: `<ellipse cx="12" cy="16.3" rx="4.8" ry="4"/>
      <ellipse cx="5.4" cy="10.6" rx="1.9" ry="2.4" transform="rotate(-20 5.4 10.6)"/>
      <ellipse cx="9.4" cy="6.4" rx="1.9" ry="2.5" transform="rotate(-6 9.4 6.4)"/>
      <ellipse cx="14.6" cy="6.4" rx="1.9" ry="2.5" transform="rotate(6 14.6 6.4)"/>
      <ellipse cx="18.6" cy="10.6" rx="1.9" ry="2.4" transform="rotate(20 18.6 10.6)"/>`,
  },
  {
    id: 'leaf',
    label: 'Nature',
    keywords: ['plant', 'flower', 'garden', 'nature', 'tree', 'hike', 'park', 'outdoor', 'season'],
    svg: `<path d="M6 18C5.6 9.6 10.6 4.4 20.5 3.5C20.4 13.2 15 18.6 6.5 18.5Z"/>
      <path ${S} stroke-width="1.7" d="M3 21.5L11.5 13"/>`,
  },
];

const BY_ID = Object.fromEntries(ICONS.map((i) => [i.id, i]));
export const getIcon = (id) => BY_ID[id] || null;

// Map every keyword to its icon once.
const KEYWORDS = new Map();
for (const icon of ICONS) for (const k of icon.keywords) if (!KEYWORDS.has(k)) KEYWORDS.set(k, icon.id);

// Pick an icon from a category name: the first word that matches a keyword wins,
// so "Songs from movies" gets a note and "Comfort films" gets a projector.
export function guessIcon(title) {
  const words = title.toLowerCase().replace(/[-']/g, '').split(/[^a-z]+/).filter(Boolean);
  for (const w of words) {
    const candidates = [w, w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, '')];
    for (const c of candidates) if (KEYWORDS.has(c)) return KEYWORDS.get(c);
  }
  return null;
}

// Category icon setting: 'auto' (guess from the name), 'none', or an icon id.
export function resolveIcon(setting, title) {
  if (setting === 'none') return null;
  if (setting && setting !== 'auto' && BY_ID[setting]) return setting;
  return guessIcon(title);
}

let uid = 0;
export function iconSvg(id, className = 'icon') {
  const icon = BY_ID[id];
  if (!icon) return null;
  const markup = typeof icon.svg === 'function' ? icon.svg(`icon-mask-${++uid}`) : icon.svg;
  const t = document.createElement('template');
  t.innerHTML = `<svg class="${className}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${markup}</svg>`;
  return t.content.firstChild;
}
