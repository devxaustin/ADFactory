// The channel menu on the Contact screen (markup: components/ContactMenu.astro).
//
//   click a channel     -> launch popup: Start opens the link, Wii Menu goes back
//   Messages channel    -> popup with the email address: Send Email opens your mail app, Copy copies it
//   Esc                 -> closes the popup first; Esc again goes back to the site menu as usual
//
// Channels are real <a> tags, so middle-click, ctrl/cmd-click and no-JS still just open the link.
import { sfx } from './sound';
import { go as showScreen } from './router';

const root = document.querySelector<HTMLElement>('[data-wii]');
if (root) init(root);

function init(root: HTMLElement) {
  const email = root.dataset.email ?? '';
  const pop = root.querySelector<HTMLElement>('[data-pop]')!;
  const popTile = pop.querySelector<HTMLElement>('[data-pop-tile]')!;
  const popTitle = pop.querySelector<HTMLElement>('[data-pop-title]')!;
  const popSub = pop.querySelector<HTMLElement>('[data-pop-sub]')!;
  const go = pop.querySelector<HTMLAnchorElement>('[data-pop-go]')!;
  const copy = pop.querySelector<HTMLButtonElement>('[data-pop-copy]')!;
  const close = pop.querySelector<HTMLButtonElement>('[data-pop-close]')!;
  const panel = pop.querySelector<HTMLElement>('[data-pop-panel]')!;
  const card = pop.querySelector<HTMLElement>('[data-pop-card]')!;
  const btns = pop.querySelector<HTMLElement>('[data-pop-btns]')!;
  const prev = pop.querySelector<HTMLButtonElement>('[data-pop-prev]')!;
  const next = pop.querySelector<HTMLButtonElement>('[data-pop-next]')!;
  const tab = pop.querySelector<HTMLElement>('[data-pop-tab]')!;
  const grid = root.querySelector<HTMLElement>('.wii-grid')!;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)');
  const plain = (e: MouseEvent) => e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;

  let opener: HTMLElement | null = null;
  let copyTimer = 0;

  const isOpen = () => !pop.hidden;

  function fillChannel(from: HTMLElement) {
    const face = from.querySelector('.wii-face');
    const rim = from.querySelector('.wii-rim');
    const isMail = from.dataset.icon === 'mail';
    popTile.dataset.icon = from.dataset.icon ?? '';
    popTile.replaceChildren(...[face, rim].map((n) => n!.cloneNode(true)));
    popTitle.textContent = isMail ? 'Message Board' : from.dataset.label ?? '';
    popSub.textContent = from.dataset.text ?? '';
    tab.textContent = popTitle.textContent;
    go.href = from.getAttribute('href') ?? '#';
    if (isMail) go.removeAttribute('target');
    else go.target = '_blank';
    go.textContent = isMail ? 'Send Email' : 'Start';
    copy.hidden = !isMail;
    copy.textContent = 'Copy address';
    clearTimeout(copyTimer);
  }

  // The blue arrows (and the left/right keys) flip to the neighbouring channel without going back to the grid
  const tiles = () => Array.from(root.querySelectorAll<HTMLElement>('a.wii-ch:not(.wii-pop-tile)'));
  function step(dir: number) {
    const list = tiles();
    const i = opener ? list.indexOf(opener) : -1;
    if (i < 0 || list.length < 2 || closing) return;
    const next = list[(i + dir + list.length) % list.length];
    opener.classList.remove('is-press');
    next.classList.add('is-press');
    opener = next;
    fillChannel(next);
    sfx('tick');
    if (!REDUCE.matches) {
      card.animate([{ opacity: 0, transform: `translateX(${dir * 6}%)` }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.25,1)' });
      btns.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 200 });
    }
  }
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));

  function show(from: HTMLElement) {
    opener = from;
    fillChannel(from);
    prev.hidden = next.hidden = false;
    root.classList.add('is-channel'); // the bottom bar steps aside while a channel is open
    pop.hidden = false;
    go.focus({ preventScroll: true });
    openAnim(from);
  }

  // The panel grows out of the pressed tile (or button) to fill the screen, content fades in behind it
  const rel = (el: HTMLElement) => {
    const p = pop.getBoundingClientRect(), r = el.getBoundingClientRect(), q = panel.getBoundingClientRect();
    return { dx: r.left + r.width / 2 - (q.left + q.width / 2), dy: r.top + r.height / 2 - (q.top + q.height / 2), sx: r.width / q.width, sy: r.height / q.height, p };
  };
  let anims: Animation[] = [];
  const stop = () => { anims.forEach((a) => a.cancel()); anims = []; };
  function openAnim(from: HTMLElement) {
    stop();
    grid.classList.add('is-leaving');
    from.classList.add('is-press');
    if (REDUCE.matches) return;
    const { dx, dy, sx, sy } = rel(from);
    const ease = 'cubic-bezier(.2,.85,.25,1)';
    anims.push(
      pop.animate([{ background: 'rgb(0 0 0 / 0)' }, { background: 'rgb(0 0 0 / .9)' }], { duration: 260, fill: 'backwards' }),
      panel.animate(
        [{ transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})`, borderRadius: '40px', opacity: 0.4 }, { transform: 'none', borderRadius: '28px', opacity: 1 }],
        { duration: 440, easing: ease, fill: 'backwards' },
      ),
      card.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 0, transform: 'scale(.9)', offset: 0.5 }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'ease-out', fill: 'backwards' }),
      btns.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: 520, fill: 'backwards' }),
      tab.animate([{ transform: 'translateX(110%)' }, { transform: 'translateX(110%)', offset: 0.5 }, { transform: 'none' }], { duration: 600, easing: ease, fill: 'backwards' }),
    );
  }
  function closeAnim(done: () => void) {
    const from = opener;
    if (REDUCE.matches || !from || !from.isConnected) return done();
    stop();
    card.style.opacity = btns.style.opacity = '0';
    const { dx, dy, sx, sy } = rel(from);
    const a = panel.animate(
      [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})`, borderRadius: '40px', opacity: 0.3 }],
      { duration: 300, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' },
    );
    anims.push(a, pop.animate([{ background: 'rgb(0 0 0 / .9)' }, { background: 'rgb(0 0 0 / 0)' }], { duration: 300, fill: 'forwards' }));
    a.onfinish = () => { card.style.opacity = btns.style.opacity = ''; stop(); done(); };
  }

  let closing = false;
  function finish(returnFocus: boolean) {
    pop.hidden = true;
    closing = false;
    root.classList.remove('is-channel');
    grid.classList.remove('is-leaving');
    root.querySelectorAll('.is-press').forEach((n) => n.classList.remove('is-press'));
    clearTimeout(copyTimer);
    if (returnFocus) opener?.focus({ preventScroll: true });
    opener = null;
  }
  function hide(returnFocus = true) {
    if (!isOpen() || closing) return;
    clearTimeout(copyTimer);
    if (!returnFocus) { stop(); return finish(false); }
    closing = true;
    grid.classList.remove('is-leaving'); // tiles come back as the panel shrinks
    closeAnim(() => finish(true));
  }

  // Channels
  root.addEventListener('click', (e) => {
    const tile = (e.target as Element).closest<HTMLAnchorElement>('a.wii-ch:not(.wii-pop-tile)');
    if (!tile || !plain(e)) return;
    e.preventDefault();
    sfx('press');
    show(tile);
  });

  // Popup buttons
  close.addEventListener('click', () => hide());
  go.addEventListener('click', () => sfx('open'));
  pop.addEventListener('click', (e) => {
    if (e.target === pop) hide(); // the dimmed area around the card
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const t = document.createElement('textarea');
      t.value = email;
      t.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }
    copy.textContent = 'Copied!';
    clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => (copy.textContent = 'Copy address'), 1600);
  });

  // Arrow keys move between channels (like a remote), Enter opens the focused one
  window.addEventListener('keydown', (e) => {
    const dir = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
    if (!dir || isOpen() || root.closest('[hidden]') || e.ctrlKey || e.metaKey || e.altKey) return;
    const tiles = Array.from(root.querySelectorAll<HTMLElement>('a.wii-ch:not(.wii-pop-tile)'));
    const cur = tiles.find((t) => t === document.activeElement);
    const ae = document.activeElement;
    if (!cur && ae && ae !== document.body) return;
    e.preventDefault();
    if (!cur) { tiles[0]?.focus({ preventScroll: true }); sfx('tick'); return; }
    const c = cur.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2;
    let best: HTMLElement | null = null, bestScore = Infinity;
    for (const t of tiles) {
      if (t === cur) continue;
      const r = t.getBoundingClientRect(), dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy;
      const along = dx * dir[0] + dy * dir[1], across = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]);
      if (along <= 4) continue;
      const score = along + across * 2;
      if (score < bestScore) { bestScore = score; best = t; }
    }
    if (best) { best.focus({ preventScroll: true }); sfx('tick'); }
  });

  // Esc closes the popup before the router sees it. Tab stays inside the popup.
  window.addEventListener(
    'keydown',
    (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        hide();
        sfx('back');
      } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !prev.hidden) {
        e.preventDefault();
        e.stopImmediatePropagation();
        step(e.key === 'ArrowLeft' ? -1 : 1);
      } else if (e.key === 'Tab') {
        const items = Array.from(pop.querySelectorAll<HTMLElement>('button, a[href]')).filter((el) => !el.hidden && el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    true,
  );

  // Leaving the screen puts everything back
  document.addEventListener('pane:change', (e) => {
    if ((e as CustomEvent).detail?.name !== 'contact') hide(false);
  });

  // Phones scroll the channels in one column: an arrow shows while more are hidden below the edge
  const scroller = root.querySelector<HTMLElement>('.wii-main')!;
  const more = root.querySelector<HTMLButtonElement>('[data-more]')!;
  const paintMore = () => {
    const left = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
    root.classList.toggle('has-more', left > 24);
  };
  scroller.addEventListener('scroll', paintMore, { passive: true });
  addEventListener('resize', paintMore);
  new ResizeObserver(paintMore).observe(scroller);
  document.addEventListener('pane:change', () => requestAnimationFrame(paintMore));
  more.addEventListener('click', () => {
    sfx('tick');
    scroller.scrollBy({ top: scroller.clientHeight * 0.7, behavior: REDUCE.matches ? 'auto' : 'smooth' });
  });
  paintMore();

  // A faint tick when a mouse lands on something pressable
  for (const el of root.querySelectorAll<HTMLElement>('a.wii-ch, .wii-btn')) {
    el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && sfx('tick'));
  }
}
