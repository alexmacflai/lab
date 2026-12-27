/* The earcons: what each is called, what it is for, how it is played and how it is drawn.
   A drawing is a guide to the sound, not a measurement of it. It sits in a frame 250 wide and 96 high, time
   running across and pitch upwards. Height is pitch, thickness is weight, length is duration, spacing is speed,
   and texture is the kind of mark: plain for clear, three lines for metallic.
   Each mark is [shape, the moment it sounds in ms]. play is a list of [sound, its argument, when in ms]. */
window.Earcons = (() => {
  const dot = (x, y, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const bar = (x, y, w, h = 9, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
  const pill = (x, y, w, h = 9) => bar(x, y, w, h, h / 2);
  /* a quick slanted stroke, for a click */
  const tick = (x, y, h = 28, w = 8) => { const s = h / 4; return `<path d="M${x + s} ${y}h${w}l${-s} ${h}h${-w}z"/>`; };
  /* three thin lines, for metal */
  const metal = (x, y, w) => `<path d="M${x} ${y}h${w}v2h${-w}zM${x} ${y + 4}h${w}v2h${-w}zM${x} ${y + 8}h${w}v2h${-w}z"/>`;
  const heart = [[4, 89], [49, 86], [88, 80], [121, 71], [149, 57], [171, 36], [188, 5]], beat = [0, 124, 233, 325, 403, 465, 511];
  const turn = (p, y) => ({
    play: [['select', p, 0], ...[20, 38, 76, 114, 152].map(ms => ['tick', p === 0.5 ? 0.53 : 0.65, ms])],
    marks: [[pill(0, 68, 30, 14), 0], [pill(36, y, 40, 14), 36], ...[20, 64, 108, 152].map((ms, i) => [tick(i * 30, 2, 16, 5), ms])]
  });
  /* rows: the sounds that belong together, in the order they are shown */
  return [
    [{ id: 'type', name: 'Type', text: 'Type, delete or complete a word.', rep: n => 0.5 + (n % 5) * 0.06,
       play: [['type', 0.5, 0]], marks: [[dot(10, 52), 0]] },
     { id: 'type-delete', name: 'Type delete', text: 'Delete a letter or clear the index.', rep: () => 0.15,
       play: [['type', 0.15, 0]], marks: [[dot(10, 73), 0]] }],
    [{ id: 'select', name: 'Select', text: 'Open a word, mode or example.',
       play: [['select', 0.5, 0]], marks: [[pill(0, 47, 26), 0], [pill(26, 5, 50, 10), 36]] },
     { id: 'deselect', name: 'Deselect', text: 'Close a word or hide examples.',
       play: [['deselect', undefined, 0]], marks: [[pill(0, 30, 20), 0], ['<path d="M22 60c18-2 34 6 42 20l-6 4c-8-10-20-15-35-15z"/>', 40]] }],
    [{ id: 'tick', name: 'Tick', text: 'Pass a dial mark or preview a form.', rep: (n, x) => 0.3 + x * 0.5,
       play: [['tick', 0.5, 0]], marks: [[tick(0, 10), 0]] },
     { id: 'step', name: 'Step', text: 'Move one place in the index.', rep: (n, x) => 0.3 + x * 0.5,
       play: [['step', 0.5, 0]], marks: [[bar(0, 62, 18, 18), 0]] }],
    [{ id: 'riffle', name: 'Riffle', text: 'Browse related words.', rep: (n, x) => 0.2 + x * 0.6,
       play: [['riffle', 0.5, 0]], marks: [[tick(0, 26, 22, 6), 0], [tick(16, 46, 16, 4), 13], [tick(29, 56, 12, 3), 24]] },
     { id: 'dull', name: 'Dull', text: 'Reach the end of a list.',
       play: [['dull', undefined, 0]], marks: [['<path d="M0 90V68c26-1 50 6 60 22z"/>', 0]] }],
    [{ id: 'hold-heart', name: 'Hold heart', text: 'Hold the heart to open favourites.',
       play: beat.map((ms, i) => ['charge', (i + 1) / 8, ms]), marks: heart.map(([x, y], i) => [dot(x, y, 4), beat[i]]) }],
    [{ id: 'favourite', name: 'Favourite', text: 'Save a word.',
       play: [['favourite', undefined, 0]], marks: [[bar(0, 66, 10, 10), 0], [bar(22, 48, 10, 10), 34], [bar(44, 30, 10, 10), 68], [bar(66, 10, 32), 104]] },
     { id: 'unfavourite', name: 'Unfavourite', text: 'Remove a saved word.',
       play: [['unfavourite', undefined, 0]], marks: [[pill(0, 40, 18), 0], ['<path d="M26 54c2-3 8-4 14-3 30 3 44 34 92 40-52 1-62-29-94-31-5 0-10-1-12-6z"/>', 70]] }],
    [{ id: 'filter-favs', name: 'Filter favs', text: 'Show only saved words.',
       play: [['favs', true, 0]], marks: [[bar(0, 62, 14), 0], [bar(14, 47, 15), 50], [bar(30, 22, 20), 100]] },
     { id: 'leave-favs', name: 'Leave favs', text: 'Return to all words.',
       play: [['favs', false, 0]], marks: [[bar(0, 22, 14), 0], [bar(14, 36, 15), 50], [bar(30, 60, 20), 100]] }],
    [{ id: 'speed-up', name: 'Speed up', text: 'Return to normal speed.',
       play: [['speed', true, 0]], marks: [[metal(0, 56, 28), 0], [metal(37, 34, 28), 34], [metal(74, 12, 28), 68]] },
     { id: 'speed-down', name: 'Speed down', text: 'Slow the voice to half speed.',
       play: [['speed', false, 0]], marks: [[metal(0, 12, 28), 0], [metal(43, 33, 44), 70], [metal(110, 64, 60), 150]] }],
    [{ id: 'mode-up', name: 'Mode up', text: 'Turn the dial towards Compare.', ...turn(0.25, 44) },
     { id: 'mode-down', name: 'Mode down', text: 'Turn the dial towards Pronounce.', ...turn(0.5, 30) }]
  ];
})();
