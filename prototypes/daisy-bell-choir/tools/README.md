# Sound

These scripts write what the prototype plays: `choir.wav`, the whole choir; `solos.wav`, each mouth singing alone; and `song.js`, when each mouth sings and which position it takes. Nothing here runs in the page.

| File | What it does |
|---|---|
| `lead.mjs` | Sings the tune with the Klatt formant voice. eSpeak NG gives the timing and loudness of each sound. |
| `choir.mjs` | Adds the fourteen backing voices, the chords and the echo, and writes the files. |
| `formant.js` | One formant setting for each sound. |
| `esp.mjs` | Reads a word's sounds from eSpeak NG. |

## Build

The scripts use the copies of klatt-syn and eSpeak NG that Word instrument keeps. In an empty folder, put these four files, a copy of `../mouth.js`, a copy of `prototypes/word-instrument/vendor/` and a `package.json` containing `{"type":"module"}`. Then:

```
node choir.mjs
```

The files appear in `page/`. Copy `choir.wav`, `solos.wav` and `song.js` from there into the prototype's folder.
