/* The Articulations view of the page of sounds: the fifteen positions of the mouth, each with the sounds made in it.
   Click a face to hear its sounds one after the other, or a symbol to hear that one alone. The face moves as it
   speaks. The face at rest says the alphabet. One face plays at a time: starting another stops the one before.
   This file also switches between the page's two views, so that going from one to the other loads nothing. */
(() => {
  const M = window.Mouth, GAP = 140, HOLD = 180, sharp = Math.max(2, Math.ceil(devicePixelRatio || 1));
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

  let turn = 0, timers = [], free = 0;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  function quiet() {
    turn++; timers.forEach(clearTimeout); timers = []; window.Voice?.stop();
    faces.forEach(f => { draw(f); f.el.querySelectorAll('.on').forEach(x => x.classList.remove('on')); });
    faces[0].el.querySelector('.az').textContent = 'A–Z';
  }
  /* The voice is large, so it is fetched once the page is up, or at the first click if that comes sooner.
     A click made before it is ready waits for it */
  let asked = false;
  const fetchVoice = () => { if (asked) return; asked = true; ['formant.js', 'voice.js'].forEach(src => document.body.append(Object.assign(document.createElement('script'), { src, async: false }))); };
  addEventListener('load', () => setTimeout(fetchVoice, 400));
  const ready = (mine, then) => { fetchVoice(); if (mine !== turn) return; if (window.Voice?.ready) then(); else later(() => ready(mine, then), 120); };

  /* the sounds of one face from n on, or only sound n */
  function sound(f, n, alone, mine) {
    if (mine !== turn) return;
    const mark = f.el.querySelectorAll('.sy button'), [, ask] = f.sounds[n], t0 = performance.now();
    /* a consonant is said with a neutral vowel beside it, and the face goes there too; a quick one is held long enough to be seen */
    const poses = ask === '@N' ? ['E', f.pose] : /.@$/.test(ask) ? [f.pose, 'E'] : [f.pose];
    mark.forEach((b, i) => b.classList.toggle('on', i === n));
    draw(f, poses[0], true);
    const over = () => { if (mine !== turn) return; if (alone || n + 1 === f.sounds.length) quiet(); else { mark[n].classList.remove('on'); draw(f); later(() => sound(f, n + 1, false, mine), GAP); } };
    const move = k => { if (k) later(() => { if (mine === turn) draw(f, poses[k], true); }, Math.max(0, HOLD - (performance.now() - t0))); };
    if (!window.Voice.say(`[[${ask}]]`, poses.length, 0, true, move, over)) quiet();
  }
  /* the alphabet, a letter at a time: the face takes the position of each sound, and two for a sound that moves */
  function letter(f, n, mine) {
    if (mine !== turn) return;
    const abc = Object.keys(ABC), az = f.el.querySelector('.az');
    if (n === abc.length) return quiet();
    const phones = ABC[abc[n]].split(' ');
    az.textContent = abc[n].toUpperCase(); az.classList.add('on');
    const ok = window.Voice.say(abc[n], phones.length, 0, false, (k, ms) => {
      /* a quick sound keeps its position for a moment, so that it can be seen; the next one waits for it */
      const [a, b] = M.of(phones[k]), wait = Math.max(0, free - performance.now());
      free = performance.now() + wait + 110;
      later(() => { if (mine === turn) draw(f, a, true); }, wait);
      if (b && b !== a) later(() => { if (mine === turn) draw(f, b, true); }, wait + ms / 2);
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
  /* the two views. The address keeps which one is open, so Back and a reload return to it */
  function page() {
    const name = location.hash === '#articulations' ? 'articulations' : 'earcons';
    quiet();
    document.body.dataset.page = name;
    ['earcons', 'articulations'].forEach(p => { document.getElementById('p-' + p).hidden = p !== name; });
    document.title = (name === 'earcons' ? 'Earcons' : 'Articulations') + ' · Word instrument';
    scrollTo(0, 0);
  }
  addEventListener('hashchange', page);
  page();
})();
