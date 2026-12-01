import './styles/fonts.css';
import './styles/app.css';
import { BRAND } from './brand.js';
import { load, createStore } from './state.js';
import { mountEditor } from './editor.js';
import { mountPreview } from './preview.js';
import { mountStylePanel } from './style-panel.js';
import { mountDataActions } from './data-actions.js';
import { renderBlob, saveBlob, canShareFiles, sharePng, fileName } from './export.js';
import { encodeState, decodeHash, hasSharedList, linkFor } from './link.js';
import { getSize } from './sizes.js';

document.title = `${BRAND.name}: make a card of your favourites`;
document.querySelector('.app-header h1').textContent = BRAND.name;

const $ = (id) => document.getElementById(id);
const store = createStore(load());
const editor = mountEditor($('editor'), store);
const stylePanel = mountStylePanel($('style-panel'), store);

// Import / export .txt and Clear all, under the editor.
const dataActions = mountDataActions($('data-actions'), store, {
  onReplace: () => {
    editor.rerender();
    stylePanel.refresh();
  },
});

const downloadBtn = $('download');
const shareBtn = $('share');
const copyBtn = $('copy-link');
const shareStatus = $('share-status');
const sizeNote = $('size-note');
const notice = $('notice');
const canShare = canShareFiles();
shareBtn.hidden = !canShare;

const status = (message) => {
  shareStatus.hidden = !message || (Array.isArray(message) && !message.length);
  shareStatus.replaceChildren(...[message].flat().filter(Boolean));
};

// ---------- The card image ----------
// Rendered once per version of the card and reused by Download and Share.
let renderId = 0; // bumps every time the preview re-renders
let job = null; // { id, promise, blob } for the current version
let prerenderTimer = 0;
let busy = false;
let preview = null;

function cardImage() {
  if (job?.id === renderId) return job.promise;
  const j = { id: renderId, blob: null };
  j.promise = renderBlob(preview.getCard(), preview.getSize()).then((blob) => {
    if (!blob) throw new Error('Export produced no image');
    j.blob = blob;
    return blob;
  });
  j.promise.catch(() => {
    if (job === j) job = null;
  });
  job = j;
  return j.promise;
}

function setBusy(btn, label) {
  busy = Boolean(btn);
  const fits = preview?.fits() ?? true;
  for (const b of [downloadBtn, shareBtn]) b.disabled = busy || !fits;
  if (btn) {
    btn.dataset.label = btn.textContent;
    btn.textContent = label;
  } else {
    for (const b of [downloadBtn, shareBtn]) if (b.dataset.label) b.textContent = b.dataset.label;
  }
}

// Download and Share are blocked while the card doesn't fit (the warning explains why).
preview = mountPreview(
  {
    stage: $('stage'),
    warning: $('fit-warning'),
    onRender: ({ fits, size }) => {
      renderId++;
      // Tell people the real export size when the card has grown past the preset.
      const grown = size.height > getSize(size.key).height;
      sizeNote.hidden = !grown;
      sizeNote.textContent = grown ? `Grown to ${size.width} × ${size.height} px. Scroll the preview to see it all.` : '';
      if (busy) return;
      for (const b of [downloadBtn, shareBtn]) {
        b.disabled = !fits;
        b.title = fits ? '' : 'Make it fit first: see the message above';
      }
      // Where sharing is possible, get the image ready once typing pauses, so a
      // tap on Share can open the share sheet straight away (Safari requires that).
      clearTimeout(prerenderTimer);
      if (canShare && fits) prerenderTimer = setTimeout(() => cardImage().catch(() => {}), 1500);
    },
  },
  store
);

downloadBtn.addEventListener('click', async () => {
  if (!preview.fits() || busy) return;
  setBusy(downloadBtn, 'Preparing…');
  try {
    saveBlob(await cardImage(), fileName(store.get()));
  } catch (err) {
    console.error(err);
    status('Sorry, the image could not be created. Please try again.');
  } finally {
    setBusy(null);
  }
});

async function share(blob) {
  try {
    await sharePng(blob, fileName(store.get()), BRAND.name);
    status('');
  } catch (err) {
    if (err.name === 'AbortError') return; // closed the share sheet
    if (err.name === 'NotAllowedError') {
      // The image took too long, so the browser no longer counts this as a tap.
      status('Your image is ready. Tap Share again to send it.');
      return;
    }
    console.error(err);
    saveBlob(blob, fileName(store.get()));
    status("Sharing didn't work here, so the image was downloaded instead.");
  }
}

shareBtn.addEventListener('click', async () => {
  if (!preview.fits() || busy) return;
  // Ready already: open the share sheet without any delay.
  if (job?.id === renderId && job.blob) return share(job.blob);
  setBusy(shareBtn, 'Preparing…');
  let blob;
  try {
    blob = await cardImage();
  } catch (err) {
    console.error(err);
    status('Sorry, the image could not be created. Please try again.');
    return;
  } finally {
    setBusy(null);
  }
  share(blob);
});

// ---------- Copy link ----------
// The link is kept up to date in the background, so copying happens right on
// the tap (some browsers only allow clipboard access then).
let link = null; // { value, promise }
let linkTimer = 0;
function currentLink() {
  if (!link) {
    const l = { value: null };
    l.promise = encodeState(store.get()).then((frag) => (l.value = linkFor(frag)));
    link = l;
  }
  return link;
}
store.subscribe(() => {
  link = null;
  clearTimeout(linkTimer);
  linkTimer = setTimeout(currentLink, 300);
});
currentLink();

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, or pages not on https: try the old way.
    const ta = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

copyBtn.addEventListener('click', async () => {
  const l = currentLink();
  const value = l.value ?? (await l.promise);
  if (await copyText(value)) {
    status('Link copied. Whoever opens it gets their own copy of this list to view or edit.');
  } else {
    // Couldn't copy automatically: show the link so it can be copied by hand.
    const box = Object.assign(document.createElement('input'), { value, readOnly: true, className: 'link-box' });
    status(['Copy this link:', box]);
    box.focus();
    box.select();
  }
});

// ---------- Opening a shared link ----------
const listKey = (s) =>
  JSON.stringify([s.name, s.subtitle, s.footer, s.smallPrint, s.template, s.size, s.grow, s.accent, s.categories]);
const isEmpty = (s) => !s.name.trim() && !s.categories.some((c) => c.title.trim() || c.items.some((i) => i.trim()));

async function openSharedLink() {
  if (!hasSharedList(location.hash)) return;
  const hash = location.hash;
  // Take the list out of the address bar, so reloading later doesn't bring the
  // shared version back over the user's edits (it's saved locally instead).
  history.replaceState(null, '', location.pathname + location.search);
  try {
    const next = await decodeHash(hash);
    const current = store.get();
    if (listKey(next) === listKey(current)) return; // already showing this list
    if (isEmpty(current)) {
      dataActions.replace(next, 'Opened a shared list. Change anything to make it yours. ', { undo: false, el: notice });
    } else {
      dataActions.replace(next, 'Opened a shared list. It replaced the list you had here. ', { el: notice });
    }
  } catch (err) {
    dataActions.say(err.message, { error: true, el: notice });
  }
}
openSharedLink();
window.addEventListener('hashchange', openSharedLink);
