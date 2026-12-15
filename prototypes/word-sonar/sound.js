/* Very short synthesised sounds with a haptic feel. Web Audio only: no files, no licence. */
window.Sound = (() => {
  let ctx = null, out = null, on = true, lastHaptic = 0;
  const sw = document.createElement('label');
  sw.setAttribute('aria-hidden', 'true');
  sw.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none';
  sw.innerHTML = '<input type="checkbox" switch tabindex="-1">';
  document.addEventListener('DOMContentLoaded', () => document.body.append(sw));

  function wake() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      out = ctx.createGain();
      out.gain.value = 0.55;
      out.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  ['pointerdown', 'keydown', 'touchend'].forEach(e => addEventListener(e, wake, { capture: true, passive: true }));

  function haptic(ms) {
    const now = performance.now();
    if (now - lastHaptic < 35 || !(navigator.userActivation?.hasBeenActive ?? true)) return;
    lastHaptic = now;
    if (navigator.vibrate) navigator.vibrate(ms);
    else sw.click();
  }

  function blip(freq, dur, gain, type = 'sine', glide = 1) {
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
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
    const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf;
    f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(out);
    s.start(t);
    s.stop(t + dur + 0.01);
  }

  const ready = () => on && ctx && ctx.state === 'running';
  const api = {
    /* a detent: one step of a dial or ruler. p shifts the pitch, 0..1 */
    tick(p = 0.5) {
      haptic(4);
      if (!ready()) return;
      noise(0.012, 0.5, 3200 + p * 2400, 6);
      blip(1800 + p * 900, 0.008, 0.08, 'square');
    },
    /* settling into place */
    click() {
      haptic(8);
      if (!ready()) return;
      noise(0.02, 0.6, 1400, 3);
      blip(620, 0.03, 0.18, 'sine', 0.6);
    },
    /* a unit recognised */
    lock(p = 0.5) {
      haptic(12);
      if (!ready()) return;
      const f = 880 * Math.pow(2, p);
      blip(f, 0.05, 0.12);
      setTimeout(() => ready() && blip(f * 1.5, 0.06, 0.09), 38);
    },
    /* a contact on a scope; p 0..1 sets pitch */
    ping(p = 0.5) {
      if (!ready()) return;
      blip(520 * Math.pow(2, p * 2), 0.11, 0.09, 'sine', 0.985);
    },
    /* nothing there */
    dull() {
      haptic(6);
      if (!ready()) return;
      blip(190, 0.04, 0.22, 'sine', 0.7);
      noise(0.015, 0.25, 600, 1);
    },
    /* moving out to a further ring */
    step(p = 0.5) {
      haptic(6);
      if (!ready()) return;
      blip(300 + p * 500, 0.035, 0.16, 'triangle', 1.25);
    },
    get on() { return on; },
    set on(v) { on = v; if (v) wake(); }
  };
  return api;
})();
