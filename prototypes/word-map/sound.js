/* Three very short synthesised sounds with a haptic feel. Web Audio only: no files.
   tick  the pointer reaches a word, or another piece of it
   step  a word comes apart one step, higher each time, or closes one, lower each time
   lock  a word is held open */
let ctx = null, out = null, noiseBuf = null, keeper = null, lastTick = 0;

/* A silent looping clip puts iOS in playback mode, so that the ringer switch does not mute Web Audio */
function silentClip() {
  const n = 4410, b = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true);
  b.setUint16(22, 1, true); b.setUint32(24, 44100, true); b.setUint32(28, 88200, true); b.setUint16(32, 2, true);
  b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 2, true);
  const a = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' })));
  a.loop = true; a.setAttribute('playsinline', '');
  return a;
}

/* browsers allow sound only after a press, so the first one starts it */
function wake() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* not offered here */ }
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    out = ctx.createGain(); out.gain.value = 0.55; out.connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  if (!keeper && /iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) {
    keeper = silentClip();
    keeper.play().catch(() => { keeper = null; });
  }
}
for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });

const ready = () => ctx && ctx.state === 'running';
const buzz = ms => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms); };
/* a sound timed for this very instant loses its loud beginning, so each is timed a moment ahead */
const soon = () => ctx.currentTime + Math.min(0.03, Math.max(0.012, ctx.baseLatency || 0));

function blip(freq, dur, gain, type, bend = 1, after = 0) {
  const t = soon() + after, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * bend, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.0015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.01);
}
function noise(dur, gain, hz, q) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = soon(), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dur + 0.01);
}

export function tick() {
  const now = performance.now();
  if (!ready() || now - lastTick < 30) return;
  lastTick = now;
  noise(0.01, 0.28, 4200, 6);
  blip(2100, 0.007, 0.04, 'square');
}
/* depth runs from 0, whole, to 1, letters */
export function step(depth, opening) {
  buzz(5);
  if (!ready()) return;
  const f = 260 * 2 ** (depth * 1.6);
  noise(0.018, 0.45, 900 + depth * 2400, 4);
  blip(f, 0.03, 0.16, 'triangle', opening ? 1.25 : 0.75);
}
export function lock() {
  buzz(12);
  if (!ready()) return;
  blip(880, 0.05, 0.12, 'sine');
  blip(1320, 0.06, 0.09, 'sine', 1, 0.038);
}
