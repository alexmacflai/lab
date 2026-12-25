/* Fifteen mouths on one canvas. The pointer on a mouth makes it sing its own sound (solos.wav);
   the pointer on the middle one makes the whole choir sing Daisy Bell (choir.wav), which pauses when the pointer
   leaves and goes on from the same place when it comes back. song.js says when each mouth sings. */
{
  const { words, lead, back, solo, slot } = window.SONG, M = window.Mouth;
  const INK = { bg: '#112135', ink: '#F5F5F4', dim: '#7E8CA1', live: '#B8FF28' }, FONT = "'IBM Plex Mono',ui-monospace,monospace";
  /* five across; three across on an upright screen. Either way TH is above the middle mouth, I below, CH and SS beside it */
  const WIDE = ['PP', 'FF', 'TH', 'DD', 'nn', 'kk', 'CH', 'rest', 'SS', 'RR', 'U', 'O', 'I', 'E', 'aa'];
  const TALL = ['PP', 'FF', 'nn', 'DD', 'TH', 'kk', 'CH', 'rest', 'SS', 'RR', 'I', 'O', 'U', 'E', 'aa'];
  const LABEL = { U: 'UU' };
  const cv = document.getElementById('screen'), g = cv.getContext('2d');
  const st = { playing: false, at: 0, from: 0, over: null, solo: null, locked: false };
  const mouths = WIDE.map(name => ({ name, cv: document.createElement('canvas'), shown: '' }));
  const lay = {};
  let ctx = null, song = null, alone = null, src = null, began = 0, one = null, keeper = null, loop = 0;

  const get = file => fetch(file).then(r => { if (!r.ok) throw new Error(file + ' ' + r.status); return r.arrayBuffer(); });
  const files = { song: get('choir.wav'), alone: get('solos.wav') };
  Object.values(files).forEach(f => f.catch(e => console.error('A sound did not load', e)));

  /* ---- the screen ---- */
  function layout() {
    const dpr = window.devicePixelRatio || 1, dot = 1, f = 1.5 * dpr, n = v => Math.max(1, Math.round(v * f));
    const w = Math.floor(innerWidth * dpr / dot), h = Math.floor(innerHeight * dpr / dot), tall = h > w;
    cv.width = w; cv.height = h; cv.style.width = w * dot / dpr + 'px'; cv.style.height = h * dot / dpr + 'px';
    const cols = tall ? 3 : 5, rows = 15 / cols, side = n(tall ? 10 : 16), gx = n(tall ? 8 : 20), gy = n(tall ? 4 : 8);
    let fw = 0, lab = 0;
    /* the label's room depends on the mouth's size, so settle the two together */
    for (let i = 0; i < 4; i++) {
      lab = Math.max(n(18), Math.round(fw * 0.26));
      fw = Math.floor(Math.max(24, Math.min((w - 2 * side - (cols - 1) * gx) / cols, ((h - 2 * side - (rows - 1) * gy) / rows - lab) * M.W / M.H, 220 * f)));
    }
    const fh = Math.round(fw * M.H / M.W), x0 = Math.round((w - cols * fw - (cols - 1) * gx) / 2), y0 = Math.round((h - rows * (fh + lab) - (rows - 1) * gy) / 2);
    Object.assign(lay, { dot: dot / dpr, unit: dpr, fw, fh, lab, name: Math.max(6, Math.round(fw * 0.1)), small: Math.max(6, Math.round(fw * 0.08)), word: Math.max(8, Math.round(fw * 0.15)) });
    (tall ? TALL : WIDE).forEach((name, i) => {
      const m = mouths.find(m => m.name === name);
      m.x = x0 + (i % cols) * (fw + gx); m.y = y0 + Math.floor(i / cols) * (fh + lab + gy);
      m.cv.width = fw; m.cv.height = fh; m.shown = '';
    });
  }
  /* each piece of text is set once and kept */
  const set = new Map();
  function text(str, size, bold, colour) {
    const key = [str, size, bold, colour].join('|');
    if (set.has(key)) return set.get(key);
    const c = document.createElement('canvas'), t = c.getContext('2d'), font = `${bold ? 700 : 400} ${size}px ${FONT}`;
    t.font = font; c.width = Math.ceil(t.measureText(str).width) + 2; c.height = Math.ceil(size * 1.4);
    t.font = font; t.fillStyle = colour; t.textBaseline = 'middle'; t.fillText(str, 1, c.height / 2);
    set.set(key, c);
    return c;
  }
  const put = (c, m) => g.drawImage(c, m.x + Math.round((lay.fw - c.width) / 2), m.y + lay.fh + Math.round((lay.lab - c.height) / 2));

  /* ---- who shows what ---- */
  const within = (list, t) => list.some(([a, b]) => t >= a && t < b);
  const taken = (list, t) => list.findLast(p => p[0] <= t)?.[1] || 'rest';
  /* A mouth does not jump between rest and a position far from it when the choir starts or stops: it steps through
     one or two of the other positions on the way, each held for a moment.
     Every change of position, in the song too, also passes through one position halfway between the two (Mouth.mid),
     held for MID. That one halfway position is all there is: the mouth never glides.
     In the song a mouth only takes these extra positions when it has the time: if its next position comes soon,
     it goes straight there, so fast passages are not held up. */
  const PATH = { aa: ['RR', 'E'], O: ['RR'], U: ['RR'], E: ['I'], kk: ['E'], nn: ['DD'], TH: ['FF'], DD: ['FF'], SS: ['FF'], CH: ['RR'], RR: ['PP'], I: ['FF'], FF: ['PP'] };
  const QUICK = 70, SLOW = 130, MID = 45, STEP_ROOM = 320, MID_ROOM = 150, out = name => PATH[name] || [], home = name => [...out(name)].reverse();
  /* how long, in ms, a mouth will keep the position it takes at t in the song */
  function room(name, t) {
    const mine = back[name], times = (mine?.says || lead).map(p => p[0]).concat(mine ? mine.sing.flat() : []);
    let next = Infinity;
    for (const x of times) if (x > t + 0.001 && x < next) next = x;
    return (next - t) * 1000;
  }
  /* the position a mouth is asked for right now, and whether it is singing */
  function singing(m, t, lone) {
    let name = m.name, live = false;
    if (st.playing) {
      const mine = back[name];
      live = !mine || within(mine.sing, t);
      name = live ? taken(mine?.says || lead, t) : 'rest';
      live &&= name !== 'rest';
    } else if (one && one.name === name && lone >= 0) {
      const pos = taken(one.says, lone);
      live = true; if (pos !== 'rest') name = pos;
    }
    return [name, live];
  }
  /* the positions a mouth passes through on its way to a new one */
  function route(m, name, live, now, t, turned) {
    const from = m.want, free = st.playing && !turned ? room(m.name, t) : Infinity;
    let steps = [];
    if (from != null && turned) steps = from === 'rest' ? out(name) : name === 'rest' ? home(from) : [...home(from), 'rest', ...out(name)];
    else if (free < STEP_ROOM) steps = [];
    else if (st.playing && from === 'rest') steps = out(name).slice(-1);
    else if (st.playing && name === 'rest') steps = home(from).slice(0, 1);
    m.pass = steps.length ? { steps, live: live || m.live, t0: now, ms: turned ? SLOW : QUICK } : null;
    m.want = name; m.mid = free >= MID_ROOM ? Math.min(MID, free * 0.2) : 0;
  }
  let was = false, debug = false;
  const songTime = () => src ? Math.max(st.from, st.from + ctx.currentTime - began - (ctx.outputLatency || 0)) : st.at;
  function draw() {
    const now = performance.now(), t = songTime(), turned = was !== st.playing;
    was = st.playing;
    let moving = false, word = null;
    g.fillStyle = INK.bg; g.fillRect(0, 0, cv.width, cv.height);
    /* the one mouth singing alone, and how far into its sound it is */
    const lone = !st.playing && one ? ctx.currentTime - one.began : -1;
    if (one && lone > one.says.at(-1)[0]) { one = null; }
    for (const m of mouths) {
      let [name, live] = singing(m, t, lone);
      if (name !== m.want) route(m, name, live, now, t, turned);
      m.live = live;
      if (m.pass) {
        const k = Math.floor((now - m.pass.t0) / m.pass.ms);
        if (k >= m.pass.steps.length) m.pass = null;
        else { name = m.pass.steps[k]; live = st.playing && m.pass.live && name !== 'rest'; moving = true; }
      }
      if (name !== m.at) { m.prev = m.at; m.at = name; m.since = now; }
      const half = m.prev != null && now - m.since < (m.mid ?? MID);
      if (half) moving = true;
      const key = (half ? m.prev + '~' : '') + name + live;
      if (key !== m.shown) { M.paint(m.cv, half ? M.mid(m.prev, name) : name, live, lay.unit); m.shown = key; }
      g.drawImage(m.cv, m.x, m.y);
      if (m.name !== 'rest') put(text(LABEL[m.name] || m.name, lay.small, false, INK.dim), m);
      else word = m;
    }
    /* under the middle mouth: the word being sung, lit until just before the next so a word sung twice is seen twice */
    const w = st.playing ? words.findLast(w => w[1] <= t) : null;
    if (w) put(text(w[0], lay.word, true, t < w[2] - 0.06 ? INK.live : INK.ink), word);
    else put(text(st.locked ? 'click' : 'sing', lay.name, false, INK.ink), word);
    if (debug) g.drawImage(text(`song ${t.toFixed(2)} s  ${st.playing ? 'singing' : 'paused'}  over ${st.over || 'nothing'}  ${mouths.map(m => m.shown.replace(/true|false/, '')).join(' ')}`, lay.small, false, INK.ink), 8, 8);
    cancelAnimationFrame(loop);
    if (st.playing && song && t >= song.duration) { halt(); st.at = 0; }
    if (st.playing || one || moving || was !== st.playing) loop = requestAnimationFrame(draw);
  }

  /* ---- the sound ---- */
  /* a silent loop, so that an iPhone with its ringer off still plays */
  function unmute() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not offered here */ }
    if (keeper || !('ontouchend' in document)) return;
    const n = 4410, b = new DataView(new ArrayBuffer(44 + n)), w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); b.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
    b.setUint32(24, 44100, true); b.setUint32(28, 44100, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); w(36, 'data'); b.setUint32(40, n, true);
    for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
    keeper = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' })));
    keeper.loop = true; keeper.setAttribute('playsinline', '');
  }
  /* A browser lets a page make sound only after a click, a tap or a key. Until then the middle label says so. */
  function awake() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      ctx.onstatechange = () => { if (ctx.state === 'running' && st.locked) { st.locked = false; const o = st.over; st.over = null; point(o); } };
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    st.locked = ctx.state !== 'running';
    return !st.locked;
  }
  const decode = async which => ctx.decodeAudioData((await files[which]).slice(0));
  function halt() {
    if (st.playing && src) st.at = songTime();
    st.playing = false;
    if (src) { try { src.stop(); } catch (e) { /* already over */ } src = null; }
    if (keeper) keeper.pause();
  }
  async function sing() {
    st.playing = true; st.from = st.at; hush(); draw();
    unmute(); keeper?.play().catch(() => {});
    const turn = st.turn = {};
    try { song ||= await decode('song'); } catch (e) { console.error(e); if (st.turn === turn) { halt(); draw(); } return; }
    /* the pointer left, or came back, while the song was loading */
    if (!st.playing || st.turn !== turn) return;
    src = ctx.createBufferSource(); src.buffer = song; src.connect(ctx.destination);
    began = ctx.currentTime + 0.03; src.start(began, st.from);
    draw();
  }
  /* one mouth alone; it fades fast if the pointer leaves before it has finished */
  function hush() {
    if (!one) return;
    const { gain, node } = one;
    if (gain) { gain.gain.setTargetAtTime(0, ctx.currentTime, 0.02); setTimeout(() => { try { node.stop(); } catch (e) { /* already over */ } }, 150); }
    one = null;
  }
  async function solo1(name) {
    hush();
    const mine = one = { name, says: solo[name].says, began: Infinity };
    try { alone ||= await decode('alone'); } catch (e) { console.error(e); if (one === mine) one = null; return; }
    if (one !== mine) return;
    unmute(); keeper?.play().catch(() => {});
    mine.node = ctx.createBufferSource(); mine.node.buffer = alone; mine.gain = ctx.createGain();
    mine.node.connect(mine.gain).connect(ctx.destination);
    mine.began = ctx.currentTime + 0.02; mine.node.start(mine.began, solo[name].at, slot);
    draw();
  }

  /* ---- the pointer ---- */
  function hit(e) {
    if (intro.isConnected) return null;
    const x = e.clientX / lay.dot, y = e.clientY / lay.dot;
    return mouths.find(m => x >= m.x && x < m.x + lay.fw && y >= m.y && y < m.y + lay.fh + lay.lab)?.name || null;
  }
  function point(name) {
    if (name === st.over) return;
    if (st.over === 'rest') halt(); else hush();
    st.over = name;
    if (name && awake()) { if (name === 'rest') sing(); else solo1(name); }
    draw();
  }
  /* the veil goes at the first click, tap or key on it, and that same gesture is what lets the browser play sound */
  const intro = document.getElementById('intro');
  intro.addEventListener('pointerdown', e => e.stopPropagation());
  intro.addEventListener('click', () => { intro.remove(); awake(); draw(); });
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') point(hit(e)); });
  /* a finger has no hover: a tap on a mouth is the pointer arriving, a tap on it again or elsewhere is it leaving */
  addEventListener('pointerdown', e => {
    const name = hit(e), touch = e.pointerType === 'touch';
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    if (touch) point(name === st.over ? null : name);
    else if (st.locked || !ctx) { st.over = null; point(name); }
  });
  addEventListener('keydown', e => {
    if (e.key === 'd' || e.key === 'D') { debug = !debug; draw(); }
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
  });
  document.documentElement.addEventListener('pointerleave', () => point(null));
  addEventListener('blur', () => point(null));
  document.addEventListener('visibilitychange', () => { if (document.hidden) point(null); });

  const fresh = () => { layout(); set.clear(); draw(); };
  addEventListener('resize', fresh);
  document.fonts?.ready.then(fresh);
  document.fonts?.load(`700 20px ${FONT}`).then(fresh, () => {});
  fresh();
  window.App = { st, lay, mouths };
}
