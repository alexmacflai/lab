/* Lines the spelling of a word up with its sounds: for each sound, from which letter to which it is written. The
   cheapest way through both wins; letters that are not in the table, silent letters and sounds without a letter
   (the last vowel of prism) cost more. Used by build-lexicon.js to break the spelling where the sounds break. */

/* the letters each sound can be written with */
const G = {
  p: 'p pp', b: 'b bb', t: 't tt ed th d pt bt te', d: 'd dd ed ld', k: 'k c ck ch cc q qu kh x cq que', g: 'g gg gh gu x', f: 'f ff ph gh', v: 'v f ve vv ph', 'θ': 'th', 'ð': 'th',
  s: 's ss c sc ce z st ps se x sw', z: 'z s zz ss x se', 'ʃ': 'sh ti ci si ch ssi s ss sci c ce t xi sch sci', 'ʒ': 'si s g z zi ge ti', h: 'h wh', m: 'm mm mb mn', n: 'n nn kn gn pn mn', 'ŋ': 'ng n nk',
  l: 'l ll', r: 'r rr wr rh rrh', j: 'y i u j', w: 'w u wh o', 'tʃ': 'ch tch t ti c te', 'dʒ': 'j g dg dge d di dj gg ge',
  'æ': 'a ai', 'ɑː': 'a ar ah au al ear er aa e', 'ɒ': 'o a au ou ow ho', 'ɔː': 'o or a au aw ore our oar oor ar augh ough al oa ou war', 'ʌ': 'u o ou oo', 'ʊ': 'u oo ou o', 'uː': 'u oo ou ew ue o ui eu ough oe w', 'ɜː': 'er ir ur ear or our yr err irr eu e urr',
  'ɛ': 'e ea a ai ie ae eo u', 'ɪ': 'i y e a ui u ie ey ai ia o ei', i: 'y i e ey ie ee ay', 'iː': 'e ee ea ie ei i ae y oe ey eo', 'ə': 'a e i o u er or ar our re ou ur ure eur ia io eo ai y ough ea oar iou eou ie oi au oe ue he ah ir ha ei ye eigh yr ier eu', 'əl': 'le al el il ol l ul all ell ile yl ull',
  'eɪ': 'a ai ay ei ea ey eigh e et aigh ae au', 'aɪ': 'i y ie igh ei ye uy eye ai ui eigh', 'ɔɪ': 'oi oy', 'aʊ': 'ou ow ough au', 'əʊ': 'o oa ow oe ough ou ew eau au oo ot', 'eə': 'air are ear a ai er ere ar ayer eir e ae ei ea eyr', 'ʊə': 'ure u our oor ur oo ou', 'iə': 'ear eer ere ier er ir e i ie ia ea io iu eo ee ye ya eu iou eou ei', 'a': 'a', 'aɪə': 'ire yre ir yr ie ia io i y iou aisle iro igher ai'
};
const V = /[aeiouɑɒæɔəɛɜɪʊʌɐᵻ]/;
module.exports = (word, ph) => {
  const w = word.toLowerCase(), memo = new Map();
  const go = (i, k) => {
    const key = i * 99 + k; if (memo.has(key)) return memo.get(key);
    let best = [1e9];
    const take = (cost, n, dk) => { const r = go(i + n, k + dk), c = cost + r[0]; if (c < best[0]) best = [c, n, dk]; };
    if (i === w.length && k === ph.length) best = [0];
    else {
      memo.set(key, best);
      if (i < w.length) take(w[i] === 'e' || w[i] === 'h' ? 1 : 1.5, 1, 0);
      if (k < ph.length) {
        const p = ph[k], opts = (G[p] || '').split(' ');
        for (const o of opts) if (o && w.startsWith(o, i)) take(0.1 / o.length, o.length, 1);
        if (i < w.length) take(V.test(p) === /[aeiouy]/.test(w[i]) ? 2.2 : 5, 1, 1);
        take(/^(ə|j|w)$/.test(p) ? 1.6 : 3, 0, 1);
        /* one letter for two sounds: x, and u for the start of a you */
        if (k + 1 < ph.length) { const two = p + ph[k + 1]; if (w[i] === 'x' && /^(ks|gz|kʃ)$/.test(two) || w[i] === 'u' && /^j(uː|ʊ|ʊə|ə)$/.test(two) || w.startsWith('ew', i) && two === 'juː' || w[i] === 'o' && two === 'wʌ') take(0.1, 1, 2); }
      }
    }
    memo.set(key, best); return best;
  };
  const at = [];
  for (let i = 0, k = 0; i < w.length || k < ph.length;) { const [, n, dk] = go(i, k); if (n === undefined) break; for (let q = 0; q < dk; q++) at.push([i, i + n]); i += n; k += dk; }
  return at;
};
