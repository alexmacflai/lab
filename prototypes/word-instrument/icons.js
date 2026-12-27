/* Every icon of the prototype, for keys and for stress: the vectors of the design, on a grid of 12, in the colour of
   the text around them. */
window.Icon = (() => {
  const SHAPE = {
    up: 'M6 11V2M9.75 5.75 6 2 2.25 5.75', down: 'M6 1V10M9.75 6.25 6 10 2.25 6.25',
    left: 'M11 6H2M5.75 9.75 2 6 5.75 2.25', right: 'M1 6H10M6.25 9.75 10 6 6.25 2.25',
    'up-right': 'M2.65 9.52 9.02 3.15M9.02 8.46V3.15H3.71', 'down-right': 'M2.65 3.15 9.02 9.52M3.71 9.52H9.02V4.21', return: 'M10.5 1.5V6.75H1.5M4.5 9.75 1.5 6.75 4.5 3.75',
    sides: 'M1.5 6H10.5M4 3.5 1.5 6 4 8.5M8 3.5 10.5 6 8 8.5', shift: 'M6 2 10 6.8H7.71429V10H4.28571V6.8H2L6 2Z', x: 'M10 2 2 10M2 2 10 10'
  };
  return (name, size = 12) => `<svg class="ic ic-${name}" viewBox="0 0 12 12" width="${size}" height="${size}" aria-hidden="true"><path d="${SHAPE[name]}"/></svg>`;
})();
