# KlattSyn

The sound generator behind Pronounce: [klatt-syn](https://github.com/chdh/klatt-syn) 1.0.9 by Christian d'Heureuse, a redevelopment of Dennis Klatt's cascade and parallel formant synthesiser of 1980.

- Licence: MIT. The full text is in [LICENSE.txt](LICENSE.txt).
- Changed here: the two imports from `dsp-collection` at the top of `Klatt.js` are replaced by stand-ins, so the file loads by itself. Automatic gain and `getVocalTractTransferFunctionCoefficients` are not available. Nothing else differs from the package.
