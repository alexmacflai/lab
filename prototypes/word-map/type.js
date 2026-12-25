/* The typeface and how a word is set. One typeface, Instrument Sans, whose letters can be anything from condensed to
   wide: a word at rest is condensed, and opens to full width as it is taken apart. */
const WIDEST = 100, NARROWEST = 75, EVERY = 2.5;
/* what each step does to a word: the width of its letters, the space opened at a cut as a part of the letter size,
   the size its letters come to on the map, and how much it grows at the least */
const SET = {
  word: { wdth: 75, open: 0, to: 0, grow: 1 },
  stem: { wdth: 82.5, open: 0.5, to: 64, grow: 1.06 },
  morphemes: { wdth: 87.5, open: 0.5, to: 76, grow: 1.12 },
  syllables: { wdth: 95, open: 0.42, to: 88, grow: 1.18 },
  letters: { wdth: 100, open: 0.3, to: 100, grow: 1.24 }
};
/* how much later the letters far from the pointer start to move than the one under it */
const STAGGER = 0.45;
const pen = document.createElement('canvas').getContext('2d');

/* the typeface at one width. Without the file, the system's own sans. */
export const face = wdth => `"Word map ${Math.round(Math.min(WIDEST, Math.max(NARROWEST, wdth)) / EVERY) * EVERY * 10}", sans-serif`;
/* small text: the same typeface at full width, and another for the phonetic letters it lacks */
export const CAPTION = `400 13px "Word map 1000", "Noto Sans", sans-serif`;

/* The browser's canvas can ask for a typeface by name only, so each width gets a name of its own, all read from
   the one file. */
export function loadType() {
  const faces = [];
  for (let w = NARROWEST; w <= WIDEST; w += EVERY) {
    const f = new FontFace(`Word map ${w * 10}`, 'url(fonts/InstrumentSans.woff2)', { weight: '400 700', variationSettings: `"wdth" ${w}` });
    document.fonts.add(f);
    faces.push(f.load());
  }
  return Promise.allSettled(faces);
}

export function width(text, size, wdth = NARROWEST) {
  pen.font = `500 ${size}px ${face(wdth)}`;
  return pen.measureText(text).width;
}

/* Where each letter of a word stands at one step, from the middle of the word, at the size of that step. A word
   taken apart is never wider than `widest`. */
export function shape(text, step, size, widest) {
  const set = SET[step.name], cuts = new Set(step.parts.map(p => p.a));
  pen.font = `500 ${size}px ${face(set.wdth)}`;
  let shift = 0;
  const x = [...text].map((_, i) => {
    if (i && cuts.has(i)) shift += set.open * size;
    return pen.measureText(text.slice(0, i + 1)).width - pen.measureText(text[i]).width + shift;
  });
  const whole = pen.measureText(text).width + shift, grow = Math.min(Math.max(set.grow, set.to / size), Math.max(1, widest / whole)), wide = whole * grow;
  return { x: x.map(v => v * grow - wide / 2), w: [...text].map(c => pen.measureText(c).width * grow), width: wide, grow, wdth: set.wdth };
}

/* The letters part of the way between two shapes. The letter at `from` leads and the rest follow, the further the
   later. */
export function between(a, b, t, from) {
  const n = a.x.length, mix = (p, q, u) => p + (q - p) * u;
  const lag = k => { const u = Math.min(1, Math.max(0, t * (1 + STAGGER) - STAGGER * Math.abs(k - from) / n)); return u * u * (3 - 2 * u); };
  const u = Math.min(1, Math.max(0, t));
  return { x: a.x.map((v, k) => mix(v, b.x[k], lag(k))), w: a.w.map((v, k) => mix(v, b.w[k], lag(k))), grow: mix(a.grow, b.grow, u), width: mix(a.width, b.width, u), wdth: mix(a.wdth, b.wdth, u) };
}
