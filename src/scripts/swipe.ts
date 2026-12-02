// Touch gestures for phones and tablets. A swipe has exactly one meaning, so gestures can never fight:
//
//   swipe sideways on a 3D object (home, projects)  -> browse what it shows: next/previous menu line or category
//   swipe sideways on the TV picture (media)         -> change the channel
//   anywhere else                                    -> nothing (the page just scrolls)
//
// Moving between screens is the job of the tab bar along the bottom (Base.astro), and stepping back out of
// a Projects category is the Back button. Neither depends on a hidden gesture, so nobody can get lost.
// Left swipe = next, right swipe = previous. Not handled here: the About/Contact models (they spin when
// dragged sideways, and scroll the page when dragged up or down) and sliders (they drag themselves).
// A swipe never opens whatever it ended on: the click that follows it is swallowed.

const MOBILE = matchMedia('not all and (min-width: 1000px) and (min-height: 560px) and (pointer: fine)');
const root = document.documentElement;

const MIN_X = 56; // px of sideways travel
const MAX_MS = 900;

type Zone = 'stage' | 'tv' | 'body';
let start: { id: number; x: number; y: number; t: number; zone: Zone } | null = null;
let swallowUntil = 0;

function inside(el: Element | null, x: number, y: number) {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}

function zoneAt(x: number, y: number): Zone {
  // The stages ignore pointer events (so the page behind keeps scrolling), so match by position instead.
  const pane = document.querySelector<HTMLElement>('.pane:not([hidden])');
  if (inside(pane?.querySelector('[data-swipe="stage"]') ?? null, x, y)) return 'stage';
  if (inside(pane?.querySelector('[data-swipe="tv"]') ?? null, x, y)) return 'tv';
  return 'body';
}

document.addEventListener(
  'pointerdown',
  (e) => {
    start = null;
    if (!MOBILE.matches || e.pointerType === 'mouse' || !e.isPrimary) return;
    if ((e.target as Element).closest('input, textarea, select, .model-stage, [data-no-swipe]')) return;
    start = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), zone: zoneAt(e.clientX, e.clientY) };
  },
  { passive: true },
);

document.addEventListener('pointercancel', () => (start = null), { passive: true });

document.addEventListener(
  'pointerup',
  (e) => {
    const s = start;
    start = null;
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) < MIN_X || Math.abs(dx) < Math.abs(dy) * 1.5 || performance.now() - s.t > MAX_MS) return;

    const dir = dx < 0 ? 1 : -1; // 1 = next, -1 = previous
    const pane = root.dataset.pane ?? 'menu';
    let used = true;

    const inOpenCategory = pane === 'projects' && root.dataset.projLevel === 'open';
    if (s.zone === 'stage' && !inOpenCategory) {
      document.dispatchEvent(new CustomEvent('stage:swipe', { detail: { dir, pane } }));
    } else if (s.zone === 'tv') {
      document.querySelector<HTMLButtonElement>(`[data-tv-step="${dir}"]`)?.click();
    } else {
      used = false; // nothing to browse here, so the touch is left alone
    }
    if (used) swallowUntil = performance.now() + 400;
  },
  { passive: true },
);

window.addEventListener(
  'click',
  (e) => {
    if (performance.now() < swallowUntil) {
      e.preventDefault();
      e.stopPropagation();
    }
  },
  true,
);
