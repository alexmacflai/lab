/* The voice is eSpeak NG, a formant speech synthesiser in the line of the talking machines of the 1970s and 80s
   (vendor/espeak-ng, GPL-3.0). It turns a written word into sound and reports when each sound starts, which is
   what lets the mouth, the syllables, the pause and the scrub follow it. Played through the page's Web Audio graph. */
window.Voice = (() => {
  /* Klatt's synthesiser, a low pitch and no melody: a machine reading, not a person */
  const VOICE = 'en-gb+klatt', PITCH = 38, RANGE = 0, RATE = 175, SLOW = 80;
  /* then roughened the way a speech chip would: each sample held for HOLD steps (about 5.5 kHz) and cut to BITS bits */
  const HOLD = 4, BITS = 5;
  let engine = null, cur = null;
  const made = {};
  Promise.all([import('./vendor/espeak-ng/espeak-ng.js'), import('./vendor/espeak-ng/espeak-ng-data.js')])
    .then(([m, d]) => m.default({ getPreloadedPackage: () => Uint8Array.from(atob(d.default), c => c.charCodeAt(0)).buffer })).then(m => { engine = new m.eSpeakNGWorker(); engine.set_voice(VOICE); })
    .catch(e => console.error('The voice did not load', e));

  /* the word as sound, with the start of each of its sounds in seconds. slow is the same reading at about half speed */
  function make(text, slow) {
    const key = text + (slow ? '|slow' : '');
    if (made[key]) return made[key];
    const g = window.Sound.graph();
    if (!engine || !g) return null;
    engine.set_rate(slow ? SLOW : RATE); engine.set_pitch(PITCH); engine.set_range(RANGE);
    const parts = [], marks = [];
    let end = 0;
    engine.synthesize(text, (audio, events) => {
      parts.push(audio);
      for (const e of events) {
        if (e.type === 'phoneme' && e.id) marks.push({ id: e.id, t: e.audio_position / 1000 });
        if (e.type === 'end') end = e.audio_position / 1000;
      }
      return false;
    });
    const n = parts.reduce((a, p) => a + p.length, 0);
    if (!n || !marks.length) return null;
    const rate = engine.get_samplerate(), buffer = g.ctx.createBuffer(1, n, rate), d = buffer.getChannelData(0);
    let o = 0;
    for (const p of parts) { for (let i = 0; i < p.length; i++) d[o + i] = p[i] / 32768; o += p.length; }
    const steps = 2 ** (BITS - 1);
    for (let i = 0, held = 0; i < n; i++) { if (i % HOLD === 0) held = Math.round(d[i] * steps) / steps; d[i] = held; }
    return (made[key] = { buffer, marks, end: Math.min(end || n / rate, n / rate) });
  }
  /* the stretch of the reading that belongs to sound n of count, when the lexicon and the engine split the word alike */
  const span = (r, n, count) => {
    const k = r.marks.length === count ? n : Math.round(n * (r.marks.length - 1) / Math.max(1, count - 1));
    return [r.marks[k].t, k + 1 < r.marks.length ? r.marks[k + 1].t : r.end];
  };
  function play(r, from, to, loud) {
    const { ctx, out } = window.Sound.graph(), src = ctx.createBufferSource(), gain = ctx.createGain(), t = ctx.currentTime + 0.02;
    src.buffer = r.buffer;
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(loud, t + 0.006);
    gain.gain.setValueAtTime(loud, t + Math.max(0.006, to - from - 0.008)); gain.gain.linearRampToValueAtTime(0, t + to - from);
    src.connect(gain).connect(out);
    src.start(t, from, to - from);
    return { ctx, src, gain };
  }
  /* Speak text from its sound number `from` (of `count`). onPhone(n, ms) fires as each sound starts, with its
     length; onEnd() when the word is over. Returns false when the voice is not ready or is already speaking. */
  function say(text, count, from, slow, onPhone, onEnd) {
    if (cur) return false;
    const r = make(text, slow);
    if (!r) return false;
    const start = span(r, from, count)[0], timers = [];
    for (let n = from; n < count; n++) {
      const [a, b] = span(r, n, count);
      timers.push(setTimeout(() => onPhone?.(n, (b - a) * 1000), (a - start) * 1000 + 20));
    }
    timers.push(setTimeout(() => { cur = null; onEnd?.(); }, (r.end - start) * 1000 + 60));
    cur = { ...play(r, start, r.end, 1.5), timers };
    return true;
  }
  /* cut the word off where it is, for a pause */
  function stop() {
    if (!cur) return;
    const { ctx, src, gain, timers } = cur, now = ctx.currentTime;
    timers.forEach(clearTimeout);
    gain.gain.cancelScheduledValues(now); gain.gain.setTargetAtTime(0, now, 0.008);
    try { src.stop(now + 0.06); } catch (e) { /* already stopped */ }
    cur = null;
  }
  /* one sound cut out of the slow reading, for scrubbing; it may overlap the one before. Returns its length in ms. */
  function one(text, count, n) {
    const r = make(text, true);
    if (!r) return 0;
    const [a, b] = span(r, n, count), z = Math.max(b, a + 0.09);
    play(r, a, Math.min(z, r.end), 1.5);
    return (z - a) * 1000;
  }
  return { say, one, stop, get ready() { return !!engine; } };
})();
