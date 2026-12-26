/* Places every related word on the scope: bearing by kind of relation, range by distance in meaning. */
window.Contacts = (() => {
  const L = window.LEX, F = L.families;
  const rootNear = { inspect: .82, retrospect: .8, circumspect: .72, prospect: .66, perspective: .62, respect: .56,
    expect: .5, suspect: .52, spectator: .48, spectacle: .45, aspect: .44, speculate: .42, spectre: .4,
    specimen: .35, species: .3, despise: .3, auspice: .25, spectrum: .24 };
  const spread = (rows, near) => rows.map(([w, g], i) => [w, near ? near(w, i, rows.length) : 0.85 - i * 0.5 / rows.length, g]);
  const sectors = [
    { name: 'Synonyms', short: 'Synonyms', note: 'Same direction of meaning', rows: L.synonyms.map(([w, c, g]) => [w, c, g]) },
    { name: 'Derived forms', short: 'Derived', note: 'The same stem, other jobs in a sentence', rows: spread(F.stem) },
    { name: 'Root family', short: 'Root', note: 'spect, to look', rows: spread(F.spect, w => rootNear[w] ?? .4) },
    { name: 'Antonyms', short: 'Antonyms', note: 'The opposite direction', rows: L.antonyms.map(([w, c, g]) => [w, c, g]) },
    { name: 'Prefix family', short: 'Prefix', note: 'intro-, inward', rows: spread(F.intro) },
    { name: 'Sound', short: 'Sound', note: 'Words that ring alike', rows: spread(F.sound) }
  ];
  const list = [];
  sectors.forEach((s, si) => {
    const n = s.rows.length, centre = si * 60, width = 48;
    s.rows.forEach(([w, c, g], i) => {
      const angle = centre - width / 2 + (n === 1 ? width / 2 : i * width / (n - 1));
      list.push({ w, g, c, sector: si, angle: (angle + 360) % 360, r: 0.14 + (1 - c) * 0.8, lit: 0 });
    });
  });
  return { sectors, list };
})();
