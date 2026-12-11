// Scrolling from the hero to the products. The first screen shows the hero and the top of the
// product grid. Scrolling up to the grid fades the hero and wall out to white, draws the cords
// up into the logo and fades the product heading in. Scrolling back reverses it.

const root = document.documentElement;
const stage = document.querySelector('.stage');
const hero = document.querySelector('.hero');
const wall = document.querySelector('.wall');
const top = document.querySelector('.top');
const shop = document.querySelector('.shop');
const head = () => shop.querySelector('.shop-head');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export const scrollState = { progress: 0 };

export function watchScroll({ onStow }) {
  // The stage is what's left of the first screen once the product heading and the grid's first
  // glimpse are taken off, but never less than the hero needs.
  function layout() {
    const nav = top.offsetHeight;
    root.style.setProperty('--nav', `${nav}px`);
    const peek = Math.min(260, Math.max(80, innerHeight * 0.22));
    const room = innerHeight - head().offsetHeight - peek;
    // Leave the hanging cords clear of the hero text.
    stage.style.setProperty('--stage', `${Math.max(room, nav + 90 + hero.offsetHeight)}px`);
    update();
  }

  function update() {
    const end = Math.max(1, shop.offsetTop);
    const p = clamp(scrollY / end);
    scrollState.progress = p;
    // The hero text fades as the page scrolls, and fully before it reaches the menu.
    const rest = stage.offsetTop + hero.offsetTop - top.offsetHeight;
    const gap = (rest - scrollY) / Math.max(1, Math.min(140, rest));
    root.style.setProperty('--hero', Math.min(1 - ease(0, 0.7, p), ease(0, 1, gap)).toFixed(3));
    wall.style.opacity = String(1 - ease(0.1, 1, p));
    wall.style.transform = motion.matches ? '' : `translateY(${(-scrollY * 0.3).toFixed(1)}px)`;
    const h = ease(0.45, 1, p);
    root.style.setProperty('--head', h.toFixed(3));
    root.style.setProperty('--head-vis', h > 0 ? 'visible' : 'hidden');
    top.style.setProperty('--paper', ease(0.75, 1, p).toFixed(3));
    top.classList.toggle('on-paper', p > 0.55);
    onStow(ease(0.04, 0.4, p));
  }

  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', layout);
  document.fonts?.ready.then(layout);
  layout();
}
