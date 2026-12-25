/* Turns a list of sounds and their times into instructions for Klatt's formant synthesiser: for every few
   milliseconds, where the resonances of the mouth sit, and how much buzz, breath and hiss there is. The values
   follow the tables in Klatt's paper of 1980, kept simple on purpose: one target per sound, short straight
   glides between them, one flat pitch. That plainness is the character of the voice. */
window.Formant = (() => {
  /* kind, F1 F2 F3 (Hz). Kinds: v vowel, g glide or liquid, n nasal, f hiss, z voiced hiss, s stop, b voiced stop, h breath */
  const T = {
    'i': ['v', 310, 2020, 2960], 'ɪ': ['v', 400, 1800, 2570], 'e': ['v', 480, 1720, 2520], 'ɛ': ['v', 530, 1680, 2500],
    'æ': ['v', 620, 1660, 2430], 'a': ['v', 700, 1300, 2500], 'ɑ': ['v', 700, 1220, 2600], 'ɒ': ['v', 600, 900, 2500],
    'ɔ': ['v', 600, 990, 2570], 'o': ['v', 540, 1100, 2300], 'ʌ': ['v', 620, 1220, 2550], 'ʊ': ['v', 450, 1100, 2350],
    'u': ['v', 350, 1250, 2200], 'ə': ['v', 500, 1400, 2500], 'ɜ': ['v', 470, 1270, 1540],
    'w': ['g', 290, 610, 2150], 'j': ['g', 260, 2070, 3020], 'r': ['g', 310, 1060, 1380], 'l': ['g', 310, 1050, 2880],
    'm': ['n', 480, 1270, 2130], 'n': ['n', 480, 1340, 2470], 'ŋ': ['n', 480, 2000, 2900],
    'f': ['f', 340, 1100, 2080], 'θ': ['f', 320, 1290, 2540], 's': ['f', 320, 1390, 2530], 'ʃ': ['f', 300, 1840, 2750],
    'v': ['z', 220, 1100, 2080], 'ð': ['z', 270, 1290, 2540], 'z': ['z', 240, 1390, 2530], 'ʒ': ['z', 260, 1840, 2750],
    'p': ['s', 400, 1100, 2150], 't': ['s', 400, 1600, 2600], 'k': ['s', 300, 1990, 2850],
    'b': ['b', 200, 1100, 2150], 'd': ['b', 200, 1600, 2600], 'g': ['b', 200, 1990, 2850],
    'h': ['h', 500, 1400, 2500]
  };
  /* where the hiss of each sound sits: the level of the six parallel resonances (dB), and of the path around them */
  const HISS = {
    'f': [[-99, -99, -99, -6, -4, 0], -99], 'v': [[-99, -99, -99, -6, -4, 0], -99],
    'θ': [[-99, -99, -99, -14, -6, 0], -99], 'ð': [[-99, -99, -99, -14, -6, 0], -99],
    's': [[-99, -99, -99, -99, -12, 0], -99], 'z': [[-99, -99, -99, -99, -12, 0], -99],
    'ʃ': [[-99, -99, -8, 0, 0, -8], -99], 'ʒ': [[-99, -99, -8, 0, 0, -8], -99],
    'p': [[-99, -99, -99, -99, -99, -99], -4],
    't': [[-99, -99, -99, -12, -4, 0], -99], 'd': [[-99, -99, -99, -12, -4, 0], -99],
    'k': [[-99, -99, 0, -4, -12, -99], -99], 'g': [[-99, -99, 0, -4, -12, -99], -99]
  };
  const alias = { 'ɹ': 'r', 'ɾ': 't', 'ɐ': 'ʌ', 'ɚ': 'ɜ', 'ɝ': 'ɜ', 'ɡ': 'g', 'ᵻ': 'ɪ', 'x': 'k', 'ʔ': 't' };
  /* a written sound as the one or two plain sounds it is made of: a long vowel is one, a glide or an affricate two */
  function parts(id) {
    const c = [...id.normalize('NFD')].filter(x => !/[ˈˌːˑ.\u0300-\u036f]/.test(x)).map(x => alias[x] || x).filter(x => T[x]);
    return c.length ? c.slice(0, 2) : ['ə'];
  }
  /* A nasal is a low hum that switches on and off at once: the mouth is shut and the sound leaves by the nose.
     The vowel beside it slides towards where the tongue shuts the mouth, not towards the hum itself. Without
     this an n glides like an l. */
  const SHUT = { 'm': [300, 1000, 2200], 'n': [300, 1700, 2600], 'ŋ': [300, 2000, 2500] };
  /* A b is a low hum behind shut lips, with no hiss in it, and then the lips opening: the sound after it starts from
     where shut lips leave the resonances, all of them low, and slides up into place. With hiss in it, it is heard as an f. */
  const LIPS = [220, 850, 2000];
  const STEP = 0.005, PITCH = 96, GLIDE = 0.025, LONG_L = 0.09;
  /* Stress is a step up in pitch, held flat for the whole syllable: none, secondary, primary (Hz) */
  const TONE = [PITCH, 104, 116];
  const frame = (dur, f, o) => ({
    duration: dur, f0: o.tone || PITCH, flutterLevel: 0, openPhaseRatio: 0.7, breathinessDb: -30, tiltDb: o.nasal ? 18 : o.tilt || 0, gainDb: 0, agcRmsLevel: 0,
    nasalFormantFreq: o.nasal ? 270 : NaN, nasalFormantBw: 100, nasalAntiformantFreq: o.nasal ? 450 : NaN, nasalAntiformantBw: 100,
    oralFormantFreq: [f[0], f[1], f[2], 3300, 4500, 6000], oralFormantBw: o.nasal ? [100, 300, 300, 400, 400, 500] : [60, 90, 150, 250, 250, 500],
    cascadeEnabled: true, cascadeVoicingDb: o.voice ?? -99, cascadeAspirationDb: o.breath ?? -99, cascadeAspirationMod: 0,
    parallelEnabled: o.hiss != null, parallelVoicingDb: -99, parallelAspirationDb: -99, parallelAspirationMod: 0,
    fricationDb: o.hiss ?? -99, fricationMod: 0, parallelBypassDb: o.around ?? -99, nasalFormantDb: NaN, oralFormantDb: o.bands || [0, -8, -15, -19, -30, -35]
  });
  /* marks: [{ id, t }] with t in seconds; end: where the last sound stops. Returns the frames for the synthesiser. */
  function frames(marks, end) {
    /* first split every written sound into plain ones, each with its own stretch of time */
    const seg = [];
    /* a stressed vowel lifts itself and the consonants that lead into it */
    const tone = marks.map(m => m.id.includes('ˈ') ? 2 : m.id.includes('ˌ') ? 1 : 0), vowel = m => T[parts(m.id)[0]][0] === 'v';
    for (let i = marks.length - 1; i > 0; i--) if (tone[i] && !vowel(marks[i - 1])) tone[i - 1] = tone[i];
    marks.forEach((m, i) => {
      const stop = i + 1 < marks.length ? marks[i + 1].t : end, p = parts(m.id), each = (stop - m.t) / p.length;
      p.forEach((x, k) => seg.push({ p: x, a: m.t + each * k, b: m.t + each * (k + 1), tone: TONE[tone[i]], open: m.open }));
    });
    /* An l that closes a syllable, as in belt or fall, is given only a few hundredths of a second by the reading,
       less than the slide into it, so it is not heard. It takes time from the vowel before it, up to half of it. */
    seg.forEach((s, i) => {
      const before = seg[i - 1], after = seg[i + 1];
      if (s.p !== 'l' || !before || T[before.p][0] !== 'v' || (after && T[after.p][0] === 'v')) return;
      const a = Math.max(before.a + (before.b - before.a) / 2, s.b - LONG_L);
      if (a < s.a) before.b = s.a = a;
    });
    const out = [];
    for (let t = 0; t < end - 1e-6; t += STEP) {
      const i = Math.max(0, seg.findIndex(s => t < s.b)), s = seg[i < 0 ? seg.length - 1 : i], [kind, ...f] = T[s.p];
      /* near a boundary the resonances slide towards the neighbour's, in a straight line */
      let form = f;
      const nb = t - s.a < GLIDE ? seg[i - 1] : s.b - t < GLIDE ? seg[i + 1] : null;
      if (nb && kind !== 'n' && !(nb.open && nb === seg[i - 1])) {
        const g = SHUT[nb.p] || T[nb.p].slice(1), near = t - s.a < GLIDE ? (t - s.a) / GLIDE : (s.b - t) / GLIDE, w = 0.5 + near / 2;
        form = f.map((v, k) => v * w + g[k] * (1 - w));
      }
      const into = (t - s.a) / (s.b - s.a), [bands, around] = HISS[s.p] || [];
      let o;
      if (kind === 'v') o = { voice: 0 };
      else if (kind === 'g') o = { voice: -4 };
      else if (kind === 'n') o = { voice: -6, nasal: true };
      else if (s.p === 'b') {
        const after = T[seg[i + 1] ? seg[i + 1].p : 'ə'], w = s.open && t >= s.open ? (t - s.open) / (s.b - s.open) : -1;
        if (w < 0) o = { voice: 0, tilt: 30 };
        else { form = LIPS.map((v, k) => v + (after[k + 1] - v) * w); o = { voice: 0 }; }
      }
      else if (kind === 'h') o = { breath: -23 };
      else if (kind === 'f') o = { hiss: { 's': 22, 'ʃ': 15, 'f': 12, 'θ': 12 }[s.p], bands, around };
      /* a v is mostly the buzz of the voice with a little hiss on top: with more hiss than buzz it is heard as an f */
      else if (kind === 'z') o = { voice: s.p === 'v' ? -3 : -8, hiss: { 'z': 14, 'ʒ': 8, 'v': -4, 'ð': 4 }[s.p], bands, around };
      /* a stop is its burst from start to end; match() below carves the silence before it and the burst itself */
      else o = { hiss: s.p === 'p' ? -10 : 'td'.includes(s.p) ? 18 : 12, bands, around, voice: kind === 'b' ? -12 : undefined };
      o.tone = s.tone;
      out.push(frame(STEP, form, o));
    }
    return out;
  }
  /* The British reading ends designer on the same open vowel as banana, and that is what is heard: "na", not "ner".
     A last vowel written with an r, as in designer, centre or cornered, takes the sound of nurse instead. */
  const WITH_R = /[aeiouy]r(e|es|s|ed|ly)?$|[^aeiouy]res?$/;
  function endings(marks, text) {
    /* the two vowels at the end of drier and copier, but not the one of fire and beer */
    const er = m => m.id === 'ə' || m.id === 'iə' || (/aɪə$/.test(m.id) && /[iy]ers?$/i.test(text));
    if (!WITH_R.test(text.toLowerCase())) return marks;
    const vowel = m => T[parts(m.id)[0]][0] === 'v', ly = /ly$/i.test(text) ? marks.length - 1 : marks.length;
    const last = marks.findLastIndex((m, i) => i < ly && vowel(m));
    return marks.map((m, i) => i === last && er(m) ? { ...m, id: m.id.replace('ə', 'ɚ') } : m);
  }
  /* The reading gives the two vowels of dialect or audience as one sound, and so do fire and fear. They are told apart
     here, each with its share of the time, so the first is not all that is heard. Where they are two syllables, as in
     dialect, the stress is on the first alone. */
  function apart(marks, end, text) {
    return marks.flatMap((m, i) => {
      const x = m.id.match(/^([ˈˌ]?)(aɪ|i)([əɚ])$/);
      if (!x) return [m];
      const stop = i + 1 < marks.length ? marks[i + 1].t : end, two = x[2] === 'aɪ' && /[iy][aeou]/i.test(text);
      return [{ ...m, id: x[1] + x[2] }, { ...m, id: (two ? '' : x[1]) + x[3], t: m.t + (stop - m.t) * (x[2] === 'aɪ' ? 0.6 : 0.5) }];
    });
  }
  /* The reading reports the end of a nasal late: its mouth opens into the vowel well before the time it gives. Left
     so, the swell of the vowel is laid over the hum, and designer ends in "luh". The opening is where the sound above
     the hum rises most steeply, within the second part of the nasal; the vowel is moved to start there.
     A b opens before its time is up in the same way. Its place is kept, and the moment it opens is noted. */
  function settle(marks, ref, refHz) {
    const HUM = 1000, RISE = 0.006, MS = 0.001;
    /* what lies above the hum, by taking a slow average away twice */
    let high = ref;
    for (let n = 0; n < 2; n++) { let low = 0; const c = 1 - Math.exp(-2 * Math.PI * HUM / refHz); high = high.map(v => v - (low += c * (v - low))); }
    /* over one beat of the reading's voice, so that the beats themselves do not count as rises */
    const half = refHz * 0.0055, loud = t => {
      let sum = 0;
      for (let i = Math.max(0, Math.round(t * refHz - half)); i < Math.min(high.length, t * refHz + half); i++) sum += high[i] * high[i];
      return Math.log(sum + 1e-7);
    };
    const steepest = (a, b) => {
      let best = 0, at = b;
      for (let t = a + (b - a) * 0.35; t < b; t += MS) { const up = loud(t + RISE) - loud(t - RISE); if (up > best) { best = up; at = t; } }
      return at;
    };
    return marks.map((m, i) => {
      const before = marks[i - 1];
      if (parts(m.id)[0] === 'b') return { ...m, open: steepest(m.t, i + 1 < marks.length ? marks[i + 1].t : ref.length / refHz) };
      if (!before || T[parts(m.id)[0]][0] !== 'v' || T[parts(before.id)[0]][0] !== 'n') return m;
      return { ...m, t: steepest(before.t, m.t) };
    });
  }
  /* Gives the synthesiser's sound the loudness of a reference reading, moment by moment: where the reference is
     silent this goes silent, where it bursts this bursts. The tone stays the synthesiser's. Loudness is read over
     WIN seconds, a little more than one beat of the voice's pitch, so the buzz itself is left alone. */
  const WIN = 0.012, HOP = 0.004;
  function level(x, hz) {
    const hop = Math.round(HOP * hz), half = Math.round(WIN * hz / 2), out = [];
    for (let c = 0; c < x.length; c += hop) {
      let sum = 0, n = 0;
      for (let i = Math.max(0, c - half); i < Math.min(x.length, c + half); i++) { sum += x[i] * x[i]; n++; }
      out.push(Math.sqrt(sum / (n || 1)));
    }
    return out;
  }
  function match(wave, hz, ref, refHz) {
    const mine = level(wave, hz), theirs = level(ref, refHz), top = Math.max(...theirs) || 1, hop = Math.round(HOP * hz);
    const gain = mine.map((m, i) => { const want = (theirs[i] || 0) / top; return want < 0.01 ? 0 : Math.min(40, want / (m + 1e-4)); });
    const out = new Float32Array(wave.length);
    for (let i = 0; i < wave.length; i++) {
      const k = Math.min(gain.length - 1, Math.floor(i / hop)), f = (i % hop) / hop;
      out[i] = wave[i] * (gain[k] * (1 - f) + (gain[Math.min(gain.length - 1, k + 1)]) * f);
    }
    return out;
  }
  /* Takes the stretch from a to b (seconds) straight from the reference reading, at the loudness match() works to,
     with a few milliseconds of crossfade at each end. For a sound the synthesiser cannot make convincingly. */
  function borrow(wave, hz, ref, refHz, a, b) {
    const top = Math.max(...level(ref, refHz)) || 1, A = Math.round(a * hz), B = Math.min(wave.length, Math.round(b * hz)), fade = Math.round(0.003 * hz);
    for (let i = A; i < B; i++) {
      const at = i * refHz / hz, k = Math.floor(at), f = at - k, v = ((ref[k] || 0) * (1 - f) + (ref[k + 1] || 0) * f) / top;
      const w = Math.min(1, (i - A) / fade, (B - 1 - i) / fade);
      wave[i] = wave[i] * (1 - w) + v * w;
    }
    return wave;
  }
  /* the sounds to borrow: a k that opens onto a vowel. Made by the synthesiser it is a held hiss, and reads as ch */
  const borrowed = (marks, i) => parts(marks[i].id)[0] === 'k' && i + 1 < marks.length && T[parts(marks[i + 1].id)[0]][0] === 'v';
  return { frames, parts, endings, apart, settle, match, level, borrow, borrowed };
})();
