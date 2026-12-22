/* Reads a scroll the way the hand meant it. A trackpad goes on sending scroll for a second or more after the
   fingers have left it, each push smaller than the last. Those trailing pushes are not the user's, so they
   count for nothing: a control steps only while the hand is still moving. */
window.Wheel = (() => {
  const GAP = 150; /* ms of silence that ends one scroll */
  let last = 0, prev = 0, fall = 0, coast = false, held = false, seen = null, out = 0, raw = 0;
  return {
    /* how far this event moves, or 0 when it is the tail of a scroll that has been let go */
    push(e, glide) {
      if (e === seen) return glide && !held ? raw : out;
      seen = e;
      const now = performance.now(), d = e.deltaMode ? e.deltaY * 40 : e.deltaY, a = Math.abs(d);
      if (now - last > GAP) { prev = 0; fall = 0; coast = false; held = false; }
      last = now;
      /* four pushes in a row, none larger than the one before and each new size smaller: the fingers are off. A push clearly larger
         than the last one is the hand again */
      if (a > prev * 1.3 + 2) { fall = 0; coast = false; } else if (a < prev) { if (++fall >= 4) coast = true; } else if (a > prev) fall = 0;
      prev = a;
      raw = coast ? d * 0.5 : d; out = coast || held ? 0 : d;
      /* a control that glides, as the dictionary's index does, keeps the tail of the scroll too, at half its weight */
      return glide && !held ? raw : out;
    },
    /* the rest of this scroll counts for nothing, as when it has just carried the user to another level */
    hold() { held = true; last = performance.now(); },
    /* true when no scroll is under way */
    get fresh() { return performance.now() - last > GAP; }
  };
})();
