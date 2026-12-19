/* A wireframe of the lower face, seen from the front. It does not animate: for each sound the lips and jaw
   snap to one of a few positions, the way a chart of mouth shapes would show them. Points are in pixels,
   measured from the face's centre line; the left half mirrors the right. */
window.Mouth = (() => {
  const u = (x, y) => [(x - 905) / 8, y / 8];
  /* each point: where it rests, and where it sits with the mouth wide open */
  const pts = {
    n1: [u(1010, 128)], n2: [u(1090, 335)], a: [u(1010, 440)], c: [u(905, 478)], nb: [u(1045, 400)], nc: [u(985, 392)],
    k1: [u(1265, 400)], k2: [u(1152, 552)], p: [u(1445, 600)], j1: [u(1675, 263)], j2: [u(1605, 635)], q: [u(985, 595)], r: [u(905, 605)],
    j3: [u(1515, 1015), u(1515, 1085)], j4: [u(1242, 1312), u(1242, 1470)], c0: [u(905, 1385), u(905, 1545)],
    g: [u(1128, 1118), u(1128, 1278)], h: [u(905, 1175), u(905, 1335)],
    m: [u(1278, 773), u(1360, 830)],
    uo: [u(1130, 718), u(1185, 740)], up: [u(1005, 668), u(1005, 688)], uc: [u(905, 692), u(905, 712)],
    ui: [u(1130, 768), u(1185, 775)], ui2: [u(1005, 760), u(1005, 755)], uic: [u(905, 775), u(905, 775)],
    li: [u(1130, 768), u(1185, 890)], li2: [u(1005, 760), u(1005, 930)], lic: [u(905, 775), u(905, 942)],
    lo: [u(1140, 850), u(1200, 970)], lo2: [u(1025, 897), u(1025, 1042)], loc: [u(905, 905), u(905, 1050)]
  };
  /* how far the corners and the sides of the lips move when the mouth spreads (+) or rounds (-) */
  const wide = { m: 10, uo: 6, ui: 6, li: 6, lo: 6 };
  const mesh = 'n1-k1 k1-j1 k1-n2 k1-a n2-p k1-p j1-p p-j2 k1-m p-m j2-m m-j3 a-q q-r q-up r-up c-r r-uc q-m loc-h h-c0 lo2-g lo2-h lo-g m-g lo-j3 j3-g g-h g-j4 h-j4';
  const edge = 'n1-n2 n2-a a-c nb-nc nc-c j1-j2 j2-j3 j3-j4 j4-c0 k1-k2 k2-m';
  const lips = 'm-uo uo-up up-uc m-ui ui-ui2 ui2-uic m-li li-li2 li2-lic m-lo lo-lo2 lo2-loc';
  const ribs = 'uo-ui up-ui2 uc-uic li-lo li2-lo2 lic-loc';
  /* [how open, how wide] for each kind of sound, pushed past a natural mouth so each reads at a glance */
  const shape = {
    rest: [0, 0], shut: [0, -0.7], teeth: [0.22, 0.8], round: [0.45, -1.7], mid: [0.62, -0.3], near: [0.36, 1.3], open: [1.1, 0.6], wide: [1.4, 0]
  };
  const of = p => 'pbm'.includes(p) ? 'shut' : 'ʃrwuʊɔɒ'.includes(p) ? 'round' : 'ɛæ'.includes(p) ? 'open' : 'ɑʌ'.includes(p) ? 'wide' : 'ɪij'.includes(p) ? 'near' : 'əɜ'.includes(p) ? 'mid' : 'teeth';
  const at = (id, [o, w]) => {
    const [r, f = r] = pts[id];
    return [r[0] + (f[0] - r[0]) * o + (wide[id] || 0) * w, r[1] + (f[1] - r[1]) * o];
  };
  const lines = (list, s) => list.split(' ').map(e => {
    const [a, b] = e.split('-').map(id => at(id, s));
    return [1, -1].map(k => `M${(a[0] * k).toFixed(1)} ${a[1].toFixed(1)}L${(b[0] * k).toFixed(1)} ${b[1].toFixed(1)}`).join('');
  }).join('');
  const draw = s => `<path class="me" d="${lines(mesh, s)}"/><path class="ed" d="${lines(edge, s)}"/><path class="lr" d="${lines(ribs, s)}"/><path class="li" d="${lines(lips, s)}"/>`;
  const svg = () => `<svg id="mouth" viewBox="-115 0 230 210" width="230" height="210" aria-hidden="true">${draw(shape.rest)}</svg>`;
  /* phone: the sound being made, or null for the mouth at rest; live marks it as the current reading */
  function set(phone, live) {
    const el = document.getElementById('mouth');
    if (!el) return;
    el.innerHTML = draw(shape[phone ? of(phone) : 'rest']);
    el.classList.toggle('live', !!live);
  }
  return { svg, set };
})();
