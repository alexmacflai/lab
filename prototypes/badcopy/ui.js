// Small pieces of interface the methods share: a popover near a point on the
// page, and buttons in the tool tray under the spread.

const layer = document.querySelector('.layer');
const tray = document.querySelector('.tray');
let open = null;

export function popover(x, y, build) {
  closePopover();
  const el = document.createElement('div');
  el.className = 'popover';
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  build(el);
  layer.append(el);
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const left = Math.min(Math.max(12, x - w / 2), innerWidth - w - 12);
  const below = y + 18;
  const top = below + h > innerHeight - 12 ? y - h - 18 : below;
  el.style.left = `${left}px`;
  el.style.top = `${Math.max(12, top)}px`;
  open = el;
  el.querySelector('input, textarea')?.focus();
  return el;
}

export function closePopover() {
  open?.remove();
  open = null;
}

export function field(el, { label, type = 'text', value = '', multiline = false }) {
  const wrap = document.createElement('label');
  wrap.className = 'field';
  const text = document.createElement('span');
  text.textContent = label;
  const input = document.createElement(multiline ? 'textarea' : 'input');
  if (!multiline) input.type = type;
  if (type === 'number') { input.inputMode = 'numeric'; input.min = '0'; }
  input.value = value;
  wrap.append(text, input);
  el.append(wrap);
  return input;
}

export function button(parent, label, onClick, cls = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `btn ${cls}`.trim();
  b.textContent = label;
  b.addEventListener('click', onClick);
  b.addEventListener('pointerdown', (e) => e.stopPropagation());
  parent.append(b);
  return b;
}

export function message(el, text) {
  let m = el.querySelector('.popover-message');
  if (!m) {
    m = document.createElement('p');
    m.className = 'popover-message';
    m.setAttribute('role', 'status');
    el.append(m);
  }
  m.textContent = text;
}

export function trayButton(label, onClick, cls = '') {
  return button(tray, label, onClick, cls);
}

export function clearTray() {
  tray.textContent = '';
}

export function onEnter(input, fn) {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); fn(); }
  });
}
