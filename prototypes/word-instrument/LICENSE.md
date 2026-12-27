# Licence

Word instrument is by Alex Cruz, © 2026. This file covers this folder only, not the rest of the lab.

| What | Licence |
|---|---|
| Source code | [GNU General Public License, version 3](licences/GPL-3.0.txt) |
| Design and original content | [CC BY-SA 4.0](licences/CC-BY-SA-4.0.txt) |
| Word data: `lexicon-index.js`, `data/` and `tools/sources/` | [CC BY-SA 4.0](licences/CC-BY-SA-4.0.txt), with the sources below |
| `vendor/espeak-ng/` | [GPL-3.0](vendor/espeak-ng/COPYING.txt), by the eSpeak NG authors |
| `vendor/klatt-syn/` | [MIT](vendor/klatt-syn/LICENSE.txt), © 2019 Christian d'Heureuse |

The code is under the GPL because the page runs eSpeak NG, which is.

## Sources of the word data

The data was selected, shortened, combined and in places corrected by hand from these sources. [tools/README.md](tools/README.md) says what came from where.

- **WordNet 3.1**, © Princeton University. Its [licence and disclaimer](licences/WordNet.txt) must stay with every copy of the data, changed or not. The WordNet 3.1 package carries the 3.0 text.
- **[Wiktionary](https://en.wiktionary.org)**, by its contributors, under CC BY-SA 4.0. It was extracted by [Kaikki.org](https://kaikki.org): Tatu Ylonen, *Wiktextract: Wiktionary as Machine-Readable Structured Data*, LREC 2022. The history of each word's page on Wiktionary names its authors.
- **[Datamuse API](https://www.datamuse.com/api/)**, for the words found beside a word, from Google Books Ngrams. It publishes no licence for its results and asks to be acknowledged.
- **[TeX hyphenation patterns](https://github.com/hyphenation/tex-hyphen)** for US English, © 1990, 2004, 2005 Gerard D.C. Kuiken, read through the `hyphen` package. Only the resulting breaks are here, not the patterns.
- **[eSpeak NG](https://github.com/espeak-ng/espeak-ng)**, for the sounds and stress.
