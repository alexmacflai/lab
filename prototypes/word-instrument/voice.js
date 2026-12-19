/* A tiny formant speech synthesiser, in the manner of 1970s machines: a monotone buzz shaped by three
   resonances for vowels and voiced sounds, filtered noise for hisses, silence and a click for stops.
   It reads phonemes, so any word with a pronunciation can be spoken. Web Audio only, no licence. */
window.Voice = (() => {
  /* type, duration (ms), formants F1 F2 F3, noise centre (Hz) */
  const P = {
    'ɪ': ['v', 85, 400, 1900, 2550], 'ə': ['v', 75, 520, 1450, 2450], 'ɛ': ['v', 120, 600, 1800, 2550],
    'æ': ['v', 120, 700, 1700, 2500], 'ɑ': ['v', 130, 720, 1100, 2450], 'ɒ': ['v', 110, 600, 950, 2450],
    'ʊ': ['v', 90, 450, 1050, 2250], 'u': ['v', 130, 320, 900, 2250], 'i': ['v', 130, 290, 2250, 2900],
    'ʌ': ['v', 100, 640, 1200, 2400], 'ɔ': ['v', 130, 560, 850, 2450], 'ɜ': ['v', 130, 480, 1350, 1650],
    'n': ['n', 75, 260, 1750, 2600], 'm': ['n', 75, 260, 1100, 2300], 'ŋ': ['n', 80, 260, 2300, 2750],
    'r': ['n', 65, 320, 1050, 1400], 'l': ['n', 65, 360, 1050, 2700], 'w': ['n', 60, 300, 700, 2200], 'j': ['n', 60, 280, 2200, 3000],
    's': ['f', 115, 0, 0, 0, 6200], 'ʃ': ['f', 125, 0, 0, 0, 2900], 'f': ['f', 100, 0, 0, 0, 4500], 'θ': ['f', 100, 0, 0, 0, 5000],
    'h': ['f', 60, 0, 0, 0, 1800], 'z': ['fv', 110, 300, 1500, 2500, 6000], 'v': ['fv', 90, 300, 1200, 2400, 4000],
    'p': ['s', 70, 0, 0, 0, 900], 't': ['s', 60, 0, 0, 0, 4200], 'k': ['s', 70, 0, 0, 0, 2200],
    'b': ['s', 55, 0, 0, 0, 700], 'd': ['s', 50, 0, 0, 0, 3500], 'g': ['s', 60, 0, 0, 0, 1800]
  };
  let busy = false, cur = null;

  function noiseNode(ctx, secs) {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * secs), ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = b; return s;
  }

  /* phones: [[phoneme, syllable]], stress: stress per syllable (1 main, 2 secondary, 0 none). onSyl(i) fires as each syllable starts. */
  function say(phones, stress, slow, onSyl, free, onPhone) {
    const g = window.Sound.graph();
    if (!g || (busy && !free)) return false;
    const { ctx, out } = g, k = free ? 1.5 : slow ? 2 : 1, t0 = ctx.currentTime + 0.05;
    const total = phones.reduce((a, [p]) => a + (P[p]?.[1] || 80) * k, 0) / 1000 + 0.3;
    const buzz = ctx.createOscillator(), hiss = noiseNode(ctx, total), vg = ctx.createGain(), ng = ctx.createGain(), nf = ctx.createBiquadFilter();
    buzz.type = 'sawtooth'; nf.type = 'bandpass'; nf.Q.value = 2.2;
    const forms = [0, 1, 2].map(i => { const f = ctx.createBiquadFilter(), a = ctx.createGain(); f.type = 'bandpass'; f.Q.value = [6, 9, 11][i]; a.gain.value = [1, 0.55, 0.3][i]; buzz.connect(f).connect(a).connect(vg); return f; });
    const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 3800;
    vg.connect(tone).connect(out); hiss.connect(nf).connect(ng).connect(out);
    vg.gain.value = 0; ng.gain.value = 0;
    let t = t0, last = -1;
    const timers = [];
    phones.forEach(([p, syl], n) => {
      const [type, ms, f1, f2, f3, nz] = P[p] || P['ə'], d = ms * k / 1000, s = stress[syl] || 0;
      const at = (t - ctx.currentTime) * 1000;
      if (syl !== last) { last = syl; timers.push(setTimeout(() => onSyl?.(syl), at)); }
      if (onPhone) timers.push(setTimeout(() => onPhone(n), at));
      const pitch = s === 1 ? 128 : s === 2 ? 116 : 104;
      buzz.frequency.setTargetAtTime(pitch, t, 0.02);
      if (f1) forms.forEach((f, i) => f.frequency.setTargetAtTime([f1, f2, f3][i], t, 0.012));
      const loud = type === 'v' ? (s === 1 ? 0.5 : 0.36) : type === 'n' || type === 'fv' ? 0.2 : 0;
      vg.gain.setTargetAtTime(loud, t, 0.008);
      if (type === 'f' || type === 'fv') { nf.frequency.setValueAtTime(nz, t); ng.gain.setTargetAtTime(type === 'f' ? 0.55 : 0.25, t, 0.01); }
      else if (type === 's') { ng.gain.setTargetAtTime(0, t, 0.004); nf.frequency.setValueAtTime(nz, t + d * 0.72); ng.gain.setValueAtTime(0.8, t + d * 0.72); ng.gain.setTargetAtTime(0, t + d * 0.72 + 0.006, 0.01); }
      else ng.gain.setTargetAtTime(0, t, 0.006);
      t += d;
    });
    vg.gain.setTargetAtTime(0, t, 0.02); ng.gain.setTargetAtTime(0, t, 0.01);
    buzz.frequency.setTargetAtTime(88, t - 0.08, 0.05);
    buzz.start(t0); hiss.start(t0); buzz.stop(t + 0.2); hiss.stop(t + 0.2);
    if (free) return true;
    busy = true;
    timers.push(setTimeout(() => { busy = false; cur = null; onSyl?.(-1); }, (t - ctx.currentTime + 0.1) * 1000));
    cur = { ctx, buzz, hiss, vg, ng, timers };
    return true;
  }
  /* cut the word off where it is, for a pause */
  function stop() {
    if (!cur) return;
    const { ctx, buzz, hiss, vg, ng, timers } = cur, now = ctx.currentTime;
    timers.forEach(clearTimeout);
    [vg, ng].forEach(g => { g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(0, now, 0.01); });
    try { buzz.stop(now + 0.08); hiss.stop(now + 0.08); } catch (e) { /* already stopped */ }
    cur = null; busy = false;
  }
  /* one sound on its own, for scrubbing; it may overlap the one before */
  const one = (p, stress) => say([[p, 0]], [stress], false, null, true);
  return { say, one, stop };
})();
