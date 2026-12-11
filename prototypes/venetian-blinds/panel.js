// The preview panel: try other times, dates, places and skies, and read the live values.

import { CONDITIONS } from './weather.js';
import { BRANDS } from './brand.js';

export const PLACES = {
  reykjavik: { city: 'Reykjavík', lat: 64.15, lon: -21.94, tz: 'Atlantic/Reykjavik' },
  amsterdam: { city: 'Amsterdam', lat: 52.37, lon: 4.9, tz: 'Europe/Amsterdam' },
  madrid: { city: 'Madrid', lat: 40.42, lon: -3.7, tz: 'Europe/Madrid' },
  newyork: { city: 'New York', lat: 40.71, lon: -74.01, tz: 'America/New_York' },
  singapore: { city: 'Singapore', lat: 1.35, lon: 103.82, tz: 'Asia/Singapore' },
  sydney: { city: 'Sydney', lat: -33.87, lon: 151.21, tz: 'Australia/Sydney' },
};

const pad = (n) => String(n).padStart(2, '0');
export const clock = (minutes) => `${pad(Math.floor(minutes / 60) % 24)}:${pad(Math.floor(minutes % 60))}`;

export function createPanel(onChange) {
  const panel = document.querySelector('.preview');
  const toggle = document.querySelector('.preview-toggle');
  const q = (sel) => panel.querySelector(sel);
  const inputs = {
    time: q('[data-in="time"]'),
    day: q('[data-in="day"]'),
    weather: q('[data-in="weather"]'),
    place: q('[data-in="place"]'),
    hide: q('[data-in="hide"]'),
    tilt: q('[data-in="tilt"]'),
    raised: q('[data-in="raised"]'),
    brand: q('[data-in="brand"]'),
    controls: q('[data-in="controls"]'),
  };
  const play = q('[data-action="play"]');

  inputs.weather.append(new Option('Live', ''));
  for (const [key, c] of Object.entries(CONDITIONS)) inputs.weather.append(new Option(c.label, key));
  for (const b of BRANDS) inputs.brand.append(new Option(`${b.name}: ${b.headline}`, b.key));
  inputs.place.append(new Option('Live', ''));
  for (const [key, p] of Object.entries(PLACES)) inputs.place.append(new Option(p.city, key));

  const open = (show) => {
    panel.hidden = !show;
    toggle.setAttribute('aria-expanded', String(show));
  };
  toggle.addEventListener('click', () => open(panel.hidden));
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, select, textarea') && e.key !== 'Escape') return;
    if (e.key === 'd' || e.key === 'D') open(panel.hidden);
    if (e.key === 'Escape') open(false);
  });

  inputs.time.addEventListener('input', () => onChange({ minutes: Number(inputs.time.value), playing: false }));
  inputs.day.addEventListener('input', () => onChange({ day: Number(inputs.day.value) }));
  inputs.weather.addEventListener('change', () => onChange({ condition: inputs.weather.value || null }));
  inputs.place.addEventListener('change', () => onChange({ placeKey: inputs.place.value || null }));
  inputs.tilt.addEventListener('input', () => onChange({ blinds: { tilt: Number(inputs.tilt.value) } }));
  inputs.raised.addEventListener('input', () => onChange({ blinds: { raised: Number(inputs.raised.value) / 100 } }));
  inputs.brand.addEventListener('change', () => onChange({ brand: inputs.brand.value }));
  inputs.controls.addEventListener('change', () => onChange({ controls: inputs.controls.value }));
  inputs.hide.addEventListener('change', () => onChange({ hide: inputs.hide.checked }));
  play.addEventListener('click', () => onChange({ playing: play.getAttribute('aria-pressed') !== 'true' }));
  q('[data-action="live"]').addEventListener('click', () => {
    inputs.weather.value = '';
    inputs.place.value = '';
    onChange({ minutes: null, day: null, condition: null, placeKey: null, playing: false });
  });

  return {
    // Keep the controls in step with what is on screen, without fighting a slider being dragged.
    sync({ minutes, day, dayLabel, playing, blinds, readout }) {
      if (document.activeElement !== inputs.tilt) inputs.tilt.value = String(Math.round(blinds.tilt));
      if (document.activeElement !== inputs.raised) inputs.raised.value = String(Math.round(blinds.raised * 100));
      q('[data-out="tilt"]').textContent = blinds.tilt === 0 ? 'Flat' : `${Math.abs(Math.round(blinds.tilt))}° ${blinds.tilt > 0 ? 'down' : 'up'}`;
      if (document.activeElement !== inputs.time) inputs.time.value = String(Math.round(minutes));
      if (document.activeElement !== inputs.day) inputs.day.value = String(day);
      q('[data-out="time"]').textContent = clock(minutes);
      q('[data-out="day"]').textContent = dayLabel;
      play.setAttribute('aria-pressed', String(playing));
      if (panel.hidden) return;
      const dl = q('.readout');
      dl.replaceChildren(...readout.flatMap(([k, v]) => {
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = k;
        dd.textContent = v;
        return [dt, dd];
      }));
    },
  };
}
