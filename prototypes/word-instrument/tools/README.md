# Word data

`build-lexicon.js` writes `../lexicon-data.js`, the words the prototype reads. Nothing here runs in the page.

## Build

```
npm install
node build-lexicon.js --report
```

`--report` prints one row per word with what each lens received.

## Sources

| Source | What it gives | Where it comes from |
|---|---|---|
| WordNet 3.1 | Word class, senses, examples, synonyms, antonyms, related forms | The `wordnet-db` package, read by `wordnet.js` |
| Wiktionary | Entries WordNet lacks, extra antonyms, the pieces of a word | `sources/wiktionary.json`, made by `wiktionary.js` from Kaikki.org's file for each word |
| Datamuse | The words most often found beside a word | `sources/datamuse.json`: `rel_jjb` for a noun, `rel_jja` for an adjective |
| TeX hyphenation patterns | Where the spelling breaks into syllables | The `hyphen` package, US English |
| eSpeak NG | The sounds of a word and their stress | `sources/espeak.json`, from `synthesize_ipa` in `../vendor/espeak-ng`, voice `en-gb` |

`sources/hand-written.js` is the collection as it was written by hand before this build. Nothing reads it. It is kept to compare against and to fill gaps from.

To add words, fetch each word's file from Kaikki (`https://kaikki.org/dictionary/English/meaning/<first letter>/<first two letters>/<word>.jsonl`) into a folder, then run `KK=<folder>/ node wiktionary.js --all <words>`, add their rows to `datamuse.json` and `espeak.json`, and build.

## What the sources lack

- Antonyms: about half the words have none.
- The meaning of a prefix or suffix: Wiktionary holds it in the affix's own entry, which is not fetched yet.
- Pieces older than English: *contemplate* and *spectacle* came into English whole, so they show as one piece.
- Words beside a verb: Datamuse's neighbours suit nouns and adjectives only.
- Other forms outside the collection: a word can only turn into a word that is also in the collection.

## Credit

- WordNet 3.1, copyright Princeton University. Its licence asks that its notice stays with the data: see `node_modules/wordnet-db/LICENSE`.
- Wiktionary, under CC BY-SA 4.0, extracted by Kaikki.org (Tatu Ylonen, *Wiktextract: Wiktionary as Machine-Readable Structured Data*, LREC 2022). Text taken from Wiktionary stays under that licence.
- The Datamuse API, whose neighbours come from Google Books Ngrams.
- eSpeak NG, GPL-3.0, and the TeX hyphenation patterns.

The open questions about these licences are in tickets #62 and #63.
