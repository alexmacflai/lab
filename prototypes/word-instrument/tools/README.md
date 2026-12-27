# Word data

`build-lexicon.js` writes what the prototype reads: `../lexicon-index.js`, the list of words, and `../data/`, the words themselves in alphabetical sections of 200 (`words-000.js` onwards) and the words that share each piece (`pieces-000.js` onwards). Nothing here runs in the page.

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
| Wiktionary | Entries WordNet lacks, extra antonyms, the pieces of a word, the senses of prefixes and suffixes | `sources/wiktionary.json`, made by `wiktionary.js` from Kaikki.org's file for each word; `sources/affixes.json`, made by `affixes.js` |
| Datamuse | The words most often found beside a word | `sources/datamuse.json`: `rel_jjb` for a noun, `rel_jja` for an adjective |
| TeX hyphenation patterns | Where the spelling breaks into syllables, where they agree with the sounds | The `hyphen` package, US English |
| eSpeak NG | The sounds of a word and their stress | `sources/espeak.json`, from `synthesize_ipa` in `../vendor/espeak-ng`, voice `en-gb` |

`sources/hand-written.js` is the collection as it was written by hand before this build. Nothing reads it. It is kept to compare against and to fill gaps from.

`sources/define-review.js` holds example sentences written by hand, for 347 words whose sources have none. The build uses one only while WordNet and Wiktionary give that word no example. For a few words it also replaces a broken example, names the word class to show, as *zany* is shown as an adjective, and names the meaning that comes first, as *neophyte* is a beginner before it is a plant.

`align.js` lines the letters of a word up with its sounds. A break from the hyphenation patterns or Wiktionary is used only where each part holds the letters of its own vowel; otherwise the spelling breaks where the sounds do. eSpeak gives the two vowels of *dialect* or *audience* as one sound, and the build makes them two syllables.

`sources/pronounce-review.js` holds syllable breaks set by hand, and a spelling for the voice to read where English rules get a borrowed word wrong: *umwelt* is read as *oomvelt*. About 9,900 words still have no example.

## Which words

`sources/wiktionary.json` names the words: whatever it holds is built. They are:

- The core WordNet list (`https://wordnetcode.princeton.edu/standoff-files/core-wordnet.txt`): 5,000 meanings of 3,563 words. Each line names a meaning by its sense key, and the word before `%` in that key is the frequent word. The word in the second brackets is the head of the meaning's synonym set and is not always the same word.
- The 31 words of the first collection.
- Their other forms: words that WordNet links to them as derived or related, followed up to three steps, and words Wiktionary lists as derived or related that are the word with a common prefix or suffix, such as *respectful* or *rerun*. A form must be in WordNet and in Kaikki.
- Words that Compare needs: for each word, enough of its listed synonyms and antonyms to reach three synonyms and two antonyms that the dictionary holds, where the sources list that many. Single words only. The fewest additions that do it were picked, most shared first. This was done twice. The second time only words that WordNet knows were added, 2,068 of them, which left out about 650 rare ones such as *apopemptic*.
- Words that Transform needs: forms that bring a word to three other forms, taken from WordNet's derivation links and Wiktionary's related and derived words when they are in WordNet and are the same stem under another suffix. A form of a missing word class comes first. This was done twice too: the second time for the 2,068 words of Compare's second round, which added 658 forms.

- Words asked for one by one: *zany*, *sardonic*, *neophyte*, *untoward* and *umwelt*, with the forms Wiktionary lists for them, 13 words in all. These forms need not be in WordNet. Wiktionary keeps *umwelt* under *Umwelt*, so its file was fetched under that name and read as the lower-case word.

Each prefix and suffix the words use has its own entry, in `../data/affixes.json`, with its senses. These entries are not in the dictionary's index. A piece's meaning is, in order: the meaning the word's own Wiktionary entry gives it; the sense that entry names, as *agent noun* for the *-er* of *runner*; for a suffix, the sense that makes the word's class; for a prefix on a word of the same class, the sense that names that class, as *in-* means *not* in *inactive*; otherwise the first sense. To refresh them, run `node build-lexicon.js --affixes` to list the affixes, fetch each one's Kaikki file into a folder as `<affix>.jsonl` (`-er` is at `https://kaikki.org/dictionary/English/meaning/-/-e/-er.jsonl`), and run `KK=<folder>/ node affixes.js <affixes>`.

Pieces come from the word's first origin in Wiktionary, so *butter* is not *butt* + *-er*. Where Wiktionary names none, as for *disadvantage*, the build tries a known prefix or suffix on another word and keeps it only when a source ties the two: Wiktionary lists the word as derived from the other and the word has one origin, or WordNet links them, as opposites for a prefix and as derived for a suffix, from a sense in common use. Only prefixes English still builds with are tried, such as *dis-*, *un-* and *re-*.

eSpeak reads a word with a hyphen, such as *X-ray*, with a space in its place, so that each part gets its own sounds.

To add words, fetch each word's file from Kaikki (`https://kaikki.org/dictionary/English/meaning/<first letter>/<first two letters>/<word>.jsonl`) into a folder, then run `KK=<folder>/ node wiktionary.js --all <words>`, add their rows to `datamuse.json` and `espeak.json`, and build.

## Compare

Compare lists only words the dictionary holds, so every word shown can be opened. After the sources are read, the build adds what they imply and do not say:

