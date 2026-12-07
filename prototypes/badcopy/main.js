import { BOOKS } from './books.js';
import { renderBody, measure, indexAtEvent } from './spread.js';
import { copyText, hideSlip } from './slip.js';
import { closePopover, clearTray } from './ui.js';
import type from './methods/type.js';
import draw from './methods/draw.js';
import range from './methods/range.js';
import exclude from './methods/exclude.js';
import rubber from './methods/rubber.js';
import ecount from './methods/ecount.js';
import dpad from './methods/dpad.js';

const METHODS = { type, draw, range, exclude, rubber, ecount, dpad };
const TWO_PAGES = '(min-width: 900px)';

const book = document.querySelector('.book');
const body = document.querySelector('.body');
const hint = document.querySelector('.hint');
const counter = document.querySelector('.counter');

let current = Number(new URLSearchParams(location.search).get('book') || 1) - 1;
if (!(current >= 0 && current < BOOKS.length)) current = 0;
let method = null;
let controller = null;
let spread = null;
let hintTimer = 0;

function show(i, direction = 0) {
  controller?.abort();
  controller = new AbortController();
  closePopover();
  clearTray();
  hideSlip();
  hideHint();
  current = (i + BOOKS.length) % BOOKS.length;
  const data = BOOKS[current];
  method = METHODS[data.method];
  book.dataset.method = data.method;
  book.classList.toggle('captures-drag', Boolean(method.capturesDrag));
  spread = renderBody(body, data);
  layout(data);
  method.mount({ spread, book, copy: copyText, hint: showHint, say: showHint, signal: controller.signal });
  counter.textContent = `Book ${current + 1} of ${BOOKS.length}`;
  if (direction) turn(direction);
}

function layout(data) {
  const two = matchMedia(TWO_PAGES).matches;
  book.classList.toggle('is-single', !two);
  document.querySelector('.head-left').textContent = data.title;
  document.querySelector('.head-right').textContent = data.author;
  document.querySelector('.folio-left').textContent = data.firstPage;
  document.querySelector('.folio-right').textContent = data.firstPage + 1;
  measure(spread);
}

function turn(direction) {
  book.classList.remove('turn-next', 'turn-prev');
  void book.offsetWidth;
  book.classList.add(direction > 0 ? 'turn-next' : 'turn-prev');
}

function showHint(text = method.hint) {
  hint.textContent = typeof text === 'string' ? text : method.hint;
  hint.classList.add('is-shown');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(hideHint, 6000);
}

function hideHint() {
  hint.classList.remove('is-shown');
}

function typing(e) {
  return e.target.closest?.('input, textarea');
}

// Normal copying never works here. Every attempt points at this book's method.
document.addEventListener('keydown', (e) => {
  if (typing(e)) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'c') { e.preventDefault(); showHint(); return; }
  if (e.key === 'ArrowRight') show(current + 1, 1);
  if (e.key === 'ArrowLeft') show(current - 1, -1);
  if (e.key === 'Escape') closePopover();
});
document.addEventListener('copy', (e) => {
  if (typing(e)) return;
  e.preventDefault();
  showHint();
});
book.addEventListener('contextmenu', (e) => { e.preventDefault(); showHint(); });
body.addEventListener('dblclick', () => showHint());

// A drag across the text, on a book that doesn't use dragging, is someone
// trying to select the usual way.
let press = null;
body.addEventListener('pointerdown', (e) => {
  press = method.capturesDrag ? null : { x: e.clientX, y: e.clientY, onText: indexAtEvent(e) >= 0 };
});
body.addEventListener('pointermove', (e) => {
  if (!press?.onText || e.pointerType === 'touch') return;
  if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12) { press = null; showHint(); }
});

document.querySelector('.edge-prev').addEventListener('click', () => show(current - 1, -1));
document.querySelector('.edge-next').addEventListener('click', () => show(current + 1, 1));

// Swipes turn the page. On books that draw or rub out, only from the edges.
let swipe = null;
book.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'touch') return;
  if (method.capturesDrag && !e.target.closest('.edge')) return;
  swipe = { x: e.clientX, y: e.clientY };
});
book.addEventListener('pointerup', (e) => {
  if (!swipe) return;
  const dx = e.clientX - swipe.x;
  const dy = e.clientY - swipe.y;
  swipe = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    if (dx < 0) show(current + 1, 1); else show(current - 1, -1);
  }
});

// Re-lay the spread when the window really changes size, not when a phone's
// address bar slides away.
let size = { w: innerWidth, h: innerHeight };
let resizeTimer = 0;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (innerWidth === size.w && Math.abs(innerHeight - size.h) < 80) return;
    size = { w: innerWidth, h: innerHeight };
    show(current);
  }, 150);
});

document.fonts.ready.then(() => show(current));
