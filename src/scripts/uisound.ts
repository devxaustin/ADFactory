// Hooks the interface sounds (sound.ts) into the site. One set of listeners on the document, so new
// buttons get their beep with no extra code. Loaded on every page through crt.ts.
import { sfx, isEnabled, setEnabled } from './sound';

const PRESS = 'button, .btn, a[data-nav], .menu-row, [role="button"]';
// Quiz answers play their own right/wrong sound instead (study.ts)
const SKIP = '[data-sound], .st-choice';

document.addEventListener(
  'pointerdown',
  (e) => {
    const el = (e.target as Element | null)?.closest?.(PRESS);
    if (!el || el.matches(SKIP) || (el as HTMLButtonElement).disabled) return;
    sfx(el.matches('a[data-nav="menu"]') ? 'back' : 'press');
  },
  { passive: true },
);

// Mouse hover: a faint tick when the pointer lands on something pressable
document.addEventListener(
  'pointerover',
  (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = (e.target as Element | null)?.closest?.('.menu-row, .btn, a[data-nav]');
    if (!el || el.matches(SKIP)) return;
    if (e.relatedTarget instanceof Node && el.contains(e.relatedTarget)) return;
    sfx('tick');
  },
  { passive: true },
);

// Keyboard steps through the menu
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (document.documentElement.dataset.pane !== 'menu') return;
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') sfx('tick');
});

// Swiping a 3D object on a phone
document.addEventListener('stage:swipe', () => sfx('tick'));

// Projects: opening a category and stepping back out
let level = '';
document.addEventListener('proj:state', (e) => {
  const next = (e as CustomEvent).detail?.level as string | undefined;
  if (!next || next === level) return;
  if (level) sfx(next === 'open' ? 'open' : 'back');
  level = next;
});

// The Sound buttons (one in the corner on desktop, one in the top strip on phones)
const toggles = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-sound]'));
const paint = () => {
  const on = isEnabled();
  for (const b of toggles) {
    b.setAttribute('aria-pressed', String(on));
    b.dataset.state = on ? 'on' : 'off';
    const label = b.querySelector('[data-sound-label]');
    if (label) label.textContent = on ? 'Sound on' : 'Sound off';
    b.setAttribute('aria-label', on ? 'Sound on. Turn off' : 'Sound off. Turn on');
  }
};
for (const b of toggles) b.addEventListener('click', () => setEnabled(!isEnabled()));
document.addEventListener('sound:change', paint);
paint();
