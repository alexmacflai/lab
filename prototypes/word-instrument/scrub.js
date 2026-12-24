/* In Pronounce, move the pointer along the word and each sound plays as it crosses: slowly, backwards,
   or resting on one syllable. A thin line marks the place. It stops when a drag or the ring of forms opens. */
window.Scrub = (() => {
  const L = window.LEX, word = document.getElementById('word'), line = document.getElementById('play');
  let cur = -1;
  function at(x) {
    const syl = [...word.querySelectorAll('.syl-w')], box = document.getElementById('wbox').getBoundingClientRect(), wr = word.getBoundingClientRect();
    if (!syl.length) return;
    x = Math.max(wr.left, Math.min(wr.right - 1, x));
    line.style.left = (x - box.left) + 'px'; line.style.top = (wr.top - box.top + wr.height * .12) + 'px'; line.style.height = wr.height * .96 + 'px'; line.classList.add('on');
    /* the syllable under the pointer, then the sound within it, sharing its width evenly */
    let s = syl.findIndex(el => x < el.getBoundingClientRect().right);
    if (s < 0) s = syl.length - 1;
    const r = syl[s].getBoundingClientRect(), mine = L.phones.map((p, i) => [p, i]).filter(([p]) => p[1] === s);
    if (!mine.length) return;
    const i = mine[Math.max(0, Math.min(mine.length - 1, Math.floor((x - r.left) / r.width * mine.length)))][1];
    syl.forEach((el, k) => { el.classList.toggle('now', k === s); el.classList.toggle('rest', k !== s); });
    if (i === cur) return;
    cur = i;
    window.Mouth.set(L.phones[i][0], true, window.Voice.one(L.word, L.phones.length, i) || 160, true);
  }
  function end() {
    if (cur >= 0 && !window.App.st.playing) window.Mouth.set(null, false, 0, true);
    cur = -1; line.classList.remove('on');
    word.querySelectorAll('.syl-w').forEach(el => el.classList.remove('now', 'rest'));
  }
  return { at, end };
})();
