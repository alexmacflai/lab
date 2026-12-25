/* The hundred words, most common first. Each line holds, between bars:
     the word cut into its pieces, + where the stem parts from the rest and - where the stem itself parts;
     what each piece means, in order;
     the syllables;
     the sounds of each syllable;
     similar words;
     opposite words.
   Syllables, sounds, meanings and related words come from Word instrument's dictionary, which is built from
   WordNet 3.1 (copyright Princeton University), Wiktionary through Kaikki.org (CC BY-SA 4.0), eSpeak NG and the
   TeX hyphenation patterns. The pieces and their meanings were then corrected by hand for this map. */
const LINES = `
real+ly|actual;in this way|real.ly|ˈriə lɪ|truly,genuinely|
go+ing|to move;the act of|go.ing|ˈgəʊ ɪŋ|departure|coming
n+ever|not;at any time|nev.er|ˈnɛ və||sometimes,forever
litt+le|small;tending to be|lit.tle|ˈlɪ təl|small,slight|big,large
some+one|not a named one;a single person|some.one|ˈsʌm wɒn|somebody,person|
a+way|on;a path|a.way|ə ˈweɪ|off|home
dif-fer+ent|apart;to carry;being so|dif.ferent|ˈdɪ frənt|unlike,varied|same,similar
how+ever|in what way;at any time|how.ev.er|haʊ ˈɛ və|still,yet|
gett+ing|to obtain;the act of|get.ting|ˈgɛ tɪŋ|acquiring|
govern+ment|to rule;the act or its result|gov.ern.ment|ˈgʌ vən mənt|administration,politics|anarchy
look+ing|to use the eyes;the act of|look.ing|ˈlʊ kɪŋ|search|
busi+ness|occupied;the state of being|busi.ness|ˈbɪz nəs|enterprise,commerce|
no+thing|not any;an object|noth.ing|ˈnʌ θɪŋ|zero,nil|substance
mak+ing|to create;the act of|mak.ing|ˈmeɪ kɪŋ|production|
sup+port|from below;to carry|sup.port|sə ˈpɔːt|help,aid|oppose
mus+ic|a muse;pertaining to|mu.sic|ˈmjuː zɪk|melody,sound|cacophony
be+lieve|thoroughly;to hold dear|be.lieve|bɪ ˈliːv|think,trust|doubt
nat-ion+al|born;the act or its result;relating to|na.tion.al|ˈnæ ʃə nəl|domestic|international
lat+er|slow, late;more|lat.er|ˈleɪ tə|afterwards|earlier
part+y|a share;a body of people|par.ty|ˈpɑː ti|company|
gener+al|birth, kind;relating to|gen.er.al|ˈdʒɛ nə rəl|common,broad|specific,particular
try+ing|to test;doing|try.ing|ˈtraɪ ɪŋ|difficult,stressful|easy
unit+ed|a single thing;having been|u.nit.ed|juː ˈnaɪ tɪd|joint,combined|divided
follow+ing|to come after;doing|fol.low.ing|ˈfɒ ləʊ ɪŋ|next|leading
to+gether|towards;to assemble|to.geth.er|tə ˈgɛ ðə|jointly|alone
may+be|is possible;to exist|may.be|ˈmeɪ biː|perhaps,possibly|
pre-sid+ent|before;to sit;one who|pres.i.dent|ˈprɛ zɪ dənt|chairman|
work+ing|effort;doing|work.ing|ˈwɜː kɪŋ|running,practical|broken
im-port+ant|in;to carry;being so|im.por.tant|ɪm ˈpɔː tənt|significant,essential|trivial
in-form+ation|into;shape;the act or its result|in.for.ma.tion|ˌɪn fə ˈmeɪ ʃən|knowledge|
be+come|about;to arrive|be.come|bɪ ˈkʌm|turn,get|remain
com+ing|to move here;the act of|com.ing|ˈkʌ mɪŋ|arrival|going
of+fice|work;to do|of.fice|ˈɒ fɪs|bureau,role|
al+most|all;the greatest part|al.most|ˈɔːl məʊst|nearly,practically|
re+search|again;to look for|re.search|rɪ ˈsɜːtʃ|investigation|
tak+ing|to grasp;the act of|tak.ing|ˈteɪ kɪŋ||giving
uni-vers+ity|one;to turn;the state of being|u.ni.ver.si.ty|ˌjuː nɪ ˈvɜː sɪ ti|college,academy|
prett+y|cunning, a trick;full of|pret.ty|ˈprɪ ti|beautiful,cute|ugly
re+member|again;mindful|re.mem.ber|rɪ ˈmɛm bə|recall|forget
play+ing|to take part in games;the act of|play.ing|ˈpleɪ ɪŋ|performing|
prob-ab+ly|to test;able to be;in this way|prob.a.bly|ˈprɒ bə bli|likely|
say+ing|to put in words;the act of|say.ing|ˈseɪ ɪŋ|expression|
under+stand|among;to stand|un.der.stand|ˌʌn də ˈstænd|see,interpret|misunderstand
inter+nat-ion+al|between;born;the act or its result;relating to|in.ter.na.tion.al|ˌɪn tə ˈnæ ʃə nəl|global,outside|national
want+ed|to wish for;having been|want.ed|ˈwɒn tɪd|welcome|unwanted
happ+y|chance, luck;full of|hap.py|ˈhæ pi|glad,cheerful|sad
quest+ion|to seek;the act or its result|ques.tion|ˈkwɛs tʃən|ask|answer
com-mun+ity|together;duty, service;the state of being|com.mu.ni.ty|kə ˈmjuː nɪ ti|people|
morn+ing|dawn;the time of|morn.ing|ˈmɔː nɪŋ|dawn|evening
re+port|back;to carry|re.port|rɪ ˈpɔːt|announce,describe|
develop+ment|to unfold;the act or its result|de.vel.op.ment|dɪ ˈvɛ ləp mənt|growth,process|
al+though|all;however|al.though|ɔːl ˈðəʊ|albeit|
build+ing|to construct;the act or its result|build.ing|ˈbɪl dɪŋ|construction|destruction
eas+y|comfort;full of|ea.sy|ˈiː zi|simple,effortless|difficult
polit-ic+al|citizen;pertaining to;relating to|po.lit.i.cal|pə ˈlɪ tɪ kəl|governmental|
talk+ing|to speak;the act of|talk.ing|ˈtɔː kɪŋ|conversation|
ac-cord+ing|towards;heart;doing|ac.cord.ing|ə ˈkɔː dɪŋ||discordant
a-vail+able|to;to be of use;able to|a.vai.la.ble|ə ˈveɪ lə bəl|accessible|unavailable
e-ducat+ion|out;to lead;the act or its result|ed.u.ca.tion|ˌɛ dʒuː ˈkeɪ ʃən|training,teaching|
some-time+s|a certain;a period;forms an adverb|some.times|ˈsʌm taɪmz|occasionally|never
col+lege|together;to choose|col.lege|ˈkɒ lɪdʒ|university,school|
ex-peri+ence|out;to try;the state or act of|ex.pe.ri.ence|ɛk ˈspiə rɪ əns|feel,undergo|inexperience
pro+gram|before;something written|pro.gram|ˈprəʊ græm|plan,show|
bab+y|a small child;a small or dear one|ba.by|ˈbeɪ bi|infant,child|
pro+cess|forward;to go|pro.cess|ˈprəʊ sɛs|action,development|
act+ion|to do;the act or its result|ac.tion|ˈæk ʃən|deed,activity|inaction
out+side|beyond;an edge|out.side|aʊt ˈsaɪd|external|inside
think+ing|to reason;the act of|think.ing|ˈθɪŋ kɪŋ|thought|
runn+ing|to go fast on foot;the act of|run.ning|ˈrʌ nɪŋ|working|
beauti+ful|good looks;full of|beau.ti.ful|ˈbjuː ti fəl|pretty,graceful|ugly
pro+ject|forward;to throw|pro.ject|ˈprɒ dʒɛkt|plan,design|
especial+ly|of a special kind;in this way|es.pe.cial.ly|ɪ ˈspɛ ʃəl i|particularly|generally
in+clude|in;to shut|in.clude|ɪŋ ˈkluːd||exclude
posit+ion|to put;the act or its result|po.si.tion|pə ˈzɪ ʃən|place,location|
like+ly|similar;in the manner of|like.ly|ˈlaɪ kli|probable,probably|unlikely
per+fect|through, fully;to do|per.fect|ˈpɜː fɛkt|flawless|flawed
person+al|a human being;relating to|per.son.al|ˈpɜː sə nəl|private,individual|impersonal
se-cur+ity|without;care;the state of being|se.cu.ri.ty|sɪ ˈkjʊə rɪ ti|safety,protection|danger
happ+en|chance;to come to|hap.pen|ˈhæ pən|materialise|
in+side|within;an edge|in.side|ɪn ˈsaɪd|interior|outside
play+er|to take part in games;one who|play.er|ˈpleɪ ə|participant,musician|
priv+ate|apart, one's own;being so|pri.vate|ˈpraɪ vət|personal|public
re+turn|back;to rotate|re.turn|rɪ ˈtɜːn|go,give|
e+vent|out;to come|e.vent|ɪ ˈvɛnt|happening,result|
need+ed|to require;having been|need.ed|ˈniː dɪd|necessary,required|unnecessary
pre+sent|before;being|pres.ent|ˈprɛ zənt||absent
re+sult|back;to leap|re.sult|rɪ ˈzʌlt|consequence,event|cause
sorr+y|sore, pained;full of|sor.ry|ˈsɒ ri|regretful,apologetic|
train+ing|to teach;the act of|train.ing|ˈtreɪ nɪŋ|education,preparation|
de+sign|out;to mark|de.sign|dɪ ˈzaɪn|project,pattern|
final+ly|last;in this way|fi.nal.ly|ˈfaɪ nəl i|eventually,ultimately|initially
al+one|all;one, single|a.lone|ə ˈləʊn|solitary,lonely|together
aver+age|damage, loss;the sharing of|ave.rage|ˈæv rɪdʒ|ordinary,mean|extraordinary
long+er|of great length;more|lon.ger|ˈlɒŋ gə||
origin+al|a beginning;relating to|o.rig.i.nal|ə ˈrɪ dʒɪ nəl|first,initial|copy
per-form+ance|through, fully;to provide;the state or act of|per.for.mance|pə ˈfɔː məns|show,execution|
re-ceiv+ed|back;to take;having been|re.ceived|rɪ ˈsiːvd|accepted,standard|
di-rect+or|apart;to guide;one who|di.rec.tor|daɪ ˈrɛk tə|manager,conductor|
ex-act+ly|out;to drive;in this way|ex.act.ly|ɛg ˈzækt li|precisely,accurately|approximately
giv+ing|to hand over;the act of|giv.ing|ˈgɪ vɪŋ|sharing|taking
`;

