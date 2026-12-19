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
    PP: { o: 0, w: -0.9 },
    FF: { o: 0.4, w: 0.6, up: 2.5, top: 1 },
    TH: { o: 0.85, w: 0.3, up: 1, top: 1, tip: 'out' },
    DD: { o: 0.7, w: 0.9, up: 1, top: 1, gap: 4, tip: 'up' },
    nn: { o: 1.1, w: 0.3, up: 1, top: 1, gap: 10, tip: 'up' },
    kk: { o: 1.05, w: -0.2, top: 1, gap: 9 },
    CH: { o: 0.85, w: -1.8, up: 2, top: 1, gap: 2 },
    SS: { o: 0.55, w: 1.5, up: 1.5, top: 1, gap: 1 },
    RR: { o: 0.6, w: -1.5 },
    U: { o: 0.4, w: -2.3 },
    O: { o: 1.35, w: -2 },
    I: { o: 0.5, w: 1.9, top: 1, gap: 4 },
    E: { o: 0.75, w: 0, top: 1, tip: 'low' },
    aa: { o: 1.75, w: 0.3, top: 1, gap: 26, tip: 'low' }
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
  const BITE = 103;
  function inside(s) {
    const top = ['m', 'ui', 'ui2', 'uic'].map(id => at(id, s)), low = ['lic', 'li2', 'li', 'm'].map(id => at(id, s));
    const mirror = l => l.map(([x, y]) => [-x, y]).reverse();
    const hole = poly([...top, ...mirror(top).slice(1), ...mirror(low).slice(1), ...low.slice(1)]) + 'Z';
    const floor = at('lic', s)[1], edge = x => -x * x / 420;
    let teeth = '', tongue = '';
    /* one line for each row of teeth, one for the tongue: marks on a small display, not a drawing */
    const row = (y, k) => poly([-29, -15, 0, 15, 29].map(x => [x * k, y + edge(x) * (k < 1 ? -1 : 1)]));
    if (s.top) teeth += row(BITE, 1);
    if (s.gap != null) teeth += row(BITE + s.gap, 0.9);
    if (s.tip === 'up') tongue = poly([[-14, floor + 2], [-14, BITE + 3], [14, BITE + 3], [14, floor + 2]]);
    if (s.tip === 'out') tongue = poly([[-16, BITE + 0.5], [-16, BITE + 8], [16, BITE + 8], [16, BITE + 0.5]]);
    if (s.tip === 'low') tongue = poly([[-18, floor - 6], [18, floor - 6]]);
    return { hole, teeth, tongue, floor };
  }
  /* The face is shown the way a small monochrome display on an instrument would show it: on a coarse grid,
     every dot fully on or off. One dot is PX screen pixels. Beside the mouth, a fixed scale measures how far
     the lips are parted, from the line where they rest; a mark on it gives the reading. */
  const PX = 2, W = 230, H = 210, REST = pts.lic[0][1], SCALE = 74;
  const ink = { me: '#464E4F', ed: '#97A4A3', th: '#C9CECD', lr: '#C9CECD', tg: '#F6F6F5', li: '#F6F6F5', sc: '#5B6466', mint: '#5DF6C1' };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const scale = [0, 6, 12, 18, 24, 30, 36].map((d, i) => `M${SCALE} ${REST + d}h${i % 3 ? 3 : 6}`).join('') + `M-${SCALE + 6} ${REST}h6`;
  function paint(cv, name, live) {
    const s = shape[name], g = cv.getContext('2d', { willReadFrequently: true }), w = cv.width, h = cv.height;
    const tmp = paint.tmp || (paint.tmp = document.createElement('canvas')), t = tmp.getContext('2d', { willReadFrequently: true });
    tmp.width = w; tmp.height = h;
    const out = g.createImageData(w, h), mouth = inside(s);
    /* each layer is stroked on its own, then every dot it covers enough is switched fully on in its colour */
    const layer = (d, colour, clip) => {
      t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, w, h); t.save();
      t.setTransform(1 / PX, 0, 0, 1 / PX, W / 2 / PX, 0);
      if (clip) t.clip(new Path2D(clip));
      t.lineWidth = PX; t.strokeStyle = '#fff'; t.lineCap = 'square'; t.stroke(new Path2D(d)); t.restore();
      const a = t.getImageData(0, 0, w, h).data, c = rgb(colour);
      for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 105) { out.data[i] = c[0]; out.data[i + 1] = c[1]; out.data[i + 2] = c[2]; out.data[i + 3] = 255; }
    };
    layer(lines(mesh, s), ink.me); layer(lines(edge, s), ink.ed); layer(scale, ink.sc);
    if (mouth.teeth) layer(mouth.teeth, ink.th, mouth.hole);
    if (mouth.tongue) layer(mouth.tongue, ink.tg, mouth.hole);
    layer(lines(ribs, s), live ? ink.mint : ink.lr); layer(lines(lips, s), live ? ink.mint : ink.li);
    if (live) layer(`M${SCALE - 4} ${mouth.floor.toFixed(1)}h14`, ink.mint);
    g.putImageData(out, 0, 0);
  }
  const svg = () => `<div id="mouth" aria-hidden="true"><canvas width="${W / PX}" height="${H / PX}"></canvas><span></span></div>`;
  /* phone: the sound being made, or null for the mouth at rest; live marks it as the current reading.
     ms: how long the sound lasts, so that one made of two positions can change halfway. Nothing is tweened. */
  let next = 0;
  function show(name, live) {
    const el = document.getElementById('mouth');
    if (!el) return;
    paint(el.firstChild, name, live);
    el.lastChild.textContent = name === 'rest' ? '' : name;
    el.classList.toggle('live', !!live);
  }
  function set(phone, live, ms = 160) {
    clearTimeout(next);
    const [a, b] = phone ? of(phone) : ['rest'];
    show(a, live);
    if (b && b !== a) next = setTimeout(() => show(b, live), ms / 2);
  }
  /* the canvas is empty until it is painted, so the lens calls this once it has put the face on the page */
  const rest = () => show('rest', false);
  return { svg, set, rest, paint, of, shape };
})();
