import { sanitize } from './state.js';

// Shareable links. The whole list lives in the URL hash, which browsers never
// send to a server:
//
//   https://…/#z=<base64url of deflate-compressed JSON>
//   https://…/#d=<base64url of plain JSON>   (browsers without CompressionStream)
//
// The JSON uses short keys and leaves out defaults to keep links short. Loaded
// links always go through sanitize(), so a hand-edited link can't break the app.

const MAX_HASH = 30_000; // characters; real lists are a few thousand at most
const MAX_JSON = 200_000; // bytes after decompression (guards against zip bombs)

function toCompact(s) {
  const o = { v: 1, n: s.name || undefined, d: s.date, t: s.template, z: s.size, a: s.accent };
  if (s.grow) o.g = 1;
  if (s.subtitle != null) o.s = s.subtitle;
  if (s.footer != null) o.f = s.footer;
  if (s.smallPrint != null) o.p = s.smallPrint;
  // Each list: [title, icon ('' = pick automatically), ...items]
  o.c = s.categories.map((c) => [c.title.trim(), c.icon === 'auto' ? '' : c.icon, ...c.items.map((i) => i.trim()).filter(Boolean)]);
  return o;
}

function fromCompact(o) {
  if (!o || typeof o !== 'object') throw new Error('bad data');
  return {
    name: o.n ?? '',
    subtitle: o.s ?? null,
    footer: o.f ?? null,
    smallPrint: o.p ?? null,
    date: o.d,
    template: o.t,
    size: o.z,
    grow: o.g === 1,
    accent: o.a,
    categories: (Array.isArray(o.c) ? o.c : [])
      .filter(Array.isArray)
      .map(([title, icon, ...items]) => ({ title, icon: icon || 'auto', items })),
  };
}

function toBase64url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64url(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

// Run bytes through a (de)compression stream, stopping if the output gets too big.
async function transform(bytes, stream, limit = Infinity) {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > limit) {
      reader.cancel();
      throw new Error('too big');
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

const canCompress = typeof CompressionStream === 'function';

// The part after "#" for a state, e.g. "z=eJyr…".
export async function encodeState(state) {
  const json = new TextEncoder().encode(JSON.stringify(toCompact(state)));
  if (canCompress) {
    try {
      return `z=${toBase64url(await transform(json, new CompressionStream('deflate')))}`;
    } catch {
      // Fall through to the uncompressed form.
    }
  }
  return `d=${toBase64url(json)}`;
}

export const linkFor = (fragment) => `${location.origin}${location.pathname}#${fragment}`;

// Is there a shared list in this hash? (Cheap check, no decoding.)
export const hasSharedList = (hash) => /^#[dz]=/.test(hash);

// Decode a hash into a full, valid state. Throws an Error with a message for the user.
export async function decodeHash(hash) {
  const m = hash.match(/^#([dz])=([A-Za-z0-9_-]+)$/);
  if (!m || m[2].length > MAX_HASH) throw new Error('This link looks incomplete or damaged.');
  try {
    let bytes = fromBase64url(m[2]);
    if (m[1] === 'z') {
      if (typeof DecompressionStream !== 'function') {
        throw new Error('old-browser');
      }
      bytes = await transform(bytes, new DecompressionStream('deflate'), MAX_JSON);
    }
    if (bytes.length > MAX_JSON) throw new Error('too big');
    return sanitize(fromCompact(JSON.parse(new TextDecoder().decode(bytes))));
  } catch (err) {
    if (err.message === 'old-browser') throw new Error('This browser is too old to open this link. Try an up-to-date browser.');
    throw new Error('This link looks incomplete or damaged. Ask for it to be sent again.');
  }
}
