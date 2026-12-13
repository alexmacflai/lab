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

const CORD_ROOM = 214; // pull cord fully let out, with its tassel and a little air

export const scrollState = { progress: 0 };

export function watchScroll({ onStow }) {
  // The first screen: the hero, then the top half of the first row of blinds. The shop heading
  // lies over the bottom of the hero, hidden, so it leaves no gap. The hero text always sits
  // below the longest the pull cord can hang (blinds fully up) and above the grid.
  function layout() {
    const nav = top.offsetHeight;
    root.style.setProperty('--nav', `${nav}px`);
    root.style.setProperty('--head-h', `${head().offsetHeight}px`);
    const body = shop.querySelector('.shop-body');
    const tile = shop.querySelector('.product-media');
    // On desktop the hero takes a little more of the screen; phones show more of the grid.
    const peek = parseFloat(getComputedStyle(body).paddingTop) + tile.offsetHeight * (innerWidth >= 860 ? 0.36 : 0.5);
    const cords = top.querySelector('.logo').getBoundingClientRect().bottom + CORD_ROOM;
    const lowest = cords + hero.offsetHeight + parseFloat(getComputedStyle(hero).bottom);
    stage.style.setProperty('--stage', `${Math.max(innerHeight - peek, lowest)}px`);
    update();
  }

  function update() {
    const end = Math.max(1, shop.offsetTop);
    const p = clamp(scrollY / end);
    scrollState.progress = p;
    // The hero text fades as the page scrolls, and fully before it reaches the menu.
    const rest = stage.offsetTop + hero.offsetTop - top.offsetHeight;
    const gap = (rest - scrollY) / Math.max(1, Math.min(140, rest));
    const heroOpacity = Math.min(1 - ease(0, 0.42, p), ease(0, 1, gap));
    root.style.setProperty('--hero', heroOpacity.toFixed(3));
    hero.classList.toggle('is-gone', heroOpacity < 0.05);
    wall.style.opacity = String(1 - ease(0.1, 1, p));
    wall.style.transform = motion.matches ? '' : `translateY(${(-scrollY * 0.3).toFixed(1)}px)`;
    const h = ease(0.5, 1, p); // only once the hero text has gone, as they share the same spot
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