/* where each run of a cut word begins and ends */
function runs(parts) {
  let a = 0;
  return parts.map(p => { const r = { a, b: a + p.length }; a = r.b; return r; });
}
const list = s => s ? s.split(',') : [];

/* The steps a word goes through: whole, stem, morphemes, syllables, letters. A step that would cut the word
   exactly as the one before it is left out. */
function steps(text, stem, morphemes, syllables) {
  const all = [['word', [{ a: 0, b: text.length }]], ['stem', stem], ['morphemes', morphemes], ['syllables', syllables], ['letters', runs([...text])]];
  const cut = r => r.map(x => x.a).join();
  return all.filter(([, r], i) => !i || cut(r) !== cut(all[i - 1][1])).map(([name, parts]) => ({ name, parts }));
}

export const WORDS = LINES.trim().split('\n').map(line => {
  const [cut, means, syl, ipa, similar, opposite] = line.split('|');
  const text = cut.replace(/[+-]/g, ''), gloss = means.split(';'), said = ipa.split(' ');
  const morphemes = runs(cut.split(/[+-]/)).map((r, i) => ({ ...r, note: gloss[i] }));
  const syllables = runs(syl.split('.')).map((r, i) => ({ ...r, note: said[i] }));
  const stem = runs(cut.split('+').map(p => p.replace(/-/g, '')));
  return { text, morphemes, syllables, steps: steps(text, stem, morphemes, syllables), similar: list(similar), opposite: list(opposite) };
});
