// The visitor's way in: a pill that says whether the light is live or a preview, opening a small sheet to
// change the time, date, weather and place, play a day or go back to live.

import { CONDITIONS } from './weather.js';
import { PLACES, clock } from './panel.js';

export function createVisitorControls(onChange) {
  const pill = document.querySelector('.live-pill');
  const sheet = document.querySelector('.live-sheet');
  const q = (sel) => sheet.querySelector(sel);
  const time = q('[data-live="time"]');
  const day = q('[data-live="day"]');
  const placeSelect = q('[data-live="place"]');
  const chips = q('.chips');
  const play = q('[data-live-action="play"]');

  const chipFor = (key, label) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.weather = key;
    b.textContent = label;
    b.addEventListener('click', () => onChange({ condition: key || null }));
    chips.append(b);
  };
  chipFor('', 'Live');
  for (const [key, c] of Object.entries(CONDITIONS)) chipFor(key, c.label);
  placeSelect.append(new Option('Where you are', ''));
  for (const [key, p] of Object.entries(PLACES)) placeSelect.append(new Option(p.city, key));

  const open = (show) => {
    sheet.hidden = !show;
    pill.setAttribute('aria-expanded', String(show));
  };
  pill.addEventListener('click', () => open(sheet.hidden));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
  document.addEventListener('pointerdown', (e) => {
    if (!sheet.hidden && !sheet.contains(e.target) && !pill.contains(e.target)) open(false);
  });

  time.addEventListener('input', () => onChange({ minutes: Number(time.value), playing: false }));
  day.addEventListener('input', () => onChange({ day: Number(day.value) }));
  placeSelect.addEventListener('change', () => onChange({ placeKey: placeSelect.value || null }));
  play.addEventListener('click', () => onChange({ playing: play.getAttribute('aria-pressed') !== 'true' }));
  q('[data-live-action="live"]').addEventListener('click', () => {
    placeSelect.value = '';
    onChange({ minutes: null, day: null, condition: null, placeKey: null, playing: false });
  });

  return {
    // Show what the wall is showing now, and keep the sheet's controls in step.
    sync({ minutes, dayNumber, dayLabel, city, sky, isLive, condition, placeKey, playing }) {
      pill.textContent = isLive ? 'Live' : 'Preview';
      pill.setAttribute('aria-label', `${isLive ? 'Live' : 'Preview'}: ${clock(minutes)}, ${city}, ${CONDITIONS[sky].label}. Change the light`);
      pill.classList.toggle('is-preview', !isLive);
      if (sheet.hidden) return;
      if (document.activeElement !== time) time.value = String(Math.round(minutes));
      if (document.activeElement !== day) day.value = String(dayNumber);
      q('[data-live-out="time"]').textContent = clock(minutes);
      q('[data-live-out="day"]').textContent = dayLabel;
      for (const b of chips.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.weather === (condition || '')));
      if (document.activeElement !== placeSelect) placeSelect.value = placeKey || '';
      play.setAttribute('aria-pressed', String(playing));
    },
  };
}
