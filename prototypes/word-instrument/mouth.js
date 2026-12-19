/* A wireframe of the lower face, seen from the front. It does not animate: for each sound the lips, jaw, teeth
   and tongue tip snap to one of a few positions, the way a chart of mouth shapes would show them. Points are in pixels,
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
  /* One position per group of sounds that look alike, after the fifteen visemes of Meta's lip sync reference.
     o: how far the lips part, w: how far they spread (+) or round (-), up: how far the top lip lifts,
     gap: how far the bottom teeth sit under the top ones (none: no bottom teeth showing), top: the top teeth show,
     tip: where the tongue tip is. Each is pushed past a natural mouth so it reads at a glance. */
  const shape = {
    rest: { o: 0, w: 0 },
    PP: { o: 0, w: -0.7 },
    FF: { o: 0.4, w: 0.3, up: 2.5, top: 1 },
    TH: { o: 0.8, w: 0.3, up: 1, top: 1, tip: 'out' },
    DD: { o: 0.75, w: 0.6, up: 1, top: 1, gap: 4, tip: 'up' },
    nn: { o: 1, w: 0.4, up: 1, top: 1, gap: 10, tip: 'up' },
    kk: { o: 1, w: 0.1, top: 1, gap: 9 },
    CH: { o: 0.75, w: -1.4, up: 2, top: 1, gap: 1.5 },
    SS: { o: 0.65, w: 0.9, up: 1.5, top: 1, gap: 0.8 },
    RR: { o: 0.5, w: -1 },
    U: { o: 0.3, w: -1.9 },
    O: { o: 1.05, w: -1.5 },
    I: { o: 0.55, w: 1.3, top: 1, gap: 3.5 },
    E: { o: 0.62, w: -0.3, top: 1, tip: 'low' },
    aa: { o: 1.4, w: 0, top: 1, gap: 22, tip: 'low' }
  };
  const group = { PP: 'pbm', FF: 'fv', TH: 'θð', DD: 'td', nn: 'nl', kk: 'kgŋh', CH: 'ʃʒ', SS: 'sz', RR: 'rɹ', U: 'wuʊ', O: 'ɔɒo', I: 'ɪij', E: 'əɜʌɛeɚɝ', aa: 'æɑa' };
  /* a sound that moves is two positions, one after the other; an affricate ends on its hiss */
  const glide = { 'eɪ': 'E I', 'aɪ': 'aa I', 'ɔɪ': 'O I', 'aʊ': 'aa U', 'əʊ': 'E U', 'oʊ': 'O U', 'ɪə': 'I E', 'eə': 'E E', 'ʊə': 'U E', 'tʃ': 'CH', 'dʒ': 'CH' };
  const one = c => Object.keys(group).find(k => group[k].includes(c)) || 'E';
  /* the positions for a sound, written in IPA; stress and length marks are ignored */
  function of(phone) {
    const p = phone.replace(/[ˈˌːˑ.]/g, '');
    if (glide[p]) return glide[p].split(' ');
    return [...p].length > 1 && !group.CH.includes(p) ? [...p].slice(0, 2).map(one) : [one([...p][0])];
  }
  const at = (id, s) => {
    const [r, f = r] = pts[id], lift = /^u/.test(id) ? s.up || 0 : 0;
    return [r[0] + (f[0] - r[0]) * s.o + (wide[id] || 0) * s.w, r[1] + (f[1] - r[1]) * s.o - lift];
  };
  const lines = (list, s) => list.split(' ').map(e => {
    const [a, b] = e.split('-').map(id => at(id, s));
    return [1, -1].map(k => `M${(a[0] * k).toFixed(1)} ${a[1].toFixed(1)}L${(b[0] * k).toFixed(1)} ${b[1].toFixed(1)}`).join('');
  }).join('');
  const poly = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
  /* teeth and tongue, drawn only inside the opening between the lips. The top teeth are fixed to the skull;
     the bottom ones and the tongue ride on the jaw. */
  const BITE = 103, cuts = [0, 8, 16, 23, 29];
  function inside(s) {
    const top = ['m', 'ui', 'ui2', 'uic'].map(id => at(id, s)), low = ['lic', 'li2', 'li', 'm'].map(id => at(id, s));
    const mirror = l => l.map(([x, y]) => [-x, y]).reverse();
    const hole = poly([...top, ...mirror(top).slice(1), ...mirror(low).slice(1), ...low.slice(1)]) + 'Z';
    const floor = at('lic', s)[1], edge = x => -x * x / 420;
    let teeth = '', tongue = '';
    if (s.top) {
      teeth += poly(cuts.slice().reverse().map(x => [-x, BITE + edge(x)]).concat(cuts.slice(1).map(x => [x, BITE + edge(x)])));
      teeth += cuts.map(x => (x ? [x, -x] : [0]).map(k => `M${k} ${(BITE + edge(x)).toFixed(1)}V80`).join('')).join('');
    }
    if (s.gap != null) {
      const y = BITE + s.gap;
      teeth += poly(cuts.slice().reverse().map(x => [-x * 0.9, y - edge(x)]).concat(cuts.slice(1).map(x => [x * 0.9, y - edge(x)])));
      teeth += cuts.map(x => (x ? [x, -x] : [0]).map(k => `M${(k * 0.9).toFixed(1)} ${(y - edge(x)).toFixed(1)}V140`).join('')).join('');
    }
    if (s.tip === 'up') tongue = poly([[-21, floor + 2], [-14, BITE + 2.5], [0, BITE + 0.5], [14, BITE + 2.5], [21, floor + 2]]) + `M0 ${BITE + 0.5}V${floor + 2}`;
    if (s.tip === 'out') tongue = poly([[-23, BITE + 0.5], [-16, BITE + 7.5], [0, BITE + 10], [16, BITE + 7.5], [23, BITE + 0.5]]) + `M0 ${BITE + 0.5}V${BITE + 10}`;
    if (s.tip === 'low') tongue = poly([[-27, floor + 1], [-16, floor - 7], [0, floor - 9.5], [16, floor - 7], [27, floor + 1]]) + `M0 ${(floor - 9.5).toFixed(1)}V${floor + 1}`;
    return `<clipPath id="mhole"><path d="${hole}"/></clipPath><g clip-path="url(#mhole)"><path class="th" d="${teeth}"/><path class="tg" d="${tongue}"/></g>`;
  }
  const draw = s => `<path class="me" d="${lines(mesh, s)}"/><path class="ed" d="${lines(edge, s)}"/>${inside(s)}<path class="lr" d="${lines(ribs, s)}"/><path class="li" d="${lines(lips, s)}"/>`;
  const svg = () => `<svg id="mouth" viewBox="-115 0 230 210" width="230" height="210" aria-hidden="true">${draw(shape.rest)}</svg>`;
  /* phone: the sound being made, or null for the mouth at rest; live marks it as the current reading.
     ms: how long the sound lasts, so that one made of two positions can change halfway. Nothing is tweened. */
  let next = 0;
  function set(phone, live, ms = 160) {
    clearTimeout(next);
    const el = document.getElementById('mouth');
    if (!el) return;
    const [a, b] = phone ? of(phone) : ['rest'];
    el.innerHTML = draw(shape[a]);
    el.classList.toggle('live', !!live);
    if (b && b !== a) next = setTimeout(() => { const m = document.getElementById('mouth'); if (m) m.innerHTML = draw(shape[b]); }, ms / 2);
  }
  return { svg, set, of, shape };
})();
