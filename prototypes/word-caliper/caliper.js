{
  const L = window.LEX, W = L.word, N = W.length, R = window.Readings, S = window.Sound;
  const $ = id => document.getElementById(id);
  const stage = $('stage'), band = $('band');
  let a = 5, b = 9, drag = null, lastUnit = '';

  $('word').innerHTML = [...W].map(c => `<span>${c}</span>`).join('');
  $('nums').innerHTML = [...W].map((_, i) => `<span>${i + 1}</span>`).join('');
  const seg = (x, label) => `<span data-a="${x.a}" data-b="${x.b}" style="grid-column:${x.a + 1}/${x.b + 2}"><i>${label}</i></span>`;
  $('morph').innerHTML = L.morphemes.map(x => seg(x, x.label)).join('');
  $('syl').innerHTML = L.syllables.map(x => seg(x, W.slice(x.a, x.b + 1))).join('');
  $('def').innerHTML = L.senses.map((s, i) => `<b>${i + 1}</b><p>${s}</p>`).join('');

  function paint(live) {
    band.classList.toggle('live', !!live);
    band.style.left = (a / N * 100) + '%';
    band.style.width = ((b - a + 1) / N * 100) + '%';
    document.querySelectorAll('#word span, #nums span').forEach((el, i) => el.classList.toggle('in', (i % N) >= a && (i % N) <= b));
    document.querySelectorAll('.ruler span').forEach(el => el.classList.toggle('on', +el.dataset.a === a && +el.dataset.b === b));
    const r = R.read(a, b);
    $('span').textContent = a === b ? `Letter ${a + 1}` : `Letters ${a + 1}–${b + 1}`;
    $('len').textContent = `${b - a + 1} of ${N}`;
    $('title').textContent = r.title;
    $('kind').textContent = r.kind;
    $('list').innerHTML = r.body;
    stage.setAttribute('aria-valuetext', `${r.title}, ${r.kind}`);
    const key = a + '-' + b;
    if (r.unit && key !== lastUnit) S.lock(1 - (b - a) / N);
    lastUnit = r.unit ? key : '';
  }

  function set(na, nb, live) {
    na = Math.max(0, Math.min(N - 1, na)); nb = Math.max(0, Math.min(N - 1, nb));
    if (na > nb) [na, nb] = [nb, na];
    if (na === a && nb === b) return;
    const steps = Math.abs(na - a) + Math.abs(nb - b);
    a = na; b = nb;
    for (let i = 0; i < Math.min(steps, 3); i++) setTimeout(() => S.tick(1 - (a + b) / (2 * N)), i * 22);
    paint(live);
  }

  function settle() {
    if (R.exact(a, b)) return;
    const u = R.nearest(a, b);
    setTimeout(() => { S.click(); a = u.a; b = u.b; paint(false); }, 90);
  }

  const index = x => {
    const r = stage.getBoundingClientRect();
    return Math.floor((x - r.left) / r.width * N);
  };

  stage.addEventListener('pointerdown', e => {
    const seg = e.target.closest('.ruler span');
    if (seg) { set(+seg.dataset.a, +seg.dataset.b); return; }
    stage.setPointerCapture(e.pointerId);
    const i = index(e.clientX);
    if (e.target.id === 'jl') drag = { fixed: b };
    else if (e.target.id === 'jr') drag = { fixed: a };
    else { drag = { fixed: i }; set(i, i, true); }
  });
  stage.addEventListener('pointermove', e => {
    if (!drag) return;
    const i = index(e.clientX);
    set(Math.min(drag.fixed, i), Math.max(drag.fixed, i), true);
  });
  const end = () => { if (!drag) return; drag = null; paint(false); settle(); };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);

  stage.addEventListener('keydown', e => {
    const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (d) { e.preventDefault(); e.shiftKey ? set(a + d, b) : set(a, b + d); }
    if (e.key === 'Enter') settle();
  });

  $('snd').addEventListener('click', e => {
    S.on = !S.on;
    e.currentTarget.textContent = S.on ? 'Sound on' : 'Sound off';
    e.currentTarget.setAttribute('aria-pressed', S.on);
  });

  lastUnit = a + '-' + b;
  paint(false);
}
