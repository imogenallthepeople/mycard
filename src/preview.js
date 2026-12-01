import { renderable } from './state.js';
import { getSize } from './sizes.js';
import { getTemplate } from './templates/index.js';

// The card is built at its real pixel size. The on-screen preview is that same
// element scaled down with CSS transform, so preview and export always match.
//
// Fit logic, per render:
//   1. For each layout the template offers (e.g. 1–6 columns), find the largest
//      font size at which everything fits, and count how many items get cut off
//      with "…" at that size.
//   2. Score each fitting layout: +1 per item cut off, +3 per pixel of text below
//      the template's "comfortable" size. Lowest score wins; ties go to fewer
//      columns. So a layout only goes wider when that saves a lot of cut-offs or
//      keeps the text readable.
//   3. If nothing fits even at the minimum size, show a warning and block
//      download (never clip silently).
//
// "Grow to fit" (state.grow): text never shrinks below the template's `grow`
// size. Each layout is also measured at that size with no height limit, keeping
// the card's width. Those taller options join the same scoring, at +4 per extra
// preset-height of length. So the card only gets longer when that saves
// cut-offs, and picks the column count that balances length and cut-offs.
export function mountPreview({ stage, warning, onRender }, store) {
  let card = null;
  let base = null; // the chosen size preset
  let size = null; // what's actually rendered/exported (taller than base when grown)
  let queued = false;

  const fitsNow = () =>
    card.scrollHeight <= card.clientHeight + 1 && card.scrollWidth <= card.clientWidth + 1;

  const setFs = (fs) => card.style.setProperty('--fs', `${fs}px`);

  // Largest whole-pixel font size that fits, or null if even the minimum overflows.
  function largestFit({ max, min }) {
    setFs(min);
    if (!fitsNow()) return null;
    let lo = min; // known to fit
    let hi = Math.max(min, max);
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      setFs(mid);
      if (fitsNow()) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }

  function build(template, data, layout, tall = false) {
    card = template.render(data, base, layout);
    card.style.transformOrigin = '0 0';
    if (tall) {
      // Height follows the content, but never shorter than the preset.
      card.style.height = 'auto';
      card.style.minHeight = `${base.height}px`;
    }
    stage.replaceChildren(card);
  }

  function scale() {
    if (!card) return;
    const wrap = stage.parentElement;
    const avail = wrap.clientWidth;
    // The card gets whatever height the preview panel's other controls leave
    // free on screen (32px: the panel's sticky offset plus a little air).
    const panel = wrap.parentElement;
    const chrome = panel.offsetHeight - wrap.offsetHeight;
    // Side-by-side layout: also leave room for the page header above the panel,
    // so Download/Share are on screen without scrolling. Stacked (phone)
    // layout: the panel is further down the page anyway, so just fit the screen.
    const stacked = window.matchMedia('(max-width: 760px)').matches;
    const top = stacked ? 16 : panel.getBoundingClientRect().top + window.scrollY;
    const maxH = Math.max(320, window.innerHeight - top - chrome - 16);
    wrap.style.maxHeight = `${maxH}px`;
    // Scale by the preset's height, so a grown card shows at the same width as
    // a normal one and the preview scrolls for the extra length.
    const s = Math.min(avail / base.width, maxH / base.height, 1);
    stage.style.width = `${size.width * s}px`;
    stage.style.height = `${size.height * s}px`;
    card.style.transform = `scale(${s})`;
  }

  // Lowest score wins; stable sort, so on a tie the earlier layout (fewer columns) wins.
  const best = (options, score) => [...options].sort((a, b) => score(a) - score(b))[0] ?? null;

  function render() {
    queued = false;
    const state = store.get();
    const template = getTemplate(state.template);
    const data = renderable(state);
    base = getSize(state.size);

    const fontSize = template.fontSize;
    const comfortable = fontSize.comfortable ?? fontSize.min;
    const growFs = Math.max(fontSize.min, fontSize.grow ?? comfortable);
    const layouts = template.layouts?.(base, data) ?? [undefined];

    // 1–2. Fixed height: biggest text that fits, per layout.
    const minFs = state.grow ? growFs : fontSize.min;
    const fitting = []; // { layout, fs, cut }, in the template's order (fewest columns first)
    for (const layout of layouts) {
      build(template, data, layout);
      const fs = largestFit({ max: fontSize.max, min: minFs });
      if (fs == null) continue;
      setFs(fs);
      fitting.push({ layout, fs, cut: template.truncated?.(card) ?? 0 });
    }
    // Grow to fit: also try each layout at the grow size with no height limit.
    // Only lengths past the preset count; shorter ones are already covered above
    // (at the same or bigger text).
    if (state.grow) {
      for (const layout of layouts) {
        build(template, data, layout, true);
        setFs(growFs);
        const height = card.offsetHeight;
        if (height <= base.height || card.scrollWidth > card.clientWidth + 1) continue;
        fitting.push({ layout, fs: growFs, tall: true, height, cut: template.truncated?.(card) ?? 0 });
      }
    }

    const SMALL_TEXT_PENALTY = 3; // one px below "comfortable" costs as much as 3 cut-off items
    const LENGTH_PENALTY = 4; // one extra preset-height of length costs as much as 4 cut-off items
    const score = (f) =>
      f.cut +
      Math.max(0, comfortable - f.fs) * SMALL_TEXT_PENALTY +
      (f.tall ? ((f.height - base.height) / base.height) * LENGTH_PENALTY : 0);
    let chosen = best(fitting, score);

    const fits = Boolean(chosen);
    // Nothing fits: show the most compact layout at the smallest size, plus the warning.
    if (!chosen) chosen = { layout: layouts[layouts.length - 1], fs: fontSize.min };
    build(template, data, chosen.layout, chosen.tall);
    setFs(chosen.fs);
    template.finalize?.(card); // template-specific touch-ups that depend on the final font size

    size = base;
    if (chosen.tall) {
      // Lock the measured height so the export is exactly what the preview shows.
      const height = card.offsetHeight;
      card.style.height = `${height}px`;
      size = { ...base, height };
    }

    warning.hidden = fits;
    if (!fits) {
      warning.textContent =
        state.size === 'story'
          ? 'Too much to fit on the card. Remove some items or a category, or turn on "Grow to fit".'
          : `Too much for ${base.label}. Try Story or "Grow to fit", or remove some items or a category.`;
    }
    scale();
    onRender?.({ fits, layout: chosen.layout, fontSize: chosen.fs, size });
  }

  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(render);
  };

  store.subscribe(schedule);
  new ResizeObserver(scale).observe(stage.parentElement);
  window.addEventListener('resize', scale);
  render();
  // Fonts load lazily; measure again once they're in, since they change text widths.
  document.fonts.ready.then(schedule);

  return {
    getCard: () => card,
    getSize: () => size,
    fits: () => warning.hidden,
  };
}
