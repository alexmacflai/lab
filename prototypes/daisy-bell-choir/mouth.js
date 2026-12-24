/* A wireframe of the lower face, seen from the front. It does not animate: for each sound the lips, jaw, teeth
   and tongue tip snap to one of a few positions, the way a chart of mouth shapes would show them. Points are in pixels,
   measured from the face's centre line; the left half mirrors the right. */
window.Mouth = (() => {
  const u = (x, y) => [(x - 905) / 8, y / 8];
  /* each point: where it rests, and where it sits with the mouth wide open */
  const pts = {
    n1: [u(1068, 280)], n2: [u(1090, 335)], a: [u(1010, 440)], c: [u(905, 478)], nb: [u(1045, 400)], nc: [u(985, 392)],
    k1: [u(1265, 400)], k2: [u(1152, 552)], p: [u(1445, 600)], j1: [u(1615, 263)], j2: [u(1555, 635)], q: [u(985, 595)], r: [u(905, 605)],
    j3: [u(1470, 985), u(1470, 1055)], j4: [u(1215, 1240), u(1215, 1398)], c0: [u(905, 1305), u(905, 1465)],
    g: [u(1110, 1085), u(1110, 1245)], h: [u(905, 1130), u(905, 1290)],
    m: [u(1278, 773), u(1360, 830)],
    uo: [u(1130, 718), u(1185, 740)], up: [u(1005, 668), u(1005, 688)], uc: [u(905, 692), u(905, 712)],
    ui: [u(1130, 768), u(1185, 775)], ui2: [u(1005, 760), u(1005, 755)], uic: [u(905, 775), u(905, 775)],
    li: [u(1130, 768), u(1185, 890)], li2: [u(1005, 760), u(1005, 930)], lic: [u(905, 775), u(905, 942)],
    lo: [u(1140, 850), u(1200, 970)], lo2: [u(1025, 897), u(1025, 1042)], loc: [u(905, 905), u(905, 1050)]
  };
  /* how far the corners and the sides of the lips move when the mouth spreads (+) or rounds (-) */
  const wide = { m: 10, uo: 6, ui: 6, li: 6, lo: 6, up: 2, ui2: 2, li2: 2, lo2: 2 };
  const mesh = 'n1-k1 k1-j1 k1-n2 k1-a n2-p k1-p j1-p p-j2 k1-m p-m j2-m m-j3 a-q q-r q-up r-up c-r r-uc q-m loc-h h-c0 lo2-g lo2-h lo-g m-g lo-j3 j3-g g-h g-j4 h-j4';
  const edge = 'n1-n2 n2-a a-c nb-nc nc-c j1-j2 j2-j3 j3-j4 j4-c0 k1-k2 k2-m';
  const lips = 'm-uo uo-up up-uc m-ui ui-ui2 ui2-uic m-li li-li2 li2-lic m-lo lo-lo2 lo2-loc';
  const ribs = 'uo-ui up-ui2 uc-uic li-lo li2-lo2 lic-loc';
  /* One position per group of sounds that look alike, after the fifteen visemes of Meta's lip sync reference.
     o: how far the lips part, w: how far they spread (+) or round (-), up: how far the top lip lifts,
     gap: how far the bottom teeth sit under the top ones (none: no bottom teeth showing), top: the top teeth show,
     tip: where the tongue tip is. Each is pushed past a natural mouth, more in height than in width, so it reads at a glance. */
  const shape = {
    rest: { o: 0, w: 0 },
    PP: { o: 0, w: -0.5 },
    FF: { o: 0.45, w: 0.2, up: 2.5, top: 1 },
    TH: { o: 0.9, w: 0.1, up: 1, top: 1, tip: 'out' },
    DD: { o: 0.8, w: 0.3, up: 1, top: 1, tip: 'up' },
    nn: { o: 1.2, w: 0.1, up: 1, top: 1, tip: 'up' },
    kk: { o: 1.2, w: -0.2 },
    CH: { o: 1, w: -1.4, up: 2 },
    SS: { o: 0.6, w: 0.6, up: 1.5, top: 1, gap: 1.5 },
    RR: { o: 0.75, w: -1.5, up: 1 },
    U: { o: 0.5, w: -3, up: 1.5 },
    O: { o: 1.35, w: -2.6, up: 2.5 },
    I: { o: 0.6, w: 0.8 },
    E: { o: 0.95, w: 0 },
    aa: { o: 1.7, w: 0, up: 2.5 }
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
  /* teeth and tongue, drawn only inside the opening between the lips. The top teeth are fixed to the skull. */
  const BITE = 103;
  function inside(s) {
    const top = ['m', 'ui', 'ui2', 'uic'].map(id => at(id, s)), low = ['lic', 'li2', 'li', 'm'].map(id => at(id, s));
    const mirror = l => l.map(([x, y]) => [-x, y]).reverse();
    const hole = poly([...top, ...mirror(top).slice(1), ...mirror(low).slice(1), ...low.slice(1)]) + 'Z';
    const floor = at('lic', s)[1], edge = x => -x * x / 420;
    /* what is inside is filled, not outlined, so it cannot be taken for a lip: teeth are a solid bar,
       the tongue a patch of dots. They show only for the sounds that are made with them. */
    let teeth = '', tongue = '';
    const bar = (y, k, d) => poly([-29, -15, 0, 15, 29].map(x => [x * k, y + edge(x) * d]).concat([[29 * k, y - 12 * d], [-29 * k, y - 12 * d]])) + 'Z';
    if (s.top) teeth += bar(BITE, 1, 1);
    if (s.gap != null) teeth += bar(BITE + s.gap, 0.9, -1);
    if (s.tip === 'up') tongue = poly([[-14, floor + 2], [-14, BITE + 5], [-9, BITE + 1.5], [9, BITE + 1.5], [14, BITE + 5], [14, floor + 2]]) + 'Z';
    if (s.tip === 'out') tongue = poly([[-17, BITE + 1], [-17, BITE + 6], [-11, BITE + 10], [11, BITE + 10], [17, BITE + 6], [17, BITE + 1]]) + 'Z';
    return { hole, teeth, tongue, floor };
  }
  const W = 230, H = 210;
  /* The colours of the drawing. */
  const ink = { me: '#064E77', ed: '#D16C50', th: '#F5F5F4', tg: '#F5F5F4', li: '#F5F5F4', live: '#B8FF28', tongue: '#CF47CA' };
  /* A position halfway between two others. It is used only in passing, for one moment, when a mouth changes position:
     it is never on the chart. Teeth and tongue show in it only when both positions have them. */
  function mid(a, b) {
    const p = shape[a], q = shape[b], h = k => ((p[k] || 0) + (q[k] || 0)) / 2;
    const s = { o: h('o'), w: h('w'), up: h('up') };
    if (p.top && q.top) s.top = 1;
    if (p.gap != null && q.gap != null) s.gap = h('gap');
    if (p.tip && p.tip === q.tip) s.tip = p.tip;
    return s;
  }
  /* unit: how many of the canvas's pixels make one point of line weight. The mesh is 1, the outline and the mouth 2. */
  function paint(cv, pos, live, unit = 1) {
    const s = typeof pos === 'string' ? shape[pos] : pos, g = cv.getContext('2d'), w = cv.width, h = cv.height, k = w / W, mouth = inside(s);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(k, 0, 0, k, w / 2, 0);
    g.lineCap = g.lineJoin = 'round';
    const layer = (d, colour, weight, clip, fill) => {
      g.save(); g.strokeStyle = g.fillStyle = colour; g.lineWidth = weight * unit / k;
      if (clip) g.clip(new Path2D(clip));
      if (fill === 'dots') {
        g.clip(new Path2D(d));
        const step = 3 * unit / k, dot = 1.5 * unit / k;
        for (let y = 0; y < H; y += step) for (let x = -Math.ceil(W / 2 / step) * step; x < W / 2; x += step) g.fillRect(x, y, dot, dot);
      } else if (fill) g.fill(new Path2D(d)); else g.stroke(new Path2D(d));
      g.restore();
    };
    layer(lines(mesh, s), ink.me, 1); layer(lines(edge, s), ink.ed, 2);
    if (mouth.teeth) layer(mouth.teeth, ink.th, 0, mouth.hole, 'solid');
    if (mouth.tongue) layer(mouth.tongue, live ? ink.tongue : ink.tg, 0, mouth.hole, 'dots');
    layer(lines(ribs, s), live ? ink.live : ink.li, 2); layer(lines(lips, s), live ? ink.live : ink.li, 2);
  }
  return { paint, mid, of, shape, W, H };
})();
