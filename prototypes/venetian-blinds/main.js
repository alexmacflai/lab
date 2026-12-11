// Venetian blinds: a wall lit through blinds by the sun, sky and street light the visitor has now.

import { createRenderer } from './render.js';
import { computeLight, viewFor } from './light.js';
import { CONDITIONS, conditionFromWeather } from './weather.js';
import { locate, currentWeather, guessFromZone, browserTimeZone, zoneParts, zonedInstant } from './sources.js';
import { createPanel, PLACES, clock } from './panel.js';

const REDRAW_MS = 20000;   // the sun moves slowly: redraw a still sky every 20 s
const DAY_SECONDS = 40;    // "Play a day" runs 24 hours in this many seconds
const SCALE = Math.min(window.devicePixelRatio || 1, 2);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const canvas = document.querySelector('.wall');
const hero = document.querySelector('.hero');
const caption = document.querySelector('.caption');

const live = { place: guessFromZone(browserTimeZone()), weather: null, fetched: false };
const preview = { minutes: null, day: null, condition: null, placeKey: null, playing: false, hide: false };
const presetWeather = {};
let playFrom = 0;
let dirty = true;
let lastDraw = 0;

const renderer = (() => {
  try { return createRenderer(canvas); } catch (err) { console.error(err); return null; }
})();
if (!renderer) document.querySelector('.fallback').hidden = false;

const panel = createPanel((change) => {
  if (change.playing) playFrom = performance.now() / 1000 - ((preview.minutes ?? currentMinutes()) / 1440) * DAY_SECONDS;
  Object.assign(preview, change);
  if (change.placeKey) loadPresetWeather(change.placeKey);
  hero.classList.toggle('is-hidden', preview.hide);
  dirty = true;
});

function place() {
  return preview.placeKey ? { ...PLACES[preview.placeKey], source: 'preset' } : live.place;
}

function dayOfYear(parts) {
  return Math.round((Date.UTC(parts.year, parts.month - 1, parts.day) - Date.UTC(parts.year, 0, 0)) / 86400000);
}

function currentMinutes() {
  const p = zoneParts(place().tz, new Date());
  return p.hour * 60 + p.minute + p.second / 60;
}

// The instant to draw: now, or the previewed time and date in the place's own time zone.
function moment(now) {
  const where = place();
  const parts = zoneParts(where.tz, now);
  if (preview.playing) preview.minutes = (((performance.now() / 1000 - playFrom) / DAY_SECONDS) % 1) * 1440;
  const minutes = preview.minutes ?? parts.hour * 60 + parts.minute + parts.second / 60;
  const day = preview.day ?? dayOfYear(parts);
  const live = preview.minutes === null && preview.day === null;
  const date = live ? now : zonedInstant(where.tz, parts.year, day, minutes);
  return { date, minutes, day, where };
}

function condition() {
  if (preview.condition) return { key: preview.condition, live: false };
  const weather = preview.placeKey ? presetWeather[preview.placeKey] : live.weather;
  return { key: conditionFromWeather(weather), live: Boolean(weather) };
}

async function loadPresetWeather(key) {
  if (key in presetWeather) return;
  presetWeather[key] = null;
  presetWeather[key] = await currentWeather(PLACES[key].lat, PLACES[key].lon);
  dirty = true;
}

function partOfDay(minutes) {
  const h = minutes / 60;
  if (h < 5) return 'night';
  if (h < 12) return 'morning';
  if (h < 14) return 'midday';
  if (h < 18) return 'afternoon';
  if (h < 21.5) return 'evening';
  return 'night';
}

function describe({ date, minutes, where }, sky) {
  const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: where.tz }).format(date);
  return `${weekday} ${partOfDay(minutes)} in ${where.city}, ${CONDITIONS[sky].label.toLowerCase()}`;
}

function frame(ms) {
  requestAnimationFrame(frame);
  if (!renderer) return;
  const t = reducedMotion.matches ? 0 : ms / 1000;
  const now = new Date();
  const m = moment(now);
  const sky = condition();
  const light = computeLight({ date: m.date, place: m.where, condition: sky.key, t });
  const moving = (light.animated && !reducedMotion.matches) || preview.playing;
  if (!dirty && !moving && ms - lastDraw < REDRAW_MS) return;
  dirty = false;
  lastDraw = ms;

  const [w, h] = renderer.resize(SCALE);
  renderer.draw({ ...light.uniforms, uRes: [w, h], uView: viewFor(w, h), uSeed: (ms % 1000) / 7 });
  document.body.classList.toggle('is-dark', light.brightness < 0.3);
  caption.textContent = describe(m, sky.key);

  const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: m.where.tz }).format(m.date);
  panel.sync({
    minutes: m.minutes, day: m.day, dayLabel: date, playing: preview.playing,
    readout: [
      ['Place', `${m.where.city} (${m.where.source})`],
      ['Local time', clock(m.minutes)],
      ['Sky', `${CONDITIONS[sky.key].label}${sky.live ? ' (live)' : ''}`],
      ['Sun height', `${light.elevation.toFixed(1)}°`],
      ['Sun bearing', `${light.azimuth.toFixed(0)}°`],
      ['Sunlight colour', light.elevation > -1 ? `${Math.round(light.kelvin / 50) * 50} K` : '—'],
      ['Direct sun', `${Math.round(light.direct * 100)}%`],
    ],
  });
}

addEventListener('resize', () => { dirty = true; });
document.addEventListener('visibilitychange', () => { dirty = true; });
reducedMotion.addEventListener('change', () => { dirty = true; });
requestAnimationFrame(frame);

locate().then(async (where) => {
  live.place = where;
  dirty = true;
  live.weather = await currentWeather(where.lat, where.lon);
  dirty = true;
});
