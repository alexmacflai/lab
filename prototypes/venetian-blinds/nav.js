// The menu on small screens: the links fold into a button on the right of the bar and open as a panel below it.

const top = document.querySelector('.top');
const toggle = top.querySelector('.menu-toggle');
const links = top.querySelector('.links');

const open = (show) => {
  top.classList.toggle('is-open', show);
  toggle.setAttribute('aria-expanded', String(show));
  toggle.setAttribute('aria-label', show ? 'Close menu' : 'Menu');
};

toggle.addEventListener('click', () => open(!top.classList.contains('is-open')));
links.addEventListener('click', (e) => { if (e.target.closest('a')) open(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && top.classList.contains('is-open')) { open(false); toggle.focus(); } });
document.addEventListener('pointerdown', (e) => { if (!top.contains(e.target)) open(false); });
matchMedia('(min-width: 641px)').addEventListener('change', () => open(false));
