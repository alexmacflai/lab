/* Very short synthesised sounds with a haptic feel. Web Audio only: no files, no licence.
   They should sound mechanical, calm and few: things touched, not notes played, and clean, with very little
   grain. The tuned ones are struck objects, which ring for an instant and die away.
   type        a letter is typed, or taken away, which sounds lower: mid, light, instant, dry
   tick        something is crossed or shown, or a small control moves: high, light, instant, clicky
   step        a control moves one step and its value changes: lower and heavier than a tick
   riffle      a list of words moves one place: a light tick, then two fainter ones lower down
   dull        the action leads nowhere: low, heavy, soft
   select      something opens, or a choice is made: two dots, rising
   deselect    it closes, or the word goes back to the index: two dots, falling, duller
   favourite   a word is kept: four quick steps climbing
   unfavourite a kept word is let go: a soft mark, then a plain droop
   favs        the index and the favourites change places: three clear dashes, up going in, down coming back
   speed       the voice changes rate: three metallic marks, climbing close together for faster, falling and
               each longer than the last for slower
   charge      the heart fills under a held press: a dot that climbs faster the fuller it is */
window.Sound = (() => {
  let ctx = null, out = null, on = true, lastHaptic = 0, quiet = false;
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
    const now = performance.now();
    if (quiet || now - lastHaptic < 35 || !(navigator.userActivation?.hasBeenActive ?? true)) return;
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

  function blip(freq, dur, gain, type = 'sine', glide = 1) {
    const t = soon(), o = ctx.createOscillator(), g = ctx.createGain();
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
  /* a band of noise. at: when, to: where its centre has slid to by the end */
  function noise(dur, gain, hz, q = 1, at, to) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = at ?? soon(), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true;
    f.type = 'bandpass'; f.frequency.setValueAtTime(hz, t); f.Q.value = q;
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(out);
    s.start(t);
    s.stop(t + dur + 0.01);
  }

  /* one tone, at a set time; bend is where its pitch has sunk to by the end */
  function note(f, t, dur, type, gain, bend) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (bend) o.frequency.exponentialRampToValueAtTime(bend, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + Math.min(0.004, dur / 5)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.01);
  }
  /* a struck object: three partials that are not whole multiples of each other, the upper ones fainter and
     gone sooner, behind a short knock. bright: how much of the upper two; knock: how hard it is hit */
  function strike(f, t, dur, gain, bright = 0.3, knock = 0.08) {
    [[1, 1, 1], [2.76, bright, 0.5], [5.4, bright * 0.4, 0.3]].forEach(([k, g, d]) => note(f * k, t, dur * d, 'sine', gain * g));
    if (knock) noise(0.006, gain * knock * 4, f * 2, 1.5, t);
  }

  /* a context the browser has put to sleep is woken as soon as a sound is asked for */
  const ready = () => { if (!quiet && on && ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {}); return on && ctx && ctx.state !== 'closed'; };
  const api = {
    /* a letter typed. p shifts the pitch, 0..1 */
    type(p = 0.5) {
      haptic(3);
      if (!ready()) return;
      noise(0.007, 0.22, 1250 + p * 500, 2.5);
      blip(560 + p * 220, 0.009, 0.1, 'triangle', 0.85);
    },
    /* a value changes */
    tick(p = 0.5) {
      haptic(4);
      if (!ready()) return;
      noise(0.012, 0.5, 3200 + p * 2400, 6);
      blip(1800 + p * 900, 0.008, 0.08, 'square');
    },
    /* a control moves one step and its value changes */
    step(p = 0.5) {
      haptic(5);
      if (!ready()) return;
      noise(0.018, 0.55, 900 + p * 900, 4);
      blip(420 + p * 260, 0.018, 0.14, 'triangle', 0.8);
    },
    /* one place along a list of words: a light tick, then two fainter ones lower down, like a page let go */
    riffle(p = 0.5) {
      haptic(4);
      if (!ready()) return;
      const t = soon();
      note(2000 + p * 500, t, 0.007, 'sine', 0.16);
      note(1350 + p * 300, t + 0.013, 0.006, 'triangle', 0.1);
      note(1200 + p * 300, t + 0.024, 0.006, 'triangle', 0.065);
    },
    /* nothing there */
    dull() {
      haptic(6);
      if (!ready()) return;
      blip(190, 0.04, 0.22, 'sine', 0.7);
      noise(0.015, 0.25, 600, 1);
    },
    /* something opens or is chosen. p shifts the pitch, 0..1 */
    select(p = 0.5) {
      haptic(10);
      if (!ready()) return;
      const t = soon(), f = 660 * Math.pow(2, p);
      strike(f, t, 0.03, 0.16);
      strike(f * 1.5, t + 0.036, 0.04, 0.14);
    },
    /* it closes: the same step taken downwards, with less of its upper ring */
    deselect() {
      haptic(6);
      if (!ready()) return;
      const t = soon();
      strike(880, t, 0.03, 0.11, 0.12, 0.15);
      strike(587.3, t + 0.04, 0.045, 0.11, 0.08, 0.1);
    },
    /* a word is kept: four bright marks climbing, the last one left to ring */
    favourite() {
      haptic(10);
      if (!ready()) return;
      const t = soon();
      [[523.3, 0, 0.03], [784, 0.034, 0.03], [1046.5, 0.068, 0.045], [1318.5, 0.104, 0.09]].forEach(([f, at, dur]) => strike(f, t + at, dur, 0.13, 0.25));
    },
    /* a kept word is let go: one soft mark, then a plain tone that sinks as it fades */
    unfavourite() {
      haptic(6);
      if (!ready()) return;
      const t = soon();
      note(587.3, t, 0.05, 'sine', 0.13);
      note(440, t + 0.07, 0.2, 'sine', 0.12, 330);
    },
    /* the index turns over to the favourites, or back: the same three notes one way or the other */
    favs(into) {
      if (!ready()) return;
      const t = soon(), f = into ? [523.3, 659.3, 784] : [784, 659.3, 523.3];
      f.forEach((hz, i) => strike(hz, t + i * 0.05, i === 2 ? 0.1 : 0.05, into ? 0.12 : 0.1, 0.25));
    },
    /* the rate changes: three metallic marks, [pitch, start, length] */
    speed(up) {
      haptic(5);
      if (!ready()) return;
      const t0 = soon(), marks = up ? [[150, 0, 0.028], [200, 0.034, 0.028], [265, 0.068, 0.028]] : [[265, 0, 0.035], [200, 0.07, 0.05], [150, 0.15, 0.07]];
      marks.forEach(([f, at, len]) => {
        const t = t0 + at, g = ctx.createGain(), band = ctx.createBiquadFilter();
        band.type = 'bandpass'; band.frequency.value = f * 4.2; band.Q.value = 5;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        /* partials that are not whole multiples of each other ring like struck metal */
        [1, 2.76, 5.4].forEach(k => { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = f * k; o.connect(band); o.start(t); o.stop(t + len + 0.008); });
        band.connect(g).connect(out);
      });
    },
    /* the heart fills. u is how full, 0..1: the pitch climbs slowly at first and steeply at the end */
    charge(u) {
      haptic(3);
      if (!ready()) return;
      strike(620 * Math.pow(2, 2 * Math.pow(u, 1.8)), soon(), 0.022, 0.09, 0.25, 0.3);
    },
    get on() { return on; },
    set on(v) { on = v; if (v) wake(); }
  };
  /* What play() sounds like, as samples: it is run against a context that renders to memory, in silence.
     For pages that draw the sounds. play gets this object and calls the sounds it wants */
  api.offline = (play, seconds = 0.6) => {
    const live = [ctx, out, on], OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new OC(1, Math.ceil(seconds * 48000), 48000);
    ctx = c; out = c.destination; on = true; quiet = true;
    try { play(api); } finally { [ctx, out, on] = live; quiet = false; }
    return c.startRendering().then(b => b.getChannelData(0));
  };
  /* the shared audio graph, for other synthesisers on the page */
  api.graph = () => (ctx && on ? { ctx, out } : null);
  return api;
})();
