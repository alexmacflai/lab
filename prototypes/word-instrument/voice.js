/* The voice is two existing programs in a row. eSpeak NG (vendor/espeak-ng, GPL-3.0) reads the written word: it
   decides which sounds the word is made of, how long each lasts and how loud each moment is. Klatt's formant synthesiser of 1980, in
   Christian d'Heureuse's version (vendor/klatt-syn, MIT), then makes the sound from the plain instructions in
   formant.js. Knowing when each sound starts is what lets the mouth, the syllables, the pause and the scrub
   follow it. Played through the page's Web Audio graph. */
window.Voice = (() => {
  const VOICE = 'en-gb', RATE = 175, SLOW = 80, HZ = 16000;
  let klatt = null;
  let engine = null, cur = null;
  const made = {};
  Promise.all([import('./vendor/espeak-ng/espeak-ng.js'), import('./vendor/espeak-ng/espeak-ng-data.js'), import('./vendor/klatt-syn/Klatt.js')])
    .then(([m, d, k]) => { klatt = k; return m.default({ getPreloadedPackage: () => Uint8Array.from(atob(d.default), c => c.charCodeAt(0)).buffer }); })
    .then(m => { engine = new m.eSpeakNGWorker(); engine.set_voice(VOICE); })
    .catch(e => console.error('The voice did not load', e));

  /* the word as sound, with the start of each of its sounds in seconds. slow is the same reading at about half speed */
  function make(text, slow) {
    const key = text + (slow ? '|slow' : '');
    if (made[key]) return made[key];
    const g = window.Sound.graph();
    if (!engine || !g) return null;
    /* eSpeak reads the word. Its list of sounds and their times is kept, and its own audio only as a measure of how loud each moment should be */
    engine.set_rate(slow ? SLOW : RATE);
    let marks = [];
    const heard = [];
    let end = 0;
    engine.synthesize(text, (audio, events) => {
      for (const x of audio) heard.push(x / 32768);
      for (const e of events) {
        if (e.type === 'phoneme' && e.id) marks.push({ id: e.id, t: e.audio_position / 1000 });
        if (e.type === 'end') end = e.audio_position / 1000;
      }
      return false;
    });
    if (!marks.length || !end) return null;
    marks = window.Formant.apart(window.Formant.settle(window.Formant.endings(marks, text), heard, engine.get_samplerate()), end, text);
    /* Klatt's synthesiser makes the sound, with its plain pulse as the source */
    const wave = window.Formant.match(klatt.generateSound({ sampleRate: HZ, glottalSourceType: 0 }, window.Formant.frames(marks, end)), HZ, heard, engine.get_samplerate());
    /* a few sounds are taken from eSpeak's own reading, where the synthesiser's version is misheard */
    marks.forEach((m, i) => { if (window.Formant.borrowed(marks, i)) window.Formant.borrow(wave, HZ, heard, engine.get_samplerate(), m.t, marks[i + 1].t); });
    let peak = 0;
    for (const v of wave) peak = Math.max(peak, Math.abs(v));
    const buffer = g.ctx.createBuffer(1, wave.length, HZ), d = buffer.getChannelData(0);
    for (let i = 0; i < wave.length; i++) d[i] = wave[i] / (peak || 1) * 0.6;
    return (made[key] = { buffer, marks, end: Math.min(end, wave.length / HZ) });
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
  function say(text, count, from, slow, onPhone, onEnd, to = count) {
    if (cur) return false;
    const r = make(text, slow);
    if (!r) return false;
    const start = span(r, from, count)[0], timers = [];
    /* to: the sound to stop before, when only a part of the word is wanted, as one syllable is */
    const end = to < count ? span(r, to - 1, count)[1] : r.end;
    for (let n = from; n < to; n++) {
      const [a, b] = span(r, n, count);
      timers.push(setTimeout(() => onPhone?.(n, (b - a) * 1000), (a - start) * 1000 + 20));
    }
    timers.push(setTimeout(() => { cur = null; onEnd?.(); }, (end - start) * 1000 + 60));
    cur = { ...play(r, start, end, 1.5), timers };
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
