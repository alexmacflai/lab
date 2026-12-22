/* Pronounce, reviewed by hand. Read by build-lexicon.js.
   syl: where the spelling of a word breaks into syllables, for a word the build breaks badly.
   say: a spelling for the voice to read in place of the word, for a borrowed word English spelling rules get
   wrong, as the German w of umwelt is said as a v. The row for the word in espeak.json is made from this spelling. */
module.exports = {
  syl: { "neophytic": "ne|o|phyt|ic", "sardonically": "sar|don|ic|ally", "neophytism": "ne|o|phy|ti|sm" },
  say: { "umwelt": "oomvelt" },
};
