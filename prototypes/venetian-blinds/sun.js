// Where the sun is, and what colour and strength its light has once it reaches the ground.

const RAD = Math.PI / 180;

// Low-precision solar position (about 0.01° for dates near 2000–2050), from the
// Astronomical Almanac's approximation. Azimuth is clockwise from north.
export function sunPosition(date, lat, lon) {
  const d = date.getTime() / 86400000 - 10957.5; // days since J2000.0
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const ecl = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const obl = (23.439 - 0.00000036 * d) * RAD;
  const ra = Math.atan2(Math.cos(obl) * Math.sin(ecl), Math.cos(ecl));
  const dec = Math.asin(Math.sin(obl) * Math.sin(ecl));
  const gmst = 18.697374558 + 24.06570982441908 * d; // hours
  const hourAngle = (gmst * 15 + lon) * RAD - ra;
  const phi = lat * RAD;
  const el = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(hourAngle));
  const az = Math.atan2(-Math.sin(hourAngle), Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(hourAngle));
  return { elevation: el / RAD + refraction(el / RAD), azimuth: ((az / RAD) % 360 + 360) % 360 };
}

// Atmospheric refraction lifts the sun by about half a degree at the horizon.
function refraction(el) {
  if (el < -2) return 0;
  return 1.02 / Math.tan((el + 10.3 / (el + 5.11)) * RAD) / 60;
}

// Kelvin to linear RGB, normalised so the brightest channel is 1.
export function kelvin(k) {
  const t = k / 100;
  const r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const srgb = [r, g, b].map((c) => Math.min(Math.max(c, 0), 255) / 255);
  const lin = srgb.map((c) => Math.pow(c, 2.2));
  const max = Math.max(...lin);
  return lin.map((c) => c / max);
}

// Colour temperature of direct sunlight by elevation: about 2000 K at the horizon, 5600 K high up.
export function sunKelvin(el) {
  return 1900 + 3750 * (1 - Math.exp(-Math.max(el, 0) / 11));
}

// Relative direct irradiance after the atmosphere (Kasten–Young air mass).
export function sunStrength(el) {
  if (el < -1) return 0;
  const e = Math.max(el, 0);
  const airMass = 1 / (Math.sin(e * RAD) + 0.50572 * Math.pow(e + 6.07995, -1.6364));
  const s = Math.exp(-0.06 * (airMass - 1));
  return s * smoothstep(-0.8, 0.8, el);
}

export function smoothstep(a, b, x) {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
}
