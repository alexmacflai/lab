# eSpeak NG

The talking program behind Pronounce: [eSpeak NG](https://github.com/espeak-ng/espeak-ng), a formant speech synthesiser, compiled to JavaScript.

- Build: [`@echogarden/espeak-ng-emscripten` 0.3.5](https://github.com/echogarden-project/espeak-ng-emscripten), made from [Echogarden's fork of eSpeak NG](https://github.com/echogarden-project/espeak-ng) (branch `fork`). Both links lead to the source.
- Licence: GPL-3.0. The full text is in [COPYING.txt](COPYING.txt).
- Changed here, on 19 December 2026: the data holds only the English dictionary, the sound tables and the voice variants (880 KB, down from 24 MB), the file list inside `espeak-ng.js` was rewritten to match, and the data is stored as text in `espeak-ng-data.js` so that any static host serves it. Nothing else differs from the package. `repack.py <package folder> <output folder>` repeats the change.
