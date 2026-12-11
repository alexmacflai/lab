// How each kind of sky changes the light through the window.
// sun: share of direct sunlight that gets through. flicker: how much passing clouds vary it.
// haze: how much wider shadow edges get. ambient: diffuse sky light. tint: colour of that light.

export const CONDITIONS = {
  clear:    { label: 'Clear sky',     sun: 1,    flicker: 0,    haze: 1,  ambient: 1,    tint: [0.92, 0.96, 1.08] },
  partly:   { label: 'Partly cloudy', sun: 0.92, flicker: 0.85, haze: 1.6, ambient: 1.1, tint: [0.96, 0.98, 1.04] },
  overcast: { label: 'Overcast',      sun: 0.05, flicker: 0.04, haze: 14, ambient: 0.75, tint: [0.98, 1, 1.03] },
  fog:      { label: 'Fog',           sun: 0.14, flicker: 0.1,  haze: 30, ambient: 0.6,  tint: [0.97, 0.99, 1.03] },
  rain:     { label: 'Rain',          sun: 0.015, flicker: 0,   haze: 20, ambient: 0.45, tint: [0.92, 0.97, 1.06] },
  snow:     { label: 'Snow',          sun: 0.03, flicker: 0.02, haze: 20, ambient: 0.95, tint: [0.95, 0.99, 1.1] },
  storm:    { label: 'Thunderstorm',  sun: 0,    flicker: 0,    haze: 20, ambient: 0.3,  tint: [0.9, 0.95, 1.08] },
};

// WMO weather codes, as Open-Meteo reports them.
export function conditionFromWeather(w) {
  if (!w) return 'clear';
  const c = w.code;
  if (c >= 95) return 'storm';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'rain';
  if (c === 45 || c === 48) return 'fog';
  if (c === 3 || w.cloud >= 85) return 'overcast';
  if (c === 2 || w.cloud >= 30) return 'partly';
  return 'clear';
}

// A slow, smooth random signal in [0, 1] for passing clouds.
function hash(n) {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
}
function noise1(x) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(i) * (1 - u) + hash(i + 1) * u;
}

// Share of direct sun at time t (seconds): mostly bright, dipping as a cloud edge crosses the sun.
export function cloudShade(t, flicker) {
  if (!flicker) return 1;
  const n = 0.65 * noise1(t / 9) + 0.35 * noise1(t / 3.3 + 17);
  const covered = Math.min(Math.max((n - 0.42) / 0.16, 0), 1);
  return 1 - flicker * covered * covered * (3 - 2 * covered);
}

// Lightning: a short double pulse at random intervals. Returns 0 when there is none.
export function lightning(t) {
  const slot = Math.floor(t / 7);
  if (hash(slot + 3.1) < 0.45) return 0;
  const start = slot * 7 + hash(slot + 9.7) * 5;
  const dt = t - start;
  if (dt < 0 || dt > 0.6) return 0;
  return Math.exp(-dt * 30) + 0.7 * Math.exp(-Math.max(dt - 0.18, 0) * 22) * (dt > 0.18 ? 1 : 0);
}
