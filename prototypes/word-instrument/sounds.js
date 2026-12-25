/* The gallery of Word instrument's interface sounds. Each is drawn from its own audio, recorded from sound.js:
   time runs across, pitch goes up, and a louder moment has larger dots. All share one ruler. */
{
  const RATE = 44100, SHOWN = 0.46, LOW = 110, OCTAVES = 6.3, WINDOW = 768, RANGE = 30, DOT = 2, HOLD = 350;
  /* a sound with two directions has two takes: playing it again gives the other one */
  const SOUNDS = [
    ['Tick', [['tick', 0.5, 'Something is crossed or revealed']]],
    ['Step', [['detent', 0.5, 'A control moves to its next value']]],
    ['Lock', [['lock', 0.5, 'A choice is made']]],
    ['Shift', [['shift', true, 'The voice speeds up'], ['shift', false, 'The voice slows down']]],
    ['Dull', [['dull', undefined, 'There is nowhere to go']]],
    ['Keep', [['keep', undefined, 'A word is saved']]],
    ['Drop', [['drop', undefined, 'A saved word is let go']]],
    ['Turn', [['turn', true, 'The favourites open'], ['turn', false, 'The index comes back']]]
  ];
  const token = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const INK = token('--foreground-primary'), LIVE = token('--interaction-active'), MAJOR = token('--instrument-major-tick'), MINOR = token('--instrument-minor-tick');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* for each row of dots, the wave of its pitch, faded in and out over the window */
  const waves = {};
  const rowWaves = rows => waves[rows] ??= Array.from({ length: rows }, (_, r) => {
    const w = 2 * Math.PI * LOW * 2 ** (OCTAVES * r / rows) / RATE, cos = new Float32Array(WINDOW), sin = new Float32Array(WINDOW);
    for (let k = 0; k < WINDOW; k++) {
      const fade = 0.5 - 0.5 * Math.cos(2 * Math.PI * k / WINDOW);
      cos[k] = fade * Math.cos(w * k); sin[k] = fade * Math.sin(w * k);
    }
    return { cos, sin };
  });

  /* how strong each pitch is at each moment, 0 to 1, as columns of rows */
  function analyse(samples, cols, rows) {
    const bank = rowWaves(rows);
    let max = 0;
    const grid = Array.from({ length: cols }, (_, c) => {
      const from = Math.round((Sound.LEAD + c / cols * SHOWN) * RATE - WINDOW / 2);
      return bank.map(({ cos, sin }) => {
        let a = 0, b = 0;
        for (let k = Math.max(0, -from); k < WINDOW && from + k < samples.length; k++) { a += samples[from + k] * cos[k]; b += samples[from + k] * sin[k]; }
        const m = Math.hypot(a, b);
        max = Math.max(max, m);
        return m;
      });
    });
    return grid.map(col => col.map(m => Math.max(0, 1 + 20 * Math.log10(m / max + 1e-9) / RANGE)));
  }

  /* heard: how many columns have been played, which are mint */
  function draw(card, heard = 0) {
    const { canvas, grid, width, height, rows } = card, scale = devicePixelRatio || 1, c = canvas.getContext('2d');
    if (!grid) return;
    canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
    c.scale(scale, scale);
    const floor = height - 20, step = floor / rows;
    grid.forEach((col, x) => {
      c.fillStyle = x < heard ? LIVE : INK;
      col.forEach((v, r) => { if (v) c.fillRect(x * DOT, floor - (r + 0.5) * step - v * step * 0.45, DOT * 0.75 * Math.min(1, v + 0.25), v * step * 0.9); });
    });
    /* a mark every hundredth of a second, a long one every tenth */
    for (let k = 0; k <= SHOWN * 100; k++) {
      c.fillStyle = k % 10 ? MINOR : MAJOR;
      c.fillRect(Math.round(k / (SHOWN * 100) * (width - 1)), height - 15, 1, k % 10 ? 7 : 14);
    }
  }

  function show(card, take) {
    card.take = take;
    card.when.textContent = card.takes[take][2];
    card.grid = card.samples?.[take] && card.width ? analyse(card.samples[take], Math.floor(card.width / DOT), card.rows) : null;
    draw(card);
  }

  function play(card) {
    if (card.played) show(card, (card.take + 1) % card.takes.length);
    card.played = true;
    const [name, arg] = card.takes[card.take], cols = card.grid?.length ?? 0, start = performance.now();
    Sound[name](arg);
    card.button.classList.add('playing');
    cancelAnimationFrame(card.frame);
    const step = now => {
      const ms = now - start;
      if (ms > SHOWN * 1000 + HOLD) { card.button.classList.remove('playing'); draw(card); return; }
      draw(card, still.matches ? cols : ms / (SHOWN * 1000) * cols);
      card.frame = requestAnimationFrame(step);
    };
    card.frame = requestAnimationFrame(step);
  }

  const cards = SOUNDS.map(([name, takes]) => {
    const button = document.createElement('button'), canvas = document.createElement('canvas'), title = document.createElement('span'), when = document.createElement('span');
    title.className = 'name'; title.textContent = name;
    when.className = 'when';
    button.append(canvas, title, when);
    document.getElementById('sounds').append(button);
    const card = { button, canvas, when, takes, take: 0, played: false };
    show(card, 0);
    button.addEventListener('click', () => play(card));
    return card;
  });

  const resized = new ResizeObserver(entries => entries.forEach(({ target, contentRect }) => {
    const card = cards.find(k => k.canvas === target);
    if (card.width === contentRect.width) return;
    card.width = contentRect.width; card.height = contentRect.height;
    card.rows = Math.round((card.height - 20) / 2.5);
    show(card, card.take);
  }));
  cards.forEach(async card => {
    resized.observe(card.canvas);
    card.samples = await Promise.all(card.takes.map(([name, arg]) => Sound.record(name, arg, SHOWN + 0.1, RATE)));
    show(card, card.take);
  });
}
