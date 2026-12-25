/* Very short synthesised sounds with a haptic feel. Web Audio only: no files, no licence.
   Eight sounds, one per kind of action:
   tick    the pointer crosses or reveals something, and nothing has changed yet
   detent  a control moves one step and its value changes
   lock    a choice is made: a lens opens, a piece is picked
   shift   a rate changes: three metallic steps, up for faster, down and further apart for slower
   dull    the action leads nowhere, because that is already the place
   keep    a word becomes a favourite: three bright notes climbing
   drop    a favourite is let go: two soft notes falling, the second sinking as it fades
   turn    the index and the favourites change places: two quick hollow notes, up going in, down coming back */
window.Sound = (() => {
  let ctx = null, out = null, on = true, lastHaptic = 0, recording = false;
  const sw = document.createElement('label');
  sw.setAttribute('aria-hidden', 'true');
  sw.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none';
  sw.innerHTML = '<input type="checkbox" switch tabindex="-1">';
  document.addEventListener('DOMContentLoaded', () => document.body.append(sw));

  /* A silent looping clip puts iOS in playback mode, so the ringer switch doesn't mute Web Audio. */
  let keeper = null;
  function silentClip() {
    const n = 4410, b = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true);
    b.setUint16(22, 1, true); b.setUint32(24, 44100, true); b.setUint32(28, 88200, true); b.setUint16(32, 2, true);
    b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 2, true);
    const a = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' })));
    a.loop = true; a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny');
    return a;
  }

  function wake() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      out = ctx.createGain();
      out.gain.value = 0.6;
      out.connect(ctx.destination);
    }
    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
      const s = ctx.createBufferSource();
      s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      s.connect(ctx.destination); s.start(0);
    }
    if (!keeper && /iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) {
      keeper = silentClip();
      keeper.play().catch(() => { keeper = null; });
    }
  }
  ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown'].forEach(e => addEventListener(e, wake, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ctx && on) ctx.resume().catch(() => {}); });

  function haptic(ms) {
    if (recording) return;
    const now = performance.now();
    if (now - lastHaptic < 35 || !(navigator.userActivation?.hasBeenActive ?? true)) return;
    lastHaptic = now;
    if (navigator.vibrate) navigator.vibrate(ms);
    /* The hidden switch gives a tap on iPhones, which have no vibrate. Clicking it takes the keyboard's focus,
       which would stop typing after one letter, so it is used on touch screens only and the focus is put back */
    else if (matchMedia('(pointer: coarse)').matches) {
      const was = document.activeElement;
      sw.click();
      if (was && was !== document.activeElement && was.focus) was.focus({ preventScroll: true });
    }
  }

  /* These sounds last a hundredth of a second. One timed for this very instant starts a little late, after the
     audio has moved on, and loses its loud beginning: it comes out faint or not at all. So each is timed a
     moment ahead, too short a wait to notice */
  const soon = () => ctx.currentTime + Math.min(0.03, Math.max(0.012, ctx.baseLatency || 0));

  function blip(freq, dur, gain, type = 'sine', glide = 1, wait = 0) {
    const t = soon() + wait, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * glide, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.0015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.01);
  }

  let noiseBuf = null;
  function noise(dur, gain, hz, q = 1) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = soon(), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf;
    f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(out);
    s.start(t);
    s.stop(t + dur + 0.01);
  }

  /* one note of a little tune, at a set time; bend is where its pitch has sunk to by the end */
  function note(f, t, dur, type, gain, bend) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (bend) o.frequency.exponentialRampToValueAtTime(bend, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.01);
  }

  /* a context the browser has put to sleep is woken as soon as a sound is asked for */
  const ready = () => { if (on && ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {}); return on && ctx && ctx.state !== 'closed'; };
  const api = {
    /* crossing or revealing something. p shifts the pitch, 0..1 */
    tick(p = 0.5) {
      haptic(4);
      if (!ready()) return;
      noise(0.012, 0.5, 3200 + p * 2400, 6);
      blip(1800 + p * 900, 0.008, 0.08, 'square');
    },
    /* a heavier, woodier step: a value changes */
    detent(p = 0.5) {
      haptic(5);
      if (!ready()) return;
      noise(0.018, 0.55, 900 + p * 900, 4);
      blip(420 + p * 260, 0.018, 0.14, 'triangle', 0.8);
    },
    /* a choice made */
    lock(p = 0.5) {
      haptic(12);
      if (!ready()) return;
      const f = 880 * Math.pow(2, p);
      blip(f, 0.05, 0.12);
      blip(f * 1.5, 0.06, 0.09, 'sine', 1, 0.038);
    },
    /* a rate changes: three metallic steps, climbing for faster, descending, longer and further apart for slower */
    shift(up) {
      haptic(5);
      if (!ready()) return;
      const notes = up ? [150, 200, 265] : [265, 200, 150], gap = up ? 0.034 : 0.075, len = up ? 0.028 : 0.045, t0 = soon();
      notes.forEach((f, i) => {
        const t = t0 + i * gap, g = ctx.createGain(), band = ctx.createBiquadFilter();
        band.type = 'bandpass'; band.frequency.value = f * 4.2; band.Q.value = 5;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        /* partials that are not whole multiples of each other ring like struck metal */
        [1, 2.76, 5.4].forEach(k => { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = f * k; o.connect(band); o.start(t); o.stop(t + len + 0.008); });
        band.connect(g).connect(out);
      });
    },
    /* a word is kept: a major chord, played upwards, quick and bright */
    keep() {
      haptic(10);
      if (!ready()) return;
      const t0 = soon();
      [1046.5, 1318.5, 1568, 2093].forEach((f, i) => note(f, t0 + i * 0.055, i === 3 ? 0.16 : 0.07, 'square', i === 3 ? 0.07 : 0.06));
    },
    /* the index turns over to the favourites, or back: the same two notes, a fourth apart, one way or the other */
    turn(into) {
      if (!ready()) return;
      const t0 = soon(), f = into ? [392, 523.3] : [523.3, 392];
      note(f[0], t0, 0.05, 'square', 0.04);
      note(f[1], t0 + 0.06, 0.11, 'square', 0.045);
    },
    /* a word is let go: a minor step down, slower and softer, and the last note droops */
    drop() {
      haptic(6);
      if (!ready()) return;
      const t0 = soon();
      note(622.3, t0, 0.13, 'triangle', 0.16);
      note(466.2, t0 + 0.13, 0.3, 'triangle', 0.15, 392);
    },
    /* nothing there */
    dull() {
      haptic(6);
      if (!ready()) return;
      blip(190, 0.04, 0.22, 'sine', 0.7);
      noise(0.015, 0.25, 600, 1);
    },
    get on() { return on; },
    set on(v) { on = v; if (v) wake(); }
  };
  /* One of the sounds as samples, without playing it: what sounds.js draws. It runs the same code as the
     sound that is heard, so the drawing cannot drift from it. LEAD is the short wait before a sound starts */
  api.LEAD = 0.012;
  api.record = (name, arg, seconds, rate) => {
    const live = { ctx, out, on, noiseBuf };
    ctx = new OfflineAudioContext(1, Math.ceil(seconds * rate), rate);
    out = ctx.createGain(); out.gain.value = 0.6; out.connect(ctx.destination);
    noiseBuf = null; on = recording = true;
    api[name](arg);
    const job = ctx.startRendering();
    ({ ctx, out, on, noiseBuf } = live);
    recording = false;
    return job.then(b => b.getChannelData(0));
  };
  /* the shared audio graph, for other synthesisers on the page */
  api.graph = () => (ctx && on ? { ctx, out } : null);
  return api;
})();
