/* A right-click on the word, or a long press, opens a ring of the word's forms. Point towards one and
   click, or slide to it and let go, and that form becomes the word. */
window.Radial = (() => {
  const A = window.App, L = window.LEX, S = window.Sound, el = document.getElementById('radial');
  const R = 74, DEAD = 22, n = L.roles.length;
  let c = null, aim = -1, quiet = 0;
  const angle = i => -Math.PI / 2 + i * 2 * Math.PI / n;

  function open(x, y) {
    if (c) return;
    const pad = Math.min(190, innerWidth / 2);
    c = { x: Math.max(pad, Math.min(innerWidth - pad, x)), y: Math.max(R + 56, Math.min(innerHeight - R - 56, y)) };
    const cur = A.st.role;
    aim = cur;
    el.innerHTML = `<div class="ring" style="left:${c.x}px;top:${c.y}px"><svg viewBox="${-R - 12} ${-R - 12} ${2 * R + 24} ${2 * R + 24}" width="${2 * R + 24}" height="${2 * R + 24}">` +
      `<circle r="${R}" fill="none" stroke="currentColor" stroke-width="6" stroke-dasharray="1 ${(2 * Math.PI * R / 60 - 1).toFixed(3)}" transform="rotate(-90.4)"/>` +
      L.roles.map((_, i) => `<line x1="${Math.cos(angle(i)) * (R - 9)}" y1="${Math.sin(angle(i)) * (R - 9)}" x2="${Math.cos(angle(i)) * (R + 7)}" y2="${Math.sin(angle(i)) * (R + 7)}"/>`).join('') +
      `<line class="needle" x1="0" y1="0" x2="${Math.cos(angle(cur)) * (R - 12)}" y2="${Math.sin(angle(cur)) * (R - 12)}"/></svg>` +
      L.roles.map((r, i) => {
        const cx = Math.cos(angle(i)), cy = Math.sin(angle(i)), side = Math.abs(cx) < 0.2 ? 'm' : cx > 0 ? 'r' : 'l';
        return `<button type="button" class="${side}${i === A.st.role ? ' cur' : ''}" style="left:${cx * (R + 18)}px;top:${cy * (R + 18)}px">${r.role}</button>`;
      }).join('') + '</div>';
    el.classList.add('on'); document.getElementById('head').classList.add('ctl');
    S.tick(0.5);
  }
  function close() { c = null; el.classList.remove('on'); document.getElementById('head').classList.remove('ctl'); el.innerHTML = ''; }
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
    nd.setAttribute('x2', Math.cos(angle(i)) * (R - 12)); nd.setAttribute('y2', Math.sin(angle(i)) * (R - 12));
    el.querySelectorAll('button').forEach((b, k) => b.classList.toggle('aim', k === i));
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
    if (i === A.st.role) S.lock(0.5); else A.setRole(i);
  }
  el.addEventListener('pointermove', e => track(e.clientX, e.clientY));
  el.addEventListener('click', e => { if (performance.now() > quiet) release(e.clientX, e.clientY); });
  el.addEventListener('contextmenu', e => { e.preventDefault(); close(); });
  addEventListener('keydown', e => { if (c && e.key === 'Escape') close(); });
  return { open, close, track, release, get on() { return !!c; } };
})();
