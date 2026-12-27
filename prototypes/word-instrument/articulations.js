/* The Articulations page: the fifteen positions of the mouth, each with the sounds made in it. Click a face to hear
   its sounds one after the other, or a symbol to hear that one alone. The face at rest says the alphabet, taking
   the position of each sound as it goes. One face plays at a time: starting another stops the one before. */
(() => {
  const V = window.Voice, M = window.Mouth, GAP = 140, sharp = Math.max(2, Math.ceil(devicePixelRatio || 1));
  document.querySelectorAll('[data-ic]').forEach(el => { el.outerHTML = window.Icon(el.dataset.ic, 14); });
  /* each face: its position, and its sounds as [symbol, how the voice is asked for it]. A consonant is said with a
     neutral vowel after it, since most cannot be heard alone */
  const FACES = [
    ['rest', []],
    ['PP', [['p', 'p@'], ['b', 'b@'], ['m', 'm@']]], ['FF', [['f', 'f@'], ['v', 'v@']]],
    ['TH', [['θ', 'T@'], ['ð', 'D@']]], ['DD', [['t', 't@'], ['d', 'd@']]], ['nn', [['n', 'n@'], ['l', 'l@']]],
    ['kk', [['k', 'k@'], ['g', 'g@'], ['ŋ', '@N'], ['h', 'h@']]], ['CH', [['ʃ', 'S@'], ['ʒ', 'Z@'], ['tʃ', 'tS@'], ['dʒ', 'dZ@']]], ['SS', [['s', 's@'], ['z', 'z@']]],
    ['RR', [['ɹ', 'r@']]], ['U', [['w', 'w@'], ['u', 'u:'], ['ʊ', 'U']]], ['O', [['ɔ', 'O:'], ['ɒ', '0']]],
    ['I', [['ɪ', 'I'], ['i', 'i:'], ['j', 'j@']]], ['E', [['ə', '@'], ['ɜ', '3:'], ['ʌ', 'V'], ['ɛ', 'E']]], ['aa', [['æ', 'a'], ['ɑ', 'A:']]]
  ];
  /* the names of the letters, sound by sound, so the resting face can follow them */
  const ABC = { a: 'eɪ', b: 'b iː', c: 's iː', d: 'd iː', e: 'iː', f: 'ɛ f', g: 'dʒ iː', h: 'eɪ tʃ', i: 'aɪ', j: 'dʒ eɪ', k: 'k eɪ', l: 'ɛ l', m: 'ɛ m',
    n: 'ɛ n', o: 'əʊ', p: 'p iː', q: 'k j uː', r: 'ɑː', s: 'ɛ s', t: 't iː', u: 'j uː', v: 'v iː', w: 'd ʌ b ə j uː', x: 'ɛ k s', y: 'w aɪ', z: 'z ɛ d' };

  const box = document.getElementById('faces');
  box.innerHTML = FACES.map(([pose, sounds], i) => `<div class="face" data-i="${i}">
    <button type="button" class="mo" aria-label="${sounds.length ? 'Hear ' + sounds.map(s => s[0]).join(', ') : 'Hear the alphabet'}"><canvas width="${248 * sharp}" height="${238 * sharp}"></canvas></button>
    <div class="sy">${sounds.length ? sounds.map((s, n) => `<button type="button" data-n="${n}">${s[0]}</button>`).join('') : '<span class="az">A–Z</span>'}</div></div>`).join('');
  const faces = [...box.children].map((el, i) => ({ el, cv: el.querySelector('canvas'), pose: FACES[i][0], sounds: FACES[i][1] }));
  const draw = (f, pose = f.pose, live = false) => M.paint(f.cv, pose, live);
  faces.forEach(f => draw(f));

  let turn = 0, timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  function quiet() {
    turn++; timers.forEach(clearTimeout); timers = []; V.stop();
    faces.forEach(f => { draw(f); f.el.querySelectorAll('.on').forEach(x => x.classList.remove('on')); });
    faces[0].el.querySelector('.az').textContent = 'A–Z';
  }
  /* the voice loads after the page: a click made before it is ready waits for it */
  const ready = (mine, then) => { if (mine !== turn) return; if (V.ready) then(); else later(() => ready(mine, then), 120); };

  /* the sounds of one face from n on, or only sound n */
  function sound(f, n, alone, mine) {
    if (mine !== turn) return;
    const mark = f.el.querySelectorAll('.sy button'), [, ask] = f.sounds[n];
    mark.forEach((b, i) => b.classList.toggle('on', i === n));
    draw(f, f.pose, true);
    const over = () => { if (mine !== turn) return; if (alone || n + 1 === f.sounds.length) quiet(); else { mark[n].classList.remove('on'); later(() => sound(f, n + 1, false, mine), GAP); } };
    if (!V.say(`[[${ask}]]`, 1, 0, true, null, over)) quiet();
  }
  /* the alphabet, a letter at a time: the face takes the position of each sound, and two for a sound that moves */
  function letter(f, n, mine) {
    if (mine !== turn) return;
    const abc = Object.keys(ABC), az = f.el.querySelector('.az');
    if (n === abc.length) return quiet();
    const phones = ABC[abc[n]].split(' ');
    az.textContent = abc[n].toUpperCase(); az.classList.add('on');
    const ok = V.say(abc[n], phones.length, 0, false, (k, ms) => {
      const [a, b] = M.of(phones[k]);
      draw(f, a, true);
      if (b && b !== a) later(() => { if (mine === turn) draw(f, b, true); }, ms / 2);
    }, () => later(() => letter(f, n + 1, mine), GAP));
    if (!ok) quiet();
  }
  box.addEventListener('click', ev => {
    const f = faces[ev.target.closest('.face')?.dataset.i], b = ev.target.closest('button');
    if (!f || !b) return;
    quiet();
    const mine = turn;
    if (!f.sounds.length) { f.el.querySelector('.az').classList.add('on'); draw(f, 'rest', true); return ready(mine, () => letter(f, 0, mine)); }
    const n = b.dataset.n;
    draw(f, f.pose, true);
    ready(mine, () => sound(f, n ? +n : 0, !!n, mine));
  });
})();
