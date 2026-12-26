/* A right-click on the word, or a long press, opens a ring of the word's forms. Point towards one and
   click, or slide to it and let go, and that form becomes the word. */
window.Radial = (() => {
  const A = window.App, L = window.LEX, S = window.Sound, el = document.getElementById('radial');
  const R = 80, DEAD = 22;
  /* the forms of the current word, in their order round the ring */
  let order = L.ring, n = order.length;
  let c = null, aim = -1, quiet = 0;
  const angle = k => -Math.PI / 2 + k * 2 * Math.PI / n;

  const veil = (x, y) => { const v = document.getElementById('veil'); v.style.setProperty('--vx', x + 'px'); v.style.setProperty('--vy', y + 'px'); };
  /* the ring sits on the word itself, level with its small letters, wherever the pointer was */
  function open() {
    if (c) return;
    order = L.ring; n = order.length;
    const w = window.Dict?.st.on ? window.Dict.box : document.getElementById('word').getBoundingClientRect();
    /* it keeps clear of the sides of the page, and on a page too narrow for that it stands in the middle */
    const side = Math.min(R + 120, innerWidth / 2);
    c = { x: Math.max(side, Math.min(innerWidth - side, w.left + w.width / 2)), y: w.top + w.height * .69 };
    const cur = order.indexOf(A.st.role);
    aim = cur;
    const line = (k, r1, r2, cls = '') => `<line class="${cls}" x1="${Math.cos(angle(k)) * r1}" y1="${Math.sin(angle(k)) * r1}" x2="${Math.cos(angle(k)) * r2}" y2="${Math.sin(angle(k)) * r2}"/>`;
    el.innerHTML = `<div class="ring" style="left:${c.x}px;top:${c.y}px"><svg viewBox="${-R - 12} ${-R - 12} ${2 * R + 24} ${2 * R + 24}" width="${2 * R + 24}" height="${2 * R + 24}">` +
      `<circle class="grad" r="${R}" fill="none" stroke-width="4" stroke-dasharray="1 ${(2 * Math.PI * R / 80 - 1).toFixed(3)}" transform="rotate(-90.36)"/>` +
      order.map((_, k) => line(k, R - 8, R + 8, k === cur && n > 1 ? 'major aim' : 'major')).join('') + (n > 1 ? line(cur, 7, R - 12, 'needle') : '') + '<circle class="hub" r="7"/></svg>' +
      order.map((r, k) => {
        const cx = Math.cos(angle(k)), cy = Math.sin(angle(k)), side = Math.abs(cx) < 0.2 ? (cy > 0 ? 'b' : 'm') : cx > 0 ? 'r' : 'l', out = Math.abs(cx) < 0.2 ? 20 : 13;
        return `<button type="button" class="${side}${k === cur ? ' cur aim' : ''}" style="left:${cx * (R + out)}px;top:${cy * (R + out) + (out < 20 && cy > .5 ? 9 : 0)}px"><b>${L.roles[r].role}${L.roles[r].kind ? ', ' + L.roles[r].kind : ''}</b><span>${L.roles[r].w}</span></button>`;
      }).join('') + (n > 1 ? '' : '<p>No other forms</p>') + '</div>';
    veil(c.x, c.y);
    el.classList.add('on'); document.body.classList.add('ctl', 'deep');
    fit();
    S.select(0.25);
  }
  /* a form's word may be wider than the room beside the ring, as on a phone: it moves in from the edge of the page */
  function fit() {
    el.querySelectorAll('button').forEach(b => {
      b.style.marginLeft = '';
      const r = b.getBoundingClientRect(), d = r.left < 8 ? 8 - r.left : r.right > innerWidth - 8 ? innerWidth - 8 - r.right : 0;
      if (d) b.style.marginLeft = d + 'px';
    });
  }
  /* the press that opened the ring has ended where it began: the ring stays, and that lift is not a choice */
  function hold() { quiet = performance.now() + 400; }
  function close() { c = null; el.classList.remove('on'); document.body.classList.remove('ctl', 'deep'); el.innerHTML = ''; }
  /* which form the pointer leans towards, or -1 near the middle */
  function towards(x, y) {
    const dx = x - c.x, dy = y - c.y;
    if (Math.hypot(dx, dy) < DEAD) return -1;
    return Math.round(((Math.atan2(dy, dx) + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI / n)) % n;
  }
  function track(x, y) {
    if (!c) return;
    const i = towards(x, y);
    /* near the middle the needle keeps pointing where it was */
    if (i < 0 || i === aim) return;
    aim = i;
    const nd = el.querySelector('.needle');
    if (!nd) return;
    nd.setAttribute('x1', Math.cos(angle(i)) * 7); nd.setAttribute('y1', Math.sin(angle(i)) * 7);
    nd.setAttribute('x2', Math.cos(angle(i)) * (R - 12)); nd.setAttribute('y2', Math.sin(angle(i)) * (R - 12));
    el.querySelectorAll('.major').forEach((m, k) => m.classList.toggle('aim', k === i));
    el.querySelectorAll('button').forEach((b, k) => b.classList.toggle('aim', k === i));
    fit();
    S.tick(0.9 - i / 8);
  }
  /* let go or click: on a form, take it; in the middle, stay open; well outside, close */
  function release(x, y, stay) {
    if (!c) return;
    const i = towards(x, y);
    if (stay) quiet = performance.now() + 400;
    if (i < 0) { if (!stay) close(); return; }
    if (Math.hypot(x - c.x, y - c.y) > R + 130) { close(); return; }
    close();
    if (order[i] === A.st.role && A.st.lens !== 'dictionary') S.dull(); else A.setRole(order[i], true);
  }
  el.addEventListener('pointermove', e => track(e.clientX, e.clientY));
  el.addEventListener('click', e => { if (performance.now() > quiet) release(e.clientX, e.clientY); });
  el.addEventListener('contextmenu', e => { e.preventDefault(); close(); });
  addEventListener('keydown', e => { if (c && e.key === 'Escape') close(); });
  return { open, close, track, release, hold, get on() { return !!c; } };
})();
