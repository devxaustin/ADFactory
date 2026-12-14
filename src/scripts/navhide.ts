// Desktop only: the bottom navigation (Menu) is tucked away behind a small tab at the bottom of the screen.
// Click the tab to open it. It closes by itself when the pointer wanders off, or when you click the tab again or pick a page.
const desktop = window.matchMedia('(min-width:1000px) and (min-height:560px) and (pointer:fine)');
const root = document.documentElement;
const tab = document.querySelector<HTMLElement>('.nav-tab');
const bar = () => document.querySelector<HTMLElement>('.osd');
const NEAR = 110; // px of slack above the bar before it counts as "left"
let timer = 0;

const hide = () => {
  clearTimeout(timer);
  root.dataset.navhide = '1';
};
const show = () => {
  const b = bar();
  if (b) root.style.setProperty('--navh', `${b.offsetHeight}px`);
  delete root.dataset.navhide;
};
const isOpen = () => !root.dataset.navhide;

root.dataset.navhide = '1';
tab?.addEventListener('click', () => (isOpen() ? hide() : show()));

// Close when the pointer leaves the vicinity of the bar (and its tab)
document.addEventListener('mousemove', (e) => {
  if (!isOpen() || !desktop.matches) return;
  const b = bar();
  if (!b) return;
  const top = b.getBoundingClientRect().top - NEAR;
  if (e.clientY < top) {
    if (!timer) timer = window.setTimeout(hide, 250);
  } else {
    clearTimeout(timer);
    timer = 0;
  }
});
document.addEventListener('mouseleave', hide);
// Tabbing into the bar opens it so keyboard users can reach it; leaving it closes it again
bar()?.addEventListener('focusin', () => {
  if (!isOpen()) show();
});
bar()?.addEventListener('focusout', (e) => {
  if (!bar()?.contains(e.relatedTarget as Node)) hide();
});
bar()?.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('a')) hide();
});
new MutationObserver(hide).observe(root, { attributes: true, attributeFilter: ['data-pane'] });
desktop.addEventListener('change', hide);
