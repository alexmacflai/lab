{
  const L = window.LEX, S = window.Sound, X = window.Lenses, F = window.Fav, M = window.Motion, $ = id => document.getElementById(id);
  /* the levels, from the whole dictionary down to the sounds of one word */
  const order = ['dictionary', 'compare', 'define', 'transform', 'dissect', 'pronounce'], D = window.Dict;
  const st = { lens: 'define', role: L.role, piece: '', open: null, tip: false, now: -1, fam: {}, more: false, slow: false, playing: false, resume: 0, ph: -1 };

  /* what the page shows now, and a change of word that is still waiting for the old one to fade */
  const drawn = { word: '', lens: '' };
  let owed = 0;
  function paint(fade) {
    clearTimeout(owed);
    if (st.lens === 'dictionary') return;
    /* the piece being examined: the one already picked if this word has it, or else its root */
    if (!L.morphemes.some(x => x.id === st.piece)) st.piece = (L.morphemes.find(x => x.kind === 'root') || L.morphemes[0]).id;
    st.reel = reelAt();
    const v = X[st.lens](st);
    const apply = () => {
      drawn.word = L.word; drawn.lens = st.lens;
      $('word').innerHTML = v.word; $('sub').innerHTML = v.sub;
      $('head').classList.toggle('ipa', st.lens === 'pronounce'); $('head').classList.toggle('tf', st.lens === 'transform');
      $('main').dataset.lens = st.lens;
      $('lens').innerHTML = v.body;
      window.Mouth.rest();
      mark();
      settle();
      window.Keys?.painted();
      $('word').classList.remove('out'); $('lens').classList.remove('out');
    };
    window.App?.onLens?.(st.lens);
    if (!fade) return apply();
    /* another lens on the same word: its letters travel to where this lens has them */
    if (drawn.word === L.word && drawn.lens !== st.lens) { const from = lift(); apply(); M.fly(from, $('word')); M.rise(...notes(), $('sub'), $('lens')); return; }
    $('word').classList.add('out'); $('lens').classList.add('out');
    owed = setTimeout(apply, 140);
  }
  /* what a lens writes under the word's letters comes in with the lens; the letters themselves never fade */
  const notes = () => [...$('word').querySelectorAll('.col, .note, sub, .sm')];
  /* take the lens off the page to fade where it stood; gives back where the word's letters were */
  function lift() {
    const from = M.read($('word'));
    M.lift($('word'), $('sub'), $('lens'), drawn.lens === 'pronounce');
    return from;
  }
  /* The heart of a favourite word stands to the left of the word, outside its column. It is not inside the
     scrolling page, which would cut it off, so it is placed by hand at the middle of the word's line. */
  const heart = F.heart(), narrow = matchMedia('(max-width: 820px)'), phone = matchMedia('(max-width: 560px)');
  heart.id = 'fav'; $('main').after(heart);
  let offer = !F.hovers, offerOff = 0;
  const mark = how => {
    const fav = F.has(L.word), n = st.lens !== 'dictionary' && (fav || offer) ? (narrow.matches ? 1 : 3) : 0;
    F.size(heart, n, false, how, !fav);
    heart.classList.toggle('live', !!n);
  };
  F.on(() => mark('keep'));
  /* Resting on the word offers it a faint heart, which stays while the pointer crosses over to it. A click on
     the heart keeps the word or lets it go; a press held down goes to the favourites. */
  if (F.hovers) {
    const rest = v => { clearTimeout(offerOff); offerOff = setTimeout(() => { if (offer !== v) { offer = v; mark(); } }, v ? 0 : 220); };
    [$('word'), heart].forEach(el => { el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') rest(true); }); el.addEventListener('pointerleave', () => rest(false)); });
  }
  heart.addEventListener('pointerdown', e => {
    if (document.body.classList.contains('ctl') || st.lens === 'dictionary') return;
    F.press(heart, e, () => F.toggle(L.word), () => {
      const fav = F.has(L.word);
      if (fav) D.view = 'fav';
      go('dictionary');
      if (!fav) D.show('fav');
    });
  });
  /* the smallest a long word is set, in px */
  const LEAST = 20;
  /* after a paint: fit a long word beside the dial, line things up, and let the dials roll to their place */
  function settle() {
    const word = $('word'), head = $('head');
    head.style.setProperty('--k', 1); head.classList.add('roomy');
    const room = $('wbox').clientWidth, wide = () => word.getBoundingClientRect().width;
    const set = k => { head.style.setProperty('--k', k); return wide(); }, low = LEAST / parseFloat(getComputedStyle(word).fontSize);
    /* Dissect's columns do not shrink with the type, so one step may not be enough */
    let k = 1, w = wide();
    if (w > room) { head.classList.remove('roomy'); w = wide(); }
    for (let i = 0; i < 12 && w > room && k > low; i++) { k = Math.max(low, Math.floor(k * room / w * 1000) / 1000); w = set(k); }
    /* where there are more columns than the room can hold, as on a phone, small type would gain nothing */
    if (w > room && st.lens === 'dissect') set(Math.max(low, .6));
    alignIpa(); alignNotes(); alignRows();
    const wr = word.getBoundingClientRect(), bd = document.body.getBoundingClientRect();
    heart.style.top = (wr.top + wr.height / 2 - bd.top) + 'px';
    requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('[data-to]').forEach(el => { el.style.transform = `translateY(${el.dataset.to}${el.dataset.unit || 'em'})`; })));
  }
  /* Compare's bars start after its longest word, and never nearer than they do beside a word of usual length.
     Each meaning, there and in Transform, opens a fixed distance from its own word. */
  function alignRows() {
    document.querySelectorAll('#lens .freel li').forEach(li => li.style.setProperty('--x', li.querySelector('b').offsetWidth + 'px'));
    const list = document.querySelector('#lens .scale');
    if (!list) return;
    const rows = [...list.children], wide = rows.map(li => li.querySelector('.w').offsetWidth - 12);
    rows.forEach((li, i) => li.style.setProperty('--x', wide[i] + 'px'));
    $('lens').style.setProperty('--words', Math.max(Math.min(258, list.clientWidth * .36), Math.round(Math.max(...wide)) + 24) + 'px');
  }
  /* line the syllables' sounds up on one row, a fixed distance under the word's baseline */
  function alignIpa() {
    const base = $('word').querySelector('.base');
    if (!base) return;
    const y = base.getBoundingClientRect().bottom;
    $('word').querySelectorAll('.syl-w').forEach(s => { const top = y - s.getBoundingClientRect().top; s.querySelector('sub').style.top = (top + 24) + 'px'; s.querySelector('.sm').style.top = (top + 55) + 'px'; });
  }
  /* The meanings of the pieces wrap inside their columns: the list under them starts below the tallest. A meaning may
     widen its column a little, to stay on fewer lines, where the word still fits. */
  function alignNotes() {
    const list = $('lens').firstElementChild;
    if (st.lens !== 'dissect' || !list) return;
    /* on a phone only the picked piece shows its kind and meaning, on a line as wide as the page: every piece's line
       starts at the word's left edge, and the list keeps clear of the tallest, so that picking another moves nothing */
    const flat = phone.matches, left = $('wbox').getBoundingClientRect().left;
    $('word').querySelectorAll('.col').forEach(c => { c.style.setProperty('--cx', (flat ? c.getBoundingClientRect().left - left : 0) + 'px'); });
    $('word').style.setProperty('--room', $('wbox').clientWidth + 'px');
    list.style.marginTop = Math.max(0, ...[...$('word').querySelectorAll('.note')].map(n => n.offsetHeight - (flat ? 24 : 45))) + 'px';
  }
  addEventListener('resize', settle);
  document.fonts?.ready.then(settle);

  function go(lens) {
    if (lens === st.lens) return;
    hush(); window.Scrub?.end();
    if (st.lens === 'dictionary') { fromDict(lens); return; }
    /* up to the dictionary: the word travels to the reading position of the index, where it stays selected */
    if (lens === 'dictionary') { clearTimeout(owed); const rect = $('word').getBoundingClientRect(), letters = lift(); st.lens = lens; S.lock(0); note(true); D.enter(L.word, { rect, letters }); window.App?.onLens?.(lens); return; }
    st.lens = lens; if (lens !== 'compare') st.open = null;
    st.tip = false;
    S.lock((order.indexOf(lens) - 1) / 4);
    note(true);
    paint(true);
    /* only now, so that what is left behind fades where it stood */
    $('main').scrollTo({ top: 0 });
  }

  /* Each word opened is a step in the browser's history, so Back returns to the word before, in the lens
     it was left in. Where the page may not change its own address, the step is kept without one. */
  function note(replace) {
    const blank = st.lens === 'dictionary' && !D.word, s = { w: blank ? null : D.st.on && D.word || L.word, lens: st.lens }, f = replace ? 'replaceState' : 'pushState';
    try { history[f](s, '', '#' + (s.w || '')); } catch (e) { try { history[f](s, ''); } catch (x) { /* no history here: Back is not available */ } }
  }
  function show(w, lens) {
    /* a word whose details have not arrived is shown as soon as they do */
    if (w && !L.loaded(w)) { L.ready(w, () => show(w, lens)); return; }
    hush(); window.Scrub?.end(); window.Radial?.close();
    if (w) { if (w !== L.word) st.more = false; L.open(w); st.role = L.role; } st.now = -1; st.open = null; st.tip = false;
    if (lens && order.includes(lens)) st.lens = lens;
    if (st.lens === 'dictionary') { D.enter(w); window.App?.onLens?.(st.lens); return; }
    if (D.st.on) D.leave();
    $('main').scrollTo({ top: 0 });
    paint(true);
  }
  /* open another word of the collection, staying in the lens; a word that is not in it goes nowhere */
  function openWord(w) {
    if (w === L.word) return;
    if (!L.has(w)) { S.dull(); return; }
    L.ready(w, () => { note(true); show(w); note(false); S.lock(0.5); });
  }
  /* a word chosen in the dictionary opens in Define: it travels up to its place as the main word */
  function fromDict(lens, w = D.word || L.word) {
    if (!L.loaded(w)) { L.ready(w, () => fromDict(lens, w)); return; }
    note(true);
    L.open(w); st.role = L.role; st.now = -1; st.more = false; if (lens !== 'compare') st.open = null; st.lens = lens;
    paint();
    S.lock((order.indexOf(lens) - 1) / 4);
    M.rise(...notes(), $('sub'), $('lens'));
    D.leave($('word'), () => note(false));
  }
  D.onOpen = w => fromDict('define', w);
  /* a control is about to be used on the word selected in the dictionary: it becomes the current word first */
  D.onHold = w => { if (!L.open(w)) { L.fetch(w); return false; } st.role = L.role; return true; };
  addEventListener('popstate', e => {
    let w = e.state?.w;
    if (e.state?.lens === 'dictionary') { if (!w || L.has(w)) show(w, 'dictionary'); return; }
    if (!w) { try { w = L.find(decodeURIComponent(location.hash.slice(1))); } catch (x) { return; } }
    if (L.has(w) && (w !== L.word || (e.state?.lens && e.state.lens !== st.lens))) show(w, e.state?.lens);
  });

  /* choosing a form makes it the word in every lens */
  function setRole(i) {
    i = Math.max(0, Math.min(L.roles.length - 1, i));
    /* from the dictionary, the ring of forms switches the word and opens its definition */
    if (st.lens === 'dictionary') { fromDict('define', L.roles[i].w); return; }
    if (i === st.role) { S.dull(); return; }
    if (!L.loaded(L.roles[i].w)) { L.ready(L.roles[i].w, () => setRole(i)); return; }
    hush(); st.role = i; st.now = -1; st.open = null;
    L.open(L.roles[i].w); st.more = false;
    S.detent(1 - i / 4);
    note(true);
    paint();
  }
  /* where the list of words is right now, in px: a turn made while it is still moving goes on from there */
  function reelAt() {
    const reel = document.querySelector('#lens .freel');
    return reel && { key: reel.dataset.key, y: new DOMMatrix(getComputedStyle(reel).transform).f };
  }
  /* tip: the word was tapped by a finger, which asks for its meaning as well */
  function setFam(i, tip = false) {
    const f = X.family(st);
    i = Math.max(0, Math.min(f.list.length - 1, i));
    if (i === f.idx) { S.dull(); return; }
    st.fam[f.key] = i; st.tip = tip;
    S.detent(1 - i / f.list.length);
    paint();
  }
  /* turn whichever dial of words the lens has, one place */
  function turn(d) {
    if (st.lens === 'transform') setRole(st.role + d);
    else if (st.lens === 'dissect') setFam(X.family(st).idx + d);
    else return false;
    return true;
  }
  const dialled = () => st.lens === 'transform' || st.lens === 'dissect';

  addEventListener('keydown', e => {
    const ctl = document.body.classList.contains('ctl');
    /* Escape steps back: out of an open control, then from a word to the dictionary, then to an empty dictionary */
    if (e.key === 'Escape') {
      let used = true;
      if (ctl) window.Gesture.cancel();
      else if (window.Keys?.cancel()) { /* the keyboard was looking along a group: back to rest */ }
      else if (st.lens !== 'dictionary') go('dictionary');
      else used = D.clear();
      /* a page that shows this one in a frame takes an Escape left unclaimed as leaving the frame, and the keyboard goes
         with it. So it is claimed whenever it did something here, and only one with nothing left to do goes out. */
      if (used) e.preventDefault();
      return;
    }
    if (ctl) { if (!e.target.closest('input')) e.preventDefault(); return; }
    /* Shift and Enter keeps the word, or lets it go, in every lens. In the dictionary its own line listens. */
    if (F.keeps(e) && st.lens !== 'dictionary') { e.preventDefault(); if (!e.repeat) F.toggle(L.word); return; }
    if (e.target.closest('input')) return;
    window.Keys?.key(e);
  });

  /* scrolling anywhere but the lens dial turns the dial of words, one place a push */
  /* It turns as the index does: the further the scroll, the more places, and it glides on a little after the fingers lift */
  let acc = 0, last = 0;
  $('main').addEventListener('wheel', e => {
    if (!dialled() || e.target.closest('#dial')) return;
    e.preventDefault();
    const d = window.Wheel.push(e, true);
    if (document.body.classList.contains('ctl')) return;
    const now = performance.now();
    if (now - last > 220) acc = 0;
    last = now;
    acc += d;
    if (Math.abs(acc) >= 50) { turn(Math.sign(acc)); acc = 0; }
  }, { passive: false });

  /* and so does a finger dragged up or down under the word, or a mouse dragged on the dial of words */
  let drag = null, dragged = false;
  $('lens').addEventListener('pointerdown', e => {
    dragged = false;
    if (!dialled() || (e.pointerType === 'mouse' && !e.target.closest('.forms'))) return;
    drag = { y: e.clientY, id: e.pointerId };
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = drag.y - e.clientY;
    if (Math.abs(dy) >= 30) { dragged = true; turn(Math.sign(dy)); drag.y = e.clientY; }
  });
  addEventListener('pointerup', () => { drag = null; });
  addEventListener('pointercancel', () => { drag = null; });

  const hovers = matchMedia('(hover: hover)').matches;
  $('main').addEventListener('click', e => {
    if (dragged) { dragged = false; return; }
    const row = e.target.closest('[data-row]'), role = e.target.closest('[data-role]'), fam = e.target.closest('[data-fam]');
    const say = e.target.closest('[data-say]');
    if (e.target.closest('[data-more]')) { st.more = !st.more; S.tick(0.5); paint(); }
    /* a pointer that can hover shows a row's meaning by hovering; a finger taps for it */
    /* a click on a word opens it: in Compare any row's word, with a finger once its meaning is showing; in Dissect the word at the mark */
    if (row && e.target.closest('.w') && (hovers || st.open === row.dataset.row)) openWord(row.dataset.w);
    else if (row && !hovers) { st.open = st.open === row.dataset.row ? null : row.dataset.row; S.tick(0.6); paint(); }
    if (role) setRole(+role.dataset.role);
    /* in Dissect a finger sees the meaning of the word at the mark with one tap, and opens the word with the next */
    if (fam && fam.classList.contains('on') && !hovers && !st.tip) { st.tip = true; S.tick(0.6); paint(); }
    else if (fam && fam.classList.contains('on') && fam.dataset.w !== L.word) openWord(fam.dataset.w);
    else if (fam && fam.classList.contains('on') && !hovers) { st.tip = false; paint(); }
    else if (fam) setFam(+fam.dataset.fam, !hovers);
    if (say) speak();
    const speed = e.target.closest('[data-speed]'), mark = e.target.closest('.sm');
    if (speed) { if (lever.moved) lever.moved = false; else setSlow(!st.slow); }
    if (mark && !hovers) mark.classList.toggle('open');
  });
  /* the speed lever: click it to flip it, or drag it down to half speed and up to full speed */
  const lever = { y: null, moved: false };
  function setSlow(v) {
    if (v === st.slow) return;
    st.slow = v; S.shift(!v);
    const el = document.querySelector('[data-speed]');
    if (el) { el.classList.toggle('slow', v); el.setAttribute('aria-checked', v); }
    window.Keys?.render();
  }
  $('lens').addEventListener('pointerdown', e => {
    const el = e.target.closest('[data-speed]');
    if (!el) return;
    lever.y = e.clientY; lever.moved = false;
    try { el.setPointerCapture(e.pointerId); } catch (x) { /* no capture, the drag still works inside the lever */ }
  });
  $('lens').addEventListener('pointermove', e => {
    if (lever.y == null || Math.abs(e.clientY - lever.y) < 10) return;
    lever.moved = true;
    setSlow(e.clientY > lever.y);
  });
  ['pointerup', 'pointercancel'].forEach(t => $('lens').addEventListener(t, () => { lever.y = null; }));
  let over = null;
  $('lens').addEventListener('pointerover', e => {
    const row = e.pointerType === 'mouse' && e.target.closest('.scale li');
    if (row !== over) { over = row; if (row) S.tick(0.6); }
  });

  /* Play speaks the word from where it stopped; while it speaks, the same button pauses it there */
  const word = () => { if (st.lens === 'pronounce') { $('word').innerHTML = X.pronounce(st).word; alignIpa(); } };
  const button = () => { const b = document.querySelector('[data-say]'); if (b) { b.textContent = st.playing ? 'Pause' : 'Play'; b.classList.toggle('on', st.playing); } window.Keys?.render(); };
  function speak() {
    if (st.playing) { window.Voice.stop(); st.playing = false; st.resume = Math.max(0, st.ph); button(); return; }
    const from = st.resume;
    st.playing = window.Voice.say(L.say || L.word, L.phones.length, from, st.slow, (n, ms) => {
      st.ph = n; window.Mouth.set(L.phones[n][0], true, ms);
      if (L.phones[n][1] !== st.now) { st.now = L.phones[n][1]; word(); }
    }, () => { st.playing = false; st.resume = 0; st.ph = -1; st.now = -1; window.Mouth.set(null); word(); button(); });
    button();
  }
  /* one syllable alone, as a tap on it asks: it is said at the speed the lever stands at */
  function hear(s) {
    const mine = L.phones.map((p, i) => (p[1] === s ? i : -1)).filter(i => i >= 0);
    if (!mine.length) return;
    hush(); window.Voice.stop();
    const over = () => { st.playing = false; st.resume = 0; st.ph = -1; st.now = -1; window.Mouth.set(null); word(); button(); };
    st.playing = window.Voice.say(L.say || L.word, L.phones.length, mine[0], st.slow, (n, ms) => {
      st.ph = n; window.Mouth.set(L.phones[n][0], true, ms);
      if (st.now !== s) { st.now = s; word(); }
    }, over, mine[mine.length - 1] + 1);
    if (!st.playing) over(); else button();
  }
  /* leaving the lens, or changing the word, ends whatever was being said */
  function hush() {
    if (!st.playing && !st.resume) return;
    window.Voice.stop(); st.playing = false; st.resume = 0; st.ph = -1; st.now = -1;
  }

  /* the words that share a piece have arrived: the wheel of words fills in */
  L.onPieces = () => { if (st.lens === 'dissect') paint(); };

  window.App = { st, order, go, paint, speak, hear, setRole, setFam, setSlow, openWord };
  /* the page opens on the empty dictionary, unless its address names a word */
  if (!location.hash.slice(1) || !L.find(decodeURIComponent(location.hash.slice(1)))) { st.lens = 'dictionary'; D.enter(null); }
  note(true);
  paint();
}
