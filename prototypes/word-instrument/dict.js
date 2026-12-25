/* The dictionary: the level above the lenses, where a word is found. It is one continuous alphabetical index.
   Typing does not filter it: it moves the index to the nearest entry, which sits in a fixed reading position
   with its neighbours above and below. The typed letters, the suggested rest of the word and the selected
   entry share that position. A native text input does the editing; what is seen is drawn over it. */
window.Dict = (() => {
  const L = window.LEX, S = window.Sound, F = window.Fav, $ = id => document.getElementById(id);
  const el = $('dict'), col = el.querySelector('.dcol'), wrap = el.querySelector('.dw'), input = $('dq'), mirror = el.querySelector('.dm');
  const rowsEl = el.querySelector('.drows'), heartsEl = el.querySelector('.dhs'), tape = el.querySelector('.dtape'), hint = el.querySelector('.dhint');
  /* a neighbour's distance from the reading position, its size and its colour, by how many entries away it is */
  let Y = [0, 103.5, 168, 219.5, 260], SIZE = [1, 0.5, 0.375, 0.2917, 0.23], ALPHA = [1, 1, 1, 0.5, 0], REACH = 4;
  /* On a phone the index has no dial beside it and no lines naming keys: the word has the whole width, and the
     entries run from the top of the screen to the bottom, as many as fit. They step down in size three times and
     then keep the smallest, a little larger than on a wide page, so that the far ones can still be read. */
  const flat = matchMedia('(max-width: 560px)'), WIDE = { Y, SIZE, ALPHA, REACH }, NEAR = [0, 105, 173, 231], PITCH_FAR = 54;
  function tables() {
    if (!flat.matches) { ({ Y, SIZE, ALPHA, REACH } = WIDE); return; }
    const half = el.clientHeight / 2 / (parseFloat(getComputedStyle(wrap).fontSize) / 96);
    const n = Math.max(3, 3 + Math.floor((half - NEAR[3] - 20) / PITCH_FAR));
    Y = [...NEAR]; SIZE = [1, 0.55, 0.45, 0.38]; ALPHA = [1, 1, 1, 1];
    for (let i = 4; i <= n + 1; i++) { Y.push(Y[i - 1] + PITCH_FAR); SIZE.push(0.38); ALPHA.push(i < n ? 1 : i === n ? 0.5 : 0); }
    REACH = n + 1;
  }
  const css = getComputedStyle(document.documentElement), INK = ['primary', 'secondary', 'hint', 'hint', 'hint'].map(t => { const h = css.getPropertyValue('--foreground-' + t).trim(); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); });
  /* the dial is an even ruler, a mark every PITCH. LONG: how many marks away the long mark of each entry is, by how many entries away the entry is */
  const PITCH = 13, LONG = [0, 7, 12, 16, 19];
  /* DIAL: the width the dial and the gap before it take, the same as beside the word in a lens; none on a phone. MARKS: the question marks, in ems */
  const MARKS = 1, calm = matchMedia('(prefers-reduced-motion: reduce)');
  /* A screen that is only touched. The index is then moved by the list itself, and the words that name a key
     beside the dial are things to tap. Its keyboard covers half the page, so it comes up for typing only:
     a tap on the line or on the empty page brings it, and moving the index sends it away. */
  const finger = !F.hovers;
  const at = (t, a) => { const i = Math.min(t.length - 2, Math.floor(a)), f = Math.min(1, a - i); return t[i] + (t[i + 1] - t[i]) * f; };
  const hue = a => { const i = Math.min(INK.length - 2, Math.floor(a)), f = Math.min(1, a - i); return INK[i].map((v, k) => Math.round(v + (INK[i + 1][k] - v) * f)); };

  /* A word too long for the room beside the dial is set smaller at the reading position, as it is in the lenses.
     How much smaller: 1 for a word that fits. Its width is kept per word, in ems of the type. */
  const pen = document.createElement('canvas').getContext('2d'), ems = new Map();
  const wide = w => { if (!ems.has(w)) { pen.font = `96px ${getComputedStyle(wrap).fontFamily}`; ems.set(w, pen.measureText(w).width / 96); } return ems.get(w); };
  let room = 0;
  const measure = () => { tables(); room = (col.clientWidth - (flat.matches ? 0 : 160)) / parseFloat(getComputedStyle(wrap).fontSize); };
  const fit = w => Math.min(1, room / wide(w));
  document.fonts?.ready.then(() => { ems.clear(); if (st.on) draw(); });

  /* Kept apart although they share one place on screen: what was typed (raw), the rest of the word on offer (sug),
     the entry selected (sel), where the index stands (pos, moving towards target), and the state of the interaction. */
  const st = { on: false, raw: '', sug: '', sel: -1, ins: 0, unknown: false, floating: false, browsing: false, glide: false };
  let words = [], pos = 0, target = 0, gap = 0, gapTo = 0, raf = 0, timer = 0, onOpen = null, onHold = null;
  const pool = new Map(), ticks = new Map(), hearts = new Map();
  /* The index shows every word, or only the favourites: the same index with a shorter list. */
  let view = 'all', before = null, swap = 0, rank = null, how = 'size', same = -1, hover = -1, hoverOff = 0;
  const narrow = matchMedia('(max-width: 820px)');
  const favourites = () => { rank ||= new Map(L.all().map((w, i) => [w, i])); return F.all().filter(w => rank.has(w)).sort((a, b) => rank.get(a) - rank.get(b)); };
  /* take the list of the current view, and forget what was drawn for the other one */
  function reload(wave) {
    /* when one list gives way to the other, what was drawn is kept a moment, to leave in its turn */
    const old = wave && !calm.matches ? [...pool.values(), ...ticks.values()] : [];
    pool.forEach(r => { if (!old.length) r.remove(); }); pool.clear(); ticks.forEach(t => { if (!old.length) t.remove(); }); ticks.clear();
    hearts.forEach(h => { clearTimeout(h.gone); h.el.remove(); }); hearts.clear(); hover = -1;
    words = view === 'fav' ? favourites() : L.all();
    el.classList.toggle('fav', view === 'fav'); el.classList.toggle('nofav', view === 'fav' && !words.length);
    return old;
  }
  /* The change of list runs outwards from the word being read, up and down at once: each entry and each mark
     of the dial changes in a step as the change reaches it, and whatever is the same in both lists stays. */
  function wave(old) {
    if (!old.length) return;
    const key = n => n.textContent + n.className + n.style.transform;
    const wait = n => Math.abs(parseFloat((n.style.transform.match(/translateY\(([-\d.e]+)px/) || [0, 0])[1])) * 0.6 + 'ms';
    const was = new Map(old.map(n => [key(n), n]));
    [...pool.values(), ...ticks.values()].forEach(n => {
      const twin = was.get(key(n));
      if (twin && twin.style.opacity === n.style.opacity) { twin.remove(); was.delete(key(n)); return; }
      n.style.setProperty('--wd', wait(n)); n.classList.add('win'); setTimeout(() => n.classList.remove('win'), 500);
    });
    was.forEach(n => { n.style.setProperty('--wd', wait(n)); n.classList.add('wout'); setTimeout(() => n.remove(), 500); });
  }
  /* the entry stands selected whole in the input; under a finger only while the keyboard is up, since selecting
     may bring it */
  const mark = () => { if (!finger || document.activeElement === input) input.select(); };
  /* stand at an entry, selected, or at the bare line when there is none */
  function place(i) {
    clearTimeout(timer);
    Object.assign(st, { raw: i < 0 ? '' : words[i], sug: '', sel: i, unknown: false, floating: false, browsing: i >= 0, glide: false });
    input.value = st.raw;
    el.classList.toggle('empty', i < 0);
    if (i >= 0) { pos = target = i; gap = gapTo = 0; ahead(); }
    if (!finger || (i < 0 && !el.classList.contains('nofav'))) input.focus({ preventScroll: true });
    if (i >= 0) mark();
    draw();
  }
  /* Go to the favourites, or back to the whole index. The word selected stays selected where the other list
     has it; in the favourites, a word that is not one gives way to the nearest favourite after it. */
  function show(v) {
    if (busy()) return;
    const cur = st.sel >= 0 ? words[st.sel] : null;
    if (v === 'fav') before = cur;
    view = v; const old = reload(true);
    const want = cur || (v === 'all' ? before : null);
    let i = want ? words.indexOf(want) : -1;
    if (i < 0 && v === 'fav' && words.length) { i = cur ? words.findIndex(w => rank.get(w) > rank.get(cur)) : 0; if (i < 0) i = words.length - 1; }
    if (i < 0 && v === 'all' && before) i = words.indexOf(before);
    S.turn(v === 'fav');
    /* the hearts of the new list come in by growing, which is not how a heart is kept or let go */
    /* the heart of a word that stays where it is, being read, stays too, and changes colour where it stands */
    same = i >= 0 && words[i] === cur ? i : -1;
    how = 'grow'; place(i); how = 'size'; same = -1;
    wave(old);
  }
  /* keep the selected word, or let it go */
  function keep() {
    if (busy()) return;
    if (st.sel < 0 || el.classList.contains('empty')) { S.dull(); return; }
    F.toggle(words[st.sel]);
  }
  /* A word let go while the favourites are showing leaves the list once its heart has gone. */
  F.on(() => {
    if (!st.on) return;
    how = 'keep'; if (finger) draw(); else frame(); how = 'size';
    if (view !== 'fav') return;
    clearTimeout(swap);
    swap = setTimeout(() => {
      if (!st.on || view !== 'fav') return;
      const cur = st.sel >= 0 ? words[st.sel] : null, old = st.sel;
      reload();
      let i = cur ? words.indexOf(cur) : -1;
      if (i < 0) i = Math.min(Math.max(0, old), words.length - 1);
      place(i);
    }, 300);
  });

  /* the selected word's details are asked for once the index rests on it, so that opening it does not wait */
  let rest = 0;
  const ahead = () => { clearTimeout(rest); rest = setTimeout(() => { if (st.on && st.sel >= 0) L.fetch(words[st.sel]); }, 150); };

  /* where the typed text leads: its own entry, or the first entry that starts with it, or a gap between two entries */
  function seek() {
    const q = st.raw.trim().toLowerCase(), was = el.classList.contains('empty');
    clearTimeout(timer);
    st.sug = ''; st.unknown = false;
    if (!q) { st.sel = -1; st.floating = false; el.classList.add('empty'); draw(); return; }
    let i = words.findIndex(w => w.toLowerCase() === q);
    if (i < 0) { i = words.findIndex(w => w.toLowerCase().startsWith(q)); if (i >= 0) st.sug = words[i].slice(q.length); }
    if (i >= 0) { st.sel = i; st.floating = false; target = i; gapTo = 0; ahead(); }
    else {
      /* no entry: the typed word takes its alphabetical place between two entries, without joining the dictionary */
      st.sel = -1; st.unknown = true; st.ins = words.filter(w => w.toLowerCase() < q).length; target = st.ins - 0.5; gapTo = 1;
      /* its letters come adrift at once, while the index is still on its way to the gap */
      st.floating = true;
    }
    if (was) { pos = target; gap = gapTo; }
    el.classList.remove('empty');
    draw(); run();
  }
  /* step to a neighbouring entry: it becomes the text of the input, whole and ready to be typed over */
  function browse(d, to) {
    if (el.classList.contains('empty')) return;
    const from = st.unknown ? (d < 0 ? st.ins : st.ins - 1) : st.sel;
    const i = Math.max(0, Math.min(words.length - 1, to ?? from + d));
    if (i === st.sel && !st.sug) { S.dull(); return; }
    clearTimeout(timer);
    Object.assign(st, { raw: words[i], sug: '', sel: i, unknown: false, floating: false, browsing: true, glide: true });
    input.value = st.raw; mark();
    target = i; gapTo = 0; ahead();
    S.detent(0.5);
    draw(); run();
  }
  function open() {
    if (st.sel < 0 || el.classList.contains('empty')) { if (st.raw.trim()) S.dull(); return; }
    onOpen?.(words[st.sel]);
  }

  /* what is seen in the reading position: the typed letters, the caret, the rest of the word on offer */
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* under a finger a line beside the dial is the control itself: Open, and the way to the favourites and back */
  const tap = (cls, label, act, icon) => `<b class="${cls}" data-act="${act}"><span class="k">${icon}</span>${label}</b>`;
  const line = (cls, label, ...icons) => `<b class="${cls}"><span class="k">${icons.map(n => window.Icon(n, 16)).join('')}</span>${label}</b>`;
  el.querySelector('.dnone kbd').innerHTML = window.Icon('shift', 16) + window.Icon('return', 16);
  function draw() {
    window.Keys?.render(); measure();
    const empty = el.classList.contains('empty'), a = input.selectionStart ?? st.raw.length, b = input.selectionEnd ?? a;
    el.classList.toggle('unknown', st.floating); el.classList.toggle('browsing', st.browsing);
    if (empty) mirror.innerHTML = '<i class="caret" style="left:-5px"></i><span class="ph">Type a word</span>';
    else if (st.floating) {
      /* Letters that cannot settle into a word. Each holds a pose, then jumps to the next, on its own clock:
         up or down by whole pixels, like a slow display, never a glide and never a tilt. They leave the line one after
         another, left to right. A letter already adrift is left alone, so moving the caret or typing on does
         not start the others again. */
      const had = [...mirror.querySelectorAll('.fl')], fresh = !had.length, chars = [...st.raw];
      if (fresh) mirror.innerHTML = '<i class="caret"></i>' + [0, 1, 2].map(i => `<span class="qm q${i}" style="--y:${[-8, 6, -4][i]}px;--r:${[-6, 9, 6][i]}deg;--t:${[2.4, 1.9, 2.9][i]}s;--d:${chars.length * 0.04 + 0.1 + i * 0.12}s">?</span>`).join('');
      const caretEl = mirror.querySelector('.caret');
      chars.forEach((c, i) => {
        let s = had[i];
        if (!s) {
          s = document.createElement('span'); s.className = 'fl';
          s.style.cssText = `--y:${((i * 37) % 7 - 3) * 4}px;--r:0deg;--t:${1.7 + (i * 29) % 13 / 10}s;--d:${fresh ? i * 0.04 : 0}s`;
          caretEl.before(s);
        }
        if (s.textContent !== c) s.textContent = c;
      });
      had.slice(chars.length).forEach(s => s.remove());
    } else mirror.innerHTML = `<span class="ty">${esc(st.raw)}</span><i class="caret"></i><span class="sg">${esc(st.sug)}</span><i class="selbox"></i>`;
    /* letters adrift are followed by their question marks, which need room as well */
    col.style.setProperty('--fit', empty ? 1 : st.floating ? Math.max(.3, Math.min(1, room / (wide(st.raw) + MARKS))) : fit(st.raw + st.sug));
    const caret = mirror.querySelector('.caret'), ty = mirror.querySelector('.ty');
    const x = n => {
      if (st.floating) { const s = mirror.querySelectorAll('.fl'); return n >= s.length ? (s.length ? s[s.length - 1].offsetLeft + s[s.length - 1].offsetWidth : 0) : s[n].offsetLeft; }
      if (!ty || !ty.firstChild) return 0;
      const r = document.createRange(); r.setStart(ty.firstChild, 0); r.setEnd(ty.firstChild, Math.min(n, st.raw.length));
      return r.getBoundingClientRect().width;
    };
    if (!empty) {
      caret.style.left = x(b) + 'px';
      const box = mirror.querySelector('.selbox');
      if (box && a !== b && !st.browsing) { box.style.left = x(a) + 'px'; box.style.width = (x(b) - x(a)) + 'px'; box.style.display = 'block'; }
    }
    input.style.width = Math.max(620, mirror.offsetWidth + 60) + 'px';
    const list = finger ? scene().list : '';
    const hints = finger ? (empty ? '' : st.unknown && st.floating ? line('none', 'No entry', 'x') : tap('open', 'Open', 'open', window.Icon('right', 16))) + (list ? tap('ls', list, 'list', view === 'fav' ? '' : '<i class="hk"></i>') : '')
      : empty ? '' : (st.unknown && st.floating ? line('none', 'No entry', 'x') : line('open', 'Open', 'return')) + line('br', 'Browse', 'up', 'down');
    if (hint.innerHTML !== hints && hint.dataset.h !== hints) {
      hint.innerHTML = hints; hint.dataset.h = hints;
      hint.querySelectorAll('.hk').forEach(k => { const h = F.heart(); F.size(h, 1, true); k.replaceWith(h); });
    }
    frame();
  }

  /* the index and its dial, placed for the current position. Only the entries near it exist on the page. */
  const far = (t, a, g) => { const known = at(t, a), open = a < 0.5 ? a / 0.5 * t[1] : at(t, a + 0.5); return known + (open - known) * g; };
  /* an entry's size: from its own size at the reading position down to that of its neighbours */
  const size = (w, e) => { const f = fit(w); return e < 1 ? f + (Math.min(f, SIZE[1]) - f) * e : Math.min(f, at(SIZE, e)); };
  function frame() {
    const u = parseFloat(getComputedStyle(wrap).fontSize) / 96, lo = Math.floor(pos - REACH - 0.5), hi = Math.ceil(pos + REACH + 0.5), seen = new Set();
    const still = !st.glide;
    for (let j = Math.max(0, lo); j <= Math.min(words.length - 1, hi); j++) {
      const k = j - pos, a = Math.abs(k), e = a + 0.5 * gap;
      if (e >= REACH) continue;
      let r = pool.get(j);
      if (!r) { r = document.createElement('div'); r.className = 'dr'; r.textContent = words[j]; r.dataset.j = j; rowsEl.append(r); pool.set(j, r); }
      seen.add(j);
      /* While the index is browsed, every entry is drawn and travels whole. While a word is typed, the entry in the
         reading position is the input itself and is never drawn twice; one that only passes through fades as it crosses. */
      const here = !still ? 1 : j === st.sel ? 0 : Math.min(1, e * 2);
      r.style.transform = `translateY(${Math.sign(k) * far(Y, a, gap) * u}px) scale(${size(words[j], e)})`;
      r.style.color = `rgb(${hue(e)})`; r.style.opacity = at(ALPHA, e) * here;
      r.style.pointerEvents = e < 0.5 ? 'none' : '';
    }
    pool.forEach((r, j) => { if (!seen.has(j)) { r.remove(); pool.delete(j); } });
    /* A heart stands beside each favourite, outside the column of words, so that no word moves to make room.
       It is large and in colour at the reading position, middle-sized on the entry either side, and small
       beyond. A word that is not kept is offered a faint heart while the pointer rests on it; a finger cannot
       rest, so the word being read always has one. */
    const kept = new Set(), offer = el.classList.contains('empty') ? -1 : F.hovers ? hover : st.sel;
    for (let j = Math.max(0, lo); j <= Math.min(words.length - 1, hi); j++) {
      /* its place follows the index as it moves; its size and colour are those of where the index is going,
         taken up as the move begins, so that nothing switches halfway */
      const e = Math.abs(j - pos) + 0.5 * gap, to = Math.abs(j - target) + 0.5 * gapTo, fav = F.has(words[j]);
      if (e >= REACH || !(fav || j === offer)) continue;
      kept.add(j);
      let h = hearts.get(j);
      const n = narrow.matches ? 1 : to < 0.5 ? 3 : to < 1.5 ? 2 : 1;
      if (!h) {
        h = { el: F.heart(), gone: 0 }; h.el.dataset.j = j; heartsEl.append(h.el); hearts.set(j, h);
        /* it is drawn first in the colour of the list just left, whole, and then takes the new colour */
        if (j === same) { const was = view === 'fav' ? 'from-all' : 'from-fav'; h.el.classList.add(was); F.size(h.el, n, to < 0.5, 'step', !fav); void h.el.offsetWidth; h.el.classList.remove(was); }
        else void h.el.offsetWidth;
      }
      clearTimeout(h.gone); h.gone = 0; h.el.dataset.off = Math.round(to);
      F.size(h.el, n, to < 0.5, how, !fav);
    }
    hearts.forEach((h, j) => {
      const k = j - pos, a = Math.abs(k), e = a + 0.5 * gap;
      if (!kept.has(j)) {
        if (e >= REACH) { clearTimeout(h.gone); h.el.remove(); hearts.delete(j); return; }
        if (!h.gone) { F.size(h.el, 0, false, how); h.gone = setTimeout(() => { h.el.remove(); if (hearts.get(j) === h) hearts.delete(j); }, 400); }
      }
      h.el.style.transform = `translateY(${Math.sign(k) * far(Y, a, gap) * u}px)`;
      h.el.style.opacity = at(ALPHA, Math.min(REACH - 0.01, e));
    });
    /* The dial is a ruler that rolls past the needle with the entries, one long mark to an entry. Its short marks are
       always evenly spaced and move as one; at rest every long mark lies on one of them. It has no ends of its own. */
    const live = new Set(), roll = (pos + 0.5 * gap) * LONG[1];
    const tick = (key, d, long) => {
      let t = ticks.get(key);
      if (!t) { t = document.createElement('i'); t.className = long ? 'M' : ''; tape.append(t); ticks.set(key, t); }
      live.add(key);
      /* the needle is two pixels thick and a mark is one: above it a mark sits a pixel higher, to stand as far away as below */
      t.style.transform = `translateY(${d * PITCH * u - (d < 0 ? 1 : 0)}px)`;
    };
    for (let m = Math.ceil(roll - 17); m <= roll + 17; m++) tick(m, m - roll, false);
    for (let j = Math.ceil(pos - 3.6); j <= pos + 3.6; j++) { const k = j - pos; tick('M' + j, Math.sign(k) * far(LONG, Math.abs(k), gap), true); }
    ticks.forEach((t, m) => { if (!live.has(m)) { t.remove(); ticks.delete(m); } });
    mirror.style.opacity = st.glide ? 0 : 1;
  }
  /* The index travels to where it is wanted and settles there. A new keystroke only changes where that is,
     so nothing waits its turn; a long way is cut short, so it never takes long. */
  function run() {
    if (raf) return;
    const step = () => {
      raf = 0;
      if (Math.abs(target - pos) > 5) pos = target - Math.sign(target - pos) * 5;
      const k = calm.matches ? 1 : 0.24;
      pos += (target - pos) * k; gap += (gapTo - gap) * k;
      if (Math.abs(target - pos) < 0.004 && Math.abs(gapTo - gap) < 0.004) { pos = target; gap = gapTo; st.glide = false; frame(); return; }
      frame(); raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  input.addEventListener('input', e => {
    if (el.classList.contains('nofav')) { input.value = ''; return; }
    st.raw = input.value; st.browsing = false; st.glide = false; seek();
    /* a key that adds a letter ticks high, one that takes letters away ticks low; one that lands on no entry thuds */
    if (st.unknown) S.dull(); else S.tick(/^delete/.test(e.inputType || '') ? 0.35 : 0.6 + (input.value.length % 5) * 0.06);
  });
  /* while a control is open on the word, the index stands still */
  const busy = () => document.body.classList.contains('ctl');
  input.addEventListener('keydown', e => {
    if (busy()) { if (e.key !== 'Escape') e.preventDefault(); return; }
    if (F.keeps(e)) { e.preventDefault(); if (!e.repeat) keep(); return; }
    if (F.lists(e)) { e.preventDefault(); if (!e.repeat) show(view === 'fav' ? 'all' : 'fav'); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); browse(e.key === 'ArrowDown' ? 1 : -1); }
    /* Backspace takes the last letter and no more, also from a word that stands selected whole */
    if (e.key === 'Backspace' && st.browsing && !e.metaKey && !e.ctrlKey && !e.altKey) input.setSelectionRange(input.value.length, input.value.length);
    if (e.key === 'Enter') { e.preventDefault(); open(); }
    /* Tab takes the rest of the word on offer: it becomes typed text, with the caret after it */
    if (e.key === 'Tab' && st.sug && !e.shiftKey) {
      e.preventDefault();
      st.raw = input.value = words[st.sel]; input.setSelectionRange(st.raw.length, st.raw.length);
      S.tick(0.8); seek();
    }
  });
  /* and when the input has lost the keyboard, to the dial say, Backspace brings it back and takes the last letter */
  addEventListener('keydown', e => {
    if (!st.on || e.key !== 'Backspace' || document.activeElement === input || busy() || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault(); input.focus({ preventScroll: true });
    if (!input.value) return;
    input.value = input.value.slice(0, -1); input.setSelectionRange(input.value.length, input.value.length);
    input.dispatchEvent(new InputEvent('input', { inputType: 'deleteContentBackward' }));
  });
  /* moving the caret or selecting inside a browsed word turns it back into text being edited */
  document.addEventListener('selectionchange', () => {
    if (!st.on || document.activeElement !== input) return;
    if (st.browsing && !(input.selectionStart === 0 && input.selectionEnd === input.value.length)) st.browsing = false;
    draw();
  });
  /* a plain click on the word opens it; a drag across it selects text, as in any input */
  let down = null, since = 0;
  /* A word that stands selected, with no caret, takes the same controls as the main word of a lens: a drag
     sideways compares, a drag up or down changes level, and a right-click opens the ring of its forms. */
  const held = () => st.browsing && st.sel >= 0;
  input.addEventListener('pointerdown', e => {
    if (e.button === 2) return;
    down = { x: e.clientX, y: e.clientY };
    /* under a finger only the word itself is the control: the rest of its line is where a tap asks to type */
    if (finger && e.clientX > mirror.getBoundingClientRect().right) { down.off = true; return; }
    if (held()) { e.preventDefault(); if (!finger) input.focus({ preventScroll: true }); input.setPointerCapture(e.pointerId); }
  });
  input.addEventListener('pointermove', e => {
    if (!down || down.drag || down.off || e.buttons !== 1 || !held() || Math.hypot(e.clientX - down.x, e.clientY - down.y) <= 10) return;
    if (onHold?.(words[st.sel]) === false) return;
    down.drag = true; window.Gesture.start(down.x, down.y, e);
  });
  /* a press that ends without a click, as a drag across text does, must not be remembered as still held */
  input.addEventListener('pointerup', e => { if (down?.drag) { down.done = true; window.Gesture.end(e); } else { const d = down; setTimeout(() => { if (down === d) down = null; }, e.pointerType === 'mouse' ? 0 : 400); } });
  input.addEventListener('pointercancel', () => { if (down?.drag) window.Gesture.cancel(); down = null; });
  input.addEventListener('contextmenu', e => {
    if (!held()) return;
    e.preventDefault(); down = null;
    if (onHold?.(words[st.sel]) !== false) window.Radial.open(e.clientX, e.clientY);
  });
  input.addEventListener('click', e => {
    if (down?.done || window.Radial.on) { down = null; return; }
    const plain = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 4;
    down = null;
    if (plain && st.sel >= 0 && e.clientX < mirror.getBoundingClientRect().right) open();
  });
  /* Resting on a word offers it a heart. The heart stays while the pointer crosses over to it. */
  const over = j => { clearTimeout(hoverOff); if (hover !== j) { hover = j; frame(); } };
  const away = () => { clearTimeout(hoverOff); hoverOff = setTimeout(() => { if (hover >= 0) { hover = -1; frame(); } }, 220); };
  el.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    const h = e.target.closest('.dhs .hbox'), r = e.target.closest('.dr');
    if (h) over(+h.dataset.j); else if (r) over(+r.dataset.j);
    else if (e.target === input && st.sel >= 0 && e.clientX < mirror.getBoundingClientRect().right) over(st.sel);
    else away();
  });
  el.addEventListener("pointerleave", away);
  /* a click on a heart keeps its word or lets it go; a press held down changes places with the favourites */
  heartsEl.addEventListener('pointerdown', e => {
    const b = e.target.closest('.hbox');
    if (!b || busy()) return;
    const w = words[+b.dataset.j];
    F.press(b, e, () => F.toggle(w), () => show(view === 'fav' ? 'all' : 'fav'));
  });
  rowsEl.addEventListener('click', e => { const r = e.target.closest('.dr'); if (r && !busy()) { browse(0, +r.dataset.j); if (!finger) input.focus(); } });
  el.addEventListener('pointerdown', e => { if (!finger && e.target !== input && !e.target.closest('.dr, .ddial')) { e.preventDefault(); input.focus(); } });
  /* A finger drags the list: an entry for every STEP it travels, and when it is flicked the index runs on a little,
     each entry slower than the last. A tap on the empty page asks to type. */
  if (finger) {
    const STEP = 36, own = '.hbox, .ddial, .dhint b, .dnone';
    let pan = null, coast = 0, swiped = false;
    const edge = d => (d < 0 ? st.sel <= 0 : st.sel >= words.length - 1) && !st.unknown;
    el.addEventListener('pointerdown', e => {
      clearTimeout(coast); swiped = false;
      if (e.pointerType === 'mouse' || busy() || e.target.closest(own) || (e.target === input && held() && e.clientX <= mirror.getBoundingClientRect().right)) return;
      pan = { id: e.pointerId, y: e.clientY, from: e.clientY, last: e.clientY, t: performance.now(), v: 0, moved: false };
    });
    el.addEventListener('pointermove', e => {
      if (!pan || e.pointerId !== pan.id || busy()) return;
      if (!pan.moved) { if (Math.abs(e.clientY - pan.from) < 10) return; pan.moved = swiped = true; pan.y = e.clientY; input.blur(); }
      const now = performance.now();
      if (now > pan.t) { pan.v = pan.v * 0.6 + (pan.last - e.clientY) / (now - pan.t) * 0.4; pan.t = now; pan.last = e.clientY; }
      while (Math.abs(pan.y - e.clientY) >= STEP) { const d = Math.sign(pan.y - e.clientY); pan.y -= d * STEP; if (!edge(d)) browse(d); }
    });
    const lift = e => {
      if (!pan || e.pointerId !== pan.id) return;
      const { v, moved, t } = pan; pan = null;
      if (!moved || e.type === 'pointercancel' || performance.now() - t > 80 || Math.abs(v) < 0.5) return;
      const d = Math.sign(v);
      let wait = STEP / Math.abs(v);
      const on = () => { if (!st.on || busy() || edge(d)) return; browse(d); wait *= 1.22; if (wait < 240) coast = setTimeout(on, wait); };
      coast = setTimeout(on, wait);
    };
    el.addEventListener('pointerup', lift); el.addEventListener('pointercancel', lift);
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      /* the lift of the press that brought the index here is not a tap on it */
      if (busy() || performance.now() - since < 600) return;
      if (b) { if (b.dataset.act === 'open') open(); else show(view === 'fav' ? 'all' : 'fav'); return; }
      if (!swiped && e.target !== input && !e.target.closest(own + ', .dr') && !el.classList.contains('nofav')) input.focus();
    });
    /* the favourites with nothing in them: how a finger keeps a word, and the way back */
    el.querySelector('.dnone span').textContent = 'Tap the heart beside a word to save it here.';
    el.querySelector('.dnone').insertAdjacentHTML('beforeend', '<button type="button" data-act="list">All words</button>');
    /* the keyboard takes its room from the bottom of the screen: the index keeps to what is left */
    const vv = window.visualViewport, room = () => document.documentElement.style.setProperty('--kb', Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) + 'px');
    if (vv) [ 'resize', 'scroll' ].forEach(t => vv.addEventListener(t, () => { room(); if (st.on) draw(); }));
  }
  let acc = 0, last = 0;
  el.addEventListener('wheel', e => {
    e.preventDefault();
    /* the index glides on a little after the fingers lift, but never on a scroll that began on a word's lens dial */
    const d = window.Wheel.push(e, true);
    if (busy()) return;
    const now = performance.now();
    if (now - last > 220) acc = 0;
    last = now;
    acc += d;
    if (Math.abs(acc) >= 50) { browse(Math.sign(acc)); acc = 0; }
  }, { passive: false });
  const dial = el.querySelector('.ddial');
  let drag = null;
  dial.addEventListener('pointerdown', e => { e.preventDefault(); dial.setPointerCapture(e.pointerId); drag = e.clientY; });
  dial.addEventListener('pointermove', e => { if (drag != null && Math.abs(drag - e.clientY) >= 36) { browse(Math.sign(drag - e.clientY)); drag = e.clientY; } });
  ['pointerup', 'pointercancel'].forEach(t => dial.addEventListener(t, () => { drag = null; if (!finger) input.focus(); }));
  addEventListener('resize', () => { if (st.on) draw(); });

  /* Show the dictionary. With a word, it stands at that word, selected; without one, it waits for typing.
     from: where the word and its letters stood on the page, so that it can travel from there to the reading position. */
  function enter(word, from) {
    ending?.();
    /* the favourites stay showing for a word that is one of them; any other word is found in the whole index */
    if (view === 'fav' && !(word && F.has(word))) view = 'all';
    reload();
    const i = word ? words.indexOf(word) : -1;
    st.on = true; since = performance.now(); el.classList.add('on'); document.body.classList.add('dict');
    place(i);
    if (from && i >= 0) travel(from.rect, from.letters, mirror);
  }
  /* The selected word moves between the reading position and its place as the main word, while the index recedes and
     the dials change places. Its letters go one by one to where the lens has them. A trip that starts before the last has ended ends it at once. */
  let ending = null;
  function travel(rect, letters, to, done) {
    ending?.();
    const M = window.Motion, coming = to === mirror, body = document.body.classList;
    body.add('trip');
    /* another form of the word has other letters: then the word travels as it is, and gives way on arrival */
    const flown = M.fly(letters, to); M.dials(!coming);
    if (!flown && !coming) to.classList.add('flying');
    const me = mirror.getBoundingClientRect(), dx = rect.left - me.left, dy = rect.top + rect.height / 2 - me.top - me.height / 2, T = M.time;
    const there = `translate(${dx}px,${dy}px)`;
    /* a kept word takes its heart along; it wears the colour of where it is going */
    const ride = st.sel >= 0 && F.has(words[st.sel]) ? F.heart() : null;
    if (ride) { ride.classList.add('ride'); wrap.append(ride); F.size(ride, narrow.matches ? 1 : 3, coming); el.classList.add('trav'); }
    wrap.style.transition = 'none'; wrap.style.transform = coming ? there : '';
    if (flown && !coming) mirror.style.visibility = 'hidden';
    el.classList.toggle('going', true);
    void wrap.offsetWidth;
    wrap.style.transition = `transform ${T}ms cubic-bezier(.2,.8,.2,1)`; wrap.style.transform = coming ? '' : there;
    if (coming) { el.classList.remove('going'); M.rise(rowsEl, hint); }
    const timer = setTimeout(() => ending?.(), T + 20);
    ending = () => {
      clearTimeout(timer); ending = null;
      ride?.remove(); el.classList.remove('trav', 'going'); to.classList.remove('flying'); body.remove('trip'); done?.(); M.rest();
      wrap.style.transition = wrap.style.transform = mirror.style.visibility = '';
    };
  }
  function leave(to, done) {
    const end = () => { st.on = false; el.classList.remove('on'); document.body.classList.remove('dict'); input.blur(); done?.(); };
    if (!to) return end();
    const letters = window.Motion.read(mirror);
    /* the whole word, in white, is what travels */
    Object.assign(st, { raw: words[st.sel] ?? st.raw, sug: '', browsing: true }); draw();
    travel(to.getBoundingClientRect(), letters, to, end);
  }
  /* empty the input: back to the bare line that waits for a word */
  function clear() {
    if (!st.raw) return false;
    st.raw = input.value = ''; st.browsing = false; st.glide = false; S.tick(0.35); seek(); input.focus({ preventScroll: true });
    return true;
  }
  /* from the favourites, a step back is the whole index */
  function back() { if (view !== 'fav') return false; show('all'); return true; }
  /* what the keyboard can do here, for the bar of shortcuts */
  const scene = () => {
    const none = el.classList.contains('nofav'), blank = el.classList.contains('empty'), entry = !none && !blank && st.sel >= 0 && !st.floating && !st.unknown;
    return { tab: entry && !!st.sug, clear: !none && !!st.raw, keep: entry ? (F.has(words[st.sel]) ? 'Unfavourite' : 'Favourite') : '', list: view === 'fav' ? 'All words' : blank && !F.all().length ? '' : finger ? 'Favourites' : 'Favourites only' };
  };
  return { enter, leave, clear, back, show, st, scene, set view(v) { view = v; }, set onOpen(f) { onOpen = f; }, set onHold(f) { onHold = f; }, get box() { return mirror.getBoundingClientRect(); }, get word() { return st.sel >= 0 ? words[st.sel] : null; } };
})();
