import { toBlob } from 'html-to-image';

export async function renderBlob(card, size) {
  await document.fonts.ready;
  const opts = {
    width: size.width,
    height: size.height,
    canvasWidth: size.width,
    canvasHeight: size.height,
    pixelRatio: 1, // the card is already at real size; don't double it on retina screens
    style: { transform: 'none' }, // undo the preview scaling on the cloned card
  };
  // Safari sometimes drops embedded fonts on the first pass, so render once to warm up.
  await toBlob(card, opts);
  return toBlob(card, opts);
}

export function fileName(state) {
  const who = (state.name || 'list').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'list';
  return `mycard-${who}-${state.date}.png`;
}

export function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Can this browser share image files to other apps (Web Share API)?
// True on iPhone/iPad Safari and most Android browsers; false on many desktops.
// Needs a secure page (https or localhost).
export function canShareFiles() {
  try {
    const probe = new File([new Uint8Array(1)], 'card.png', { type: 'image/png' });
    return typeof navigator.share === 'function' && Boolean(navigator.canShare?.({ files: [probe] }));
  } catch {
    return false;
  }
}

// Opens the share sheet with the PNG. Must run straight from a tap: browsers
// (Safari especially) refuse if too much time passed since the tap.
export function sharePng(blob, name, title) {
  const file = new File([blob], name, { type: 'image/png' });
  return navigator.share({ files: [file], title });
}
