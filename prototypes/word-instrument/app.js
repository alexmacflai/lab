{
  const L = window.LEX, S = window.Sound, X = window.Lenses, $ = id => document.getElementById(id);
  const order = ['define', 'compare', 'transform', 'dissect', 'pronounce'];
  const st = { lens: 'define', role: 0, piece: 'spect', open: null, now: -1 };
  try { const saved = localStorage.getItem('word-instrument-lens'); if (order.includes(saved)) st.lens = saved; } catch (e) {}

  function paint(fade) {
    const v = X[st.lens](st);
    const apply = () => {
      $('word').innerHTML = v.word; $('sub').textContent = v.sub; $('head').classList.toggle('ipa', st.lens === 'pronounce'); alignIpa(); $('lens').innerHTML = v.body;
      $('word').classList.remove('out'); $('lens').classList.remove('out');
    };
    window.App?.onLens?.(st.lens);
    if (!fade) return apply();
    $('word').classList.add('out'); $('lens').classList.add('out');
    setTimeout(apply, 140);
  }
  /* line the syllables' sounds up on one row, a fixed distance under the word's baseline */
  function alignIpa() {
    const base = $('word').querySelector('.base');
    if (!base) return;
    const y = base.getBoundingClientRect().bottom;
    $('word').querySelectorAll('.syl-w').forEach(s => { s.querySelector('sub').style.top = (y - s.getBoundingClientRect().top + 8) + 'px'; });
  }
  addEventListener('resize', alignIpa);
  document.fonts?.ready.then(alignIpa);

  function go(lens) {
    if (lens === st.lens) return;
    st.lens = lens; if (lens !== 'compare') { st.open = null; st.hit = null; }
    try { localStorage.setItem('word-instrument-lens', lens); } catch (e) {}
    S.lock(order.indexOf(lens) / 4);
    $('main').scrollTo({ top: 0 });
    paint(true);
  }

  addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d && !e.target.closest('input')) go(order[(order.indexOf(st.lens) + d + 5) % 5]);
  });

  $('main').addEventListener('click', e => {
    const row = e.target.closest('[data-row]'), role = e.target.closest('[data-role]');
    const piece = e.target.closest('[data-piece]'), say = e.target.closest('[data-say]');
    if (row) { st.open = st.open === row.dataset.row ? null : row.dataset.row; S.tick(0.6); paint(); }
    if (role && +role.dataset.role !== st.role) { st.role = +role.dataset.role; S.detent(1 - st.role / 4); paint(); }
    if (piece) { const id = piece.dataset.piece || piece.dataset.p; if (id !== st.piece) { st.piece = id; S.lock(0.5); paint(); } }
    if (say) speak(say.dataset.say === '1');
  });

  function speak(slow) {
    const stress = L.syllables.map(x => x.stress);
    window.Voice.say(L.phones, stress, slow, i => { st.now = i; if (st.lens === 'pronounce') { $('word').innerHTML = X.pronounce(st).word; alignIpa(); } });
  }

  $('snd').addEventListener('click', e => {
    S.on = !S.on;
    e.currentTarget.textContent = S.on ? 'Mute' : 'Unmute';
    e.currentTarget.setAttribute('aria-pressed', !S.on);
  });
  window.App = { st, order, go, paint, speak };
  paint();
}