- Hand-written words from `sources/compare-review.js`, for about 1,700 words the sources gave no synonym or no opposite. A word with no real opposite, such as *cat*, stays empty on that side.
- A word and the same word behind *un* or *non*, and behind *in* or *dis* for adjectives and adverbs: *able* and *unable*. Words where the prefix means something else, such as *invaluable*, are named in the review file and skipped.
- The other direction: when *happy* lists *sad*, *sad* lists *happy*.
- The plain *-ly* adverb and *-ness* noun of an adjective take after it: *bravely* is near *courageously* because *brave* is near *courageous*.

Words added this way stand a little further off than the ones a source lists. 706 words still have no synonym and about 9,300 no opposite; most of those are things, people and technical words.

## What the sources lack

- Antonyms: about four words in ten have none after the steps under Compare, most of them words with no real opposite.
- The right sense of a prefix or suffix: Wiktionary names it for some words only. For the rest the build takes the sense that makes the word's class, as *-ly* makes adverbs, or the first sense, which can be wrong.
- Words the rules leave whole: about 3,200 of the 22,456 stay one piece, nearly all of them simple words (*cat*, *run*). Three rules split the others when no source does, each with a veto list in `sources/dissect-review.js`: a hand table of words written out in full (*contemplate* is *con* + *templ* + *ate*, *spectacle* is *spect* + *acle*, and *islander* is no longer *is* + *land* + *er*); English endings and prefixes (*-ing*, *-ed*, *-ise*, *-ist*, *-ness*, *-able*, *un-*, *non-* and a few more) on a word the dictionary holds, as in *capitalist*; and Latin prefixes, roots and endings, from the roots in `build-lexicon.js` and a second list in the review file, as in *permanent* (*per* + *man* + *ent*).
- Words beside a verb: Datamuse's neighbours suit nouns and adjectives only.
- What sort of noun a form is: the ring of forms adds *person*, *act*, *quality* and the like to a noun's label, from the WordNet file its first meaning is kept in. Some sorts are too broad to help and are left out, so some nouns show only *Noun*.
- Words that came whole from Latin: *design* was never put together in English, so Wiktionary gives it no English pieces. The build splits such a word when its Latin ancestor, which Wiktionary names, starts with a Latin prefix the word still starts with, and either Wiktionary states the two Latin parts or what follows is one of about a hundred Latin roots listed in `build-lexicon.js`. So *design* is *de* and *sign*, and *decorate*, from Latin *decus*, stays whole. The meanings are the ones Wiktionary states for that word, or else the list's.
- What a piece means: the common prefixes and suffixes have a meaning of a few words written by hand in `build-lexicon.js`, by the class of word they make where that matters. The rest use Wiktionary's sense cut to its first clause. A root that is a word shows that word's short meaning, or the words WordNet lists beside it when the meaning is long. A meaning that is still long stops at its first comma, *or*, *that* or preposition after the opening words, so *able* in *ableism* reads "having the necessary means". No piece meaning is longer than 34 characters.
- Hand review of the pieces: `sources/dissect-review.js` holds the meanings written by hand. `fill` gives a meaning to a piece the sources left blank, `fix` replaces one they got wrong, and each is keyed by the piece or by `word:piece`. The build applies it last, so a refreshed source does not undo it.
- Words split and roots explained by hand: `sources/dissect-pieces.js` holds about 2,400 words that the rules left whole, written as their pieces (`ab[brevi=short]ate.d`), and `sources/dissect-roots.js` holds about 2,100 root meanings that replace a wrong or unclear sense, such as *smith* read as a statesman of that name. Where a file and `dissect-review.js` name the same word or root, `dissect-review.js` wins.
- Relatives that are not forms: a compound such as *necktie* or *bedroom* is left out of the forms of *neck* and *bed*, and a word's origin only ties it to its stem when the ending is one English still adds freely, as in *absorbing*, or the stem's own Wiktionary entry lists the word. So *designation* is not a form of *design*. Words the sources tie too loosely, such as *treaty* to *treat* or *alligator* to *ally*, are kept apart by hand in `sources/forms-review.js`. WordNet ties words through any sense, however rare: *liver* goes with *live* because it can also mean someone who lives in a place. The rings were read by eye for such ties, the plain *-ly* and *-ness* words only in part. Words that share a spelling or an old origin but not a meaning, such as *kit* and *kitten* or *import* and *important*, are parted in the same file.
- A word's forms when its links chain too far: links join *common* to *commune* and *commune* to *communicate*, which would give 28 forms. A group of more than eight is taken apart. Each word is tied to the shorter word it is made from by one suffix, and a word shows the word it is made from and the words made from it: *national* shows *nation*, *nationally* and *nationalise*. Compounds such as *airport* drop out of the forms of *air*. No ring holds more than eight: in a longer one the words named under `last` in `sources/forms-review.js` go first, then an *-ize* spelling beside its *-ise* twin, then the longest. A word left out still has a ring of its own.
- Forms that neither WordNet nor Wiktionary ties to a word: about 750 are added by hand under `together` in `sources/forms-review.js`, such as *wisdom* for *wise*. About 3,800 words still have no other form. *Unhappy* is not a form of *happy*: a form shares the start of the word, and opposites belong to Compare.

## Credit

- WordNet 3.1, copyright Princeton University. Its licence asks that its notice stays with the data: see [WordNet.txt](../licences/WordNet.txt).
- Wiktionary, under CC BY-SA 4.0, extracted by Kaikki.org (Tatu Ylonen, *Wiktextract: Wiktionary as Machine-Readable Structured Data*, LREC 2022). Text taken from Wiktionary stays under that licence.
- The Datamuse API, whose neighbours come from Google Books Ngrams.
- eSpeak NG, GPL-3.0, and the TeX hyphenation patterns.

The word data as a whole is under CC BY-SA 4.0: see [LICENSE.md](../LICENSE.md).
