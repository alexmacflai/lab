// Where the sun and moon are, and what colour and strength its light has once it reaches the ground.

const RAD = Math.PI / 180;

const J2000 = 10957.5; // 2000-01-01 12:00 UTC, in days since 1970
const OBLIQUITY = 23.4397 * RAD;
const days = (date) => date.getTime() / 86400000 - J2000;

function equatorial(lon, lat) {
  return {
    ra: Math.atan2(Math.sin(lon) * Math.cos(OBLIQUITY) - Math.tan(lat) * Math.sin(OBLIQUITY), Math.cos(lon)),
    dec: Math.asin(Math.sin(lat) * Math.cos(OBLIQUITY) + Math.cos(lat) * Math.sin(OBLIQUITY) * Math.sin(lon)),
  };
}

// Height above the horizon and bearing clockwise from north, in degrees.
function horizontal({ ra, dec }, d, lat, lon) {
  const gmst = 18.697374558 + 24.06570982441908 * d; // hours
  const hourAngle = (gmst * 15 + lon) * RAD - ra;
  const phi = lat * RAD;
  const el = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(hourAngle));
  const az = Math.atan2(-Math.sin(hourAngle), Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(hourAngle));
  return { elevation: el / RAD + refraction(el / RAD), azimuth: ((az / RAD) % 360 + 360) % 360 };
}

// Low-precision positions (about 0.01° for the sun, a few tenths for the moon), after the
// Astronomical Almanac's approximations as SunCalc uses them.
function sunCoords(d) {
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  return equatorial((q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, 0);
}

function moonCoords(d) {
  const L = (218.316 + 13.176396 * d) * RAD;
  const M = (134.963 + 13.064993 * d) * RAD;
  const F = (93.272 + 13.22935 * d) * RAD;
  return { ...equatorial(L + 6.289 * RAD * Math.sin(M), 5.128 * RAD * Math.sin(F)), dist: 385001 - 20905 * Math.cos(M) };
}

export function sunPosition(date, lat, lon) {
  const d = days(date);
  return horizontal(sunCoords(d), d, lat, lon);
}

// The moon's position, the share of its disc that is lit, and where it is in its cycle
// (0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter).
export function moonPosition(date, lat, lon) {
  const d = days(date);
  const s = sunCoords(d);
  const m = moonCoords(d);
  const sdist = 149598000;
  const phi = Math.acos(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra));
  const inc = Math.atan2(sdist * Math.sin(phi), m.dist - sdist * Math.cos(phi));
  const angle = Math.atan2(Math.cos(s.dec) * Math.sin(s.ra - m.ra),
    Math.sin(s.dec) * Math.cos(m.dec) - Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra));
  return {
    ...horizontal(m, d, lat, lon),
    fraction: (1 + Math.cos(inc)) / 2,
    phase: 0.5 + (0.5 * inc * (angle < 0 ? -1 : 1)) / Math.PI,
  };
}

export function moonPhaseName(phase) {
  const names = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous',
    'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
  return names[Math.round(phase * 8) % 8];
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
