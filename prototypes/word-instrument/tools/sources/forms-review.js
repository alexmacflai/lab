/* The ring of forms: links between words settled by hand, where the sources tie words that are not forms of each
   other, or miss a tie. Read by families() in build-lexicon.js. */

/* Words that stand apart. Each entry is a set of words that are forms of each other and of nothing else, so
   alligator is no form of ally, and butter and buttery are none of butt. A star stands for any ending. */
const apart = `
  absentminded*; conglob*; store storage; sis sissy; signal*; plan planner planning planned planless; army; generat*; gluten glutin*; grace graceful* graceless* gracious*; gradat*; grade grader gradable grading; secretar*; actual*; airship; alligator*; allotment*; amnest*; antecede*; antedate; anterior*; arch arched
  archly archness; archway; article; automobil*; barren*; barrister; battleship; birthday; bless*; blink*;
  bloodthirst*; blunt*; boatman; bodacious; bombard*; bookman; border*; bounc*; brainpan; brazen*; browman;
  businessman; butter buttery butterish; butterfly; cabinet*; calender*; cameraman; candidate*; candle candela;
  canker*; casual*; celesta; chaff*; chairman*; chamfer; chapiter; chargeman; chees*; churchman; circuit*;
  citizen*; clang*; clash; cleanup; clergyman; clerk*; clump*; coma comatose*; comal; commission*; communicat*;
  compatib*; complect; complexion*; con; congregat*; conscience* conscious*; conscientious*;
  contumel*; corpse; corpulen*; cosmetic*; councilman; countess; covert*; coward*; cowboy; crackpot; craftsman*;
  creed creedal; crewman; cruel*; deadpan; dearth; debauch*; declivity; delicious*; demeanor; desolat*; diam;
  doc; document*; doorman; doorway; doughnut; draughtsman; earthhole; earthnut; elegan*; eligib*; evildoing;
  exculpat*; exigu*; faction* factious*; famish*; fieldsman; firebug; fisherman; flagship; flatter flattery
  flatterer flattering; flow flowing; fluen*; fluid*; fraction*; fractious*; fragment*; frail*;
  freeway; freshman; frogman; fusspot; garnish*; gender*; generic*; glaz*; glint; glisten*; glitter*; gradual*; graduat*; granger; gratif*
  gratitude; gratis; gratuit*; groundnut; haircut; hairdo; hallway; handbag; hap; happen*; hedgehog*; herdsman;
  horseman; huntsman; husbandman; icebox; ideal*; impatien*; improbab*; indecor*; indelica*; indigen*; influen*;
  ingredient; insert*; integer; integrit*; jetty; journeyman; kidnap*; laminat*; landman; leather*; licentious*;
  lightship; lineman; liquor; lit; literal*; litterbug; logistician; loon; loop*; luscious*; lush*; lustrate;
  marquee; marquise; marshland; mediat*; mentum; mil; mission*; model*; moderat*; moneyman; moonlight; moonlit;
  moonshine; mortician; mudcat; musculoskeletal; necktie; newlywed; newsman; nobleman; nonexisten*; noonday;
  nurseryman; oilfish; opera operatic; optim*; output; page pager; pageant*; pageboy; palate palatal
  palatoglossal; partner*; passageway; pathway; peniten*; penur*; pestilen* pestifer*; pettish*; petulan*;
  pianissimo; plantsman; playpen; pole poler; poleman; polesman; pollard; potty;
  predat*; pressman; preteen preteenager; proficien*; property propertied propertyless; prosod*; pufferfish;
  punctual*; purge; quarryman; quiescen*; radio; railwayman; rainbow; rainfall; rainwater; reproach*; riparian;
  robustious; salub*; scatterbrained; scrag; scratch*; scurv*; seafar*; shelter*; side-to-side; sis
  sissy; sister*; skullcap; slice* slicing; slovenl*; someone; somewhat; soothsay*; spaceship; sparse*;
  specimen; spider*; spinster*; squinch; starship; stockman; storag*; streetcar; strew*; stringent*;
  suave; subsidence subsiding; subsidy subsidi*; substitut*; summertime; sunset; suntan; tan tanning; tangen*;
  tempor*; tender*; timorous*; tollman; tortur* torturous*; townsfolk; townsman; tradesman; trafficator;
  trailer; tramcar; treaty; trenchant*; trigger*; trigonometr*; trip tripper; tryout; tutel*; unequal*;
  unfavorab*; universit*; upholster*; vagary; vagran*; valiant*; ventilat*; vocabular*; warship; watchman;
  wayfar*; weekend*; whaleman; whaleship; wildcat; wireman; workingman; workman; wrongdo*
`;

/* Forms the sources do not tie to their word: the word, a colon, then its forms. */
const together = `
  able: abled ably; abominate: abominably; integrate: integrated; parent: parentage; sign: signature; generation: generate generator generative; arm: armament; love: loverlike; acanthoid: acanthous; acaudal: acaudate; accent: accented accenting;
  acidulate: acidulent; acknowledge: acknowledged; acquire: acquired; activate: activating; admire: admired;
  adorn: adorned; aerophilic: aerophilous; afterwards: afterward; agitate: agitated; agonise: agonising; alary:
  alar; alienate: alienated alienee; alloy: alloyed; alter: altered; although: though; aluminium: aluminum;
  amalgamate: amalgamated; amazing: amazed; ambiversion: ambiversive; amend: amended; amorality: amorally;
  anuran: anurous; apodal: apodous; apolitical: apolitically; apply: applied; apteric: apterous; arachnid:
  arachnidian; archaeology: archaeologian; arrange: arranged arranging; arriver: arrival; art: arts; articulate:
  articulated; assemblage: assembly; assert: asserting; assets: asset; assist: assisted; assume: assuming;
  attach: attached; attainable: attained; attenuate: attenuated; aversion: averse; azonic: azonal; back: backed;
  backward: backwards; bake: baked baking; balance: balanced; band: banded; barbate: barbed; base: basal basis;
  bath: bathing; becoming: become; bed: bedded; beldame: beldam; beleaguer: beleaguering; belly: bellied;
  bicyclist: bicycling; bike: biking; blue: blues; body: bodied; bone: bonelet; boom: booming; border: bordered;
  boughless: boughed; bow: bowed; brace: braces; branch: branching; broaden: broadening; bronze: bronzen; brume:
  brumal; brumous: brume; bulb: bulbar; button: buttoned; cachexy: cachexia; calculate: calculary; cancellate:
  cancellated cancellous; cant: canted; captivate: captivated; card: cards; case: casing; cash: cashier; catch:
  catching; ceiling: ceiled; celebrate: celebrated; censor: censored; centralize: centralizing; change: changed;
  charm: charmed; chat: chattily; chick: chicken; choke: choky; choose: choosy; choral: chorale; clarify:
  clarity; classify: classifying; close: closed; clutter: cluttered; code: coding; cognise: cognisable; come:
  coming; commensurate: commensurable; commercialize: commercialized; commission: commissioned; complete:
  completed; compromise: compromising; computerize: computerized; concentrate: concentrated; condition:
  conditions; conduct: conductant; confirm: confirmed; conflict: conflicting; confounded: confounding;
  congratulate: congratulary; connect: connectability; connexion: connexive; conspire: conspirational;
  constitute: constituted; contest: contestant; continue: continuing; control: controlled; convince: convinced;
  cook: cooked; correct: corrected; cosmopolitan: cosmopolite; cover: covered; cow: cows; crinkled: crinkly;
  culture: cultured; cunctation: cunctator; cup: cuppa; curse: curst; curtain: curtained; curve: curved curving;
  damage: damaged; date: datable; debonair: debonaire; decapitate: decapitated; decennium: decennary;
  decentralize: decentralizing; declare: declared; decorate: decorated; dedicate: dedicated; defile: defiled;
  define: definitive; deflate: deflated; defoliate: defoliated; dehance: dehancement; delineate: delineated;
  dematerialise: dematerialize; demilitarise: demilitarize; deprive: deprived; desire: desiring; destroy:
  destroyed; destruction: destructor; detach: detached; detect: detected; devastate: devastating; develop:
  developed; deviser: devising; digging: diggings; dilute: diluted; dine: dining; direct: directory; disable:
  disabling; discipline: disciplined; discompose: discomposed; discontinue: discontinued; disenchant:
  disenchanting; disenfranchise: disenfranchised; disfranchise: disfranchised; disjunction: disjunct
  disjunctive; dislike: disliked; disorganise: disorganised; disorganize: disorganized; disorient: disorienting;
  displease: displeased; dispossess: dispossessed; disproportion: disproportional; disqualify: disqualified
  disqualifying; disregard: disregarding disregardless; disreputable: disrepute; disunify: disunity; disunity:
  disunion; diversify: diversified; document: documented; dodgy: dodging; dominate: dominating; doom: doomed;
  drawer: drawers; driblet: drib; dry: drily; ease: easing; eat: eats; edge: edging; electronic: electronics;
  eliminate: eliminee; enable: enabled enabling; enclose: enclosed; enlighten: enlightening; equip: equipped;
  ern: erne; establish: established; execute: executed; exhausted: exhausting; expand: expanse; explode:
  exploded; exploit: exploited; face: facing; faerie: faery; fag: fagged; fail: failed; fall: falls; fascinate:
  fascinated; fashion: fashioned; fasten: fastened; fine: finable; finish: finished; fire: firing; fledgling:
  fledged; flex: flexor; floor: floored; flush: flushed; force: forced; form: formed; fruit: fruitage fruitlet;
  fund: funds; gene: genic; generalize: generalized; genital: genitalia; geology: geologer; gift: gifted; give:
  giving; glisten: glistening; glove: gloved; goal: goalie; graduate: graduated; ground: grounds; guide:
  guiding; halfly: half; halt: halter; handicap: handicapped; harmonic: harmonics; helmet: helm; heritage:
  heritable; hiddenness: hiddenly; hide: hiding; hike: hiking; hirer: hiring; home: homing homy; hoops: hoop;
  host: hostess; hush: hushing; hymenopteran: hymenopter; hymn: hymnary; hypnotise: hypnotised; hypnotize:
  hypnotized; idle: idly; ignore: ignorize; imbalance: imbalanced; impatient: impatency; imperforate:
  imperforated; impoverish: impoverished; improve: improving; impulsive: impulse; inattentive: inattention;
  include: included; income: incoming; incontestable: incontestible; indiscriminate: indiscriminating;
  individualize: individualized; induce: induced; inert: inertia; inexhaustible: inexhaustibly; inflate:
  inflated; information: informatisation; inhabit: inhabited; inharmonious: inharmony; injure: injured;
  inoperative: inoperant; inpour: inpouring; inquiry: inquirer; inspire: inspired; institutionalise:
  institutionalised; institutionalize: institutionalized; insure: insured; intend: intended; interfere:
  interfering; interpret: interprable; intoxicate: intoxicated; irrelationship: irrelation; jelly: jell;
  judicial: judicatory; jungle: junglesome; label: labeled labelled; late: latish; laureled: laurelled;
  lawmaker: lawmake; layer: layered; lease: lessee lessor; leg: leging; legal: legalistics; lenient: lenify
  lenitive; less: lessen; lessen: lessening; liability: liabilities; licence: licenced; lid: lidded; light:
  lights; like: likable liked liking; line: lined lining; lipide: lipid; list: listed; litter: littered; live:
  livable; localize: localized; lose: loss lost; love: lovable; magnetic: magnetics; maintain: maintained;
  malfunction: malfunctioning; man: manned; manager: manageress; manufacture: manufactured; marble: marbling;
  mastigophoran: mastigophore; match: matched; mate: mated; maze: mazed mazy; mean: meanie means; memorandum:
  memoranda; militarize: militarized; military: militarically; minimum: minimal; minute: minutes; miscount:
  miscounting; mismatch: mismatched; model: modeled; most: more; motivate: motivated; murder: murderess; muscle:
  musculus; nap: napped; near: nearer; need: needs; needlework: needleworker; nonaggression: nonaggressive;
  nonbiologist: nonbiology; noncausal: noncausative; noncollapsable: noncollapsible; noncombinative:
  noncombining; noncommunity: noncommunicable; nonconducting: nonconductive; noncyclic: noncyclical; nonelected:
  nonelective; nonevolutional: nonevolutionary; nonexplorative: nonexploratory; nonhierarchic: nonhierarchical;
  noninstitutional: noninstitutionalized; nonlegal: nonlegalism; nonphysical: nonphysics; nonplused: nonplussed;
  nonreflecting: nonreflective; nonrepresentational: nonrepresentative; nonresident: nonresidential; nonslip:
  nonslippery; nontaster: nontasty; nontelescopic: nontelescoping; nonwoodiness: nonwoody; nose: nosed; notice:
  noticed; nourish: nourished; objective: objectivization; oblige: obliged; obsessive: obsessed; occupy:
  occupied; offend: offended offending; open: opened; oppose: opposed; organ: organs; organize: organized;
  orient: orienting; orientate: orientating; overlook: overlooked overlooking; own: owned owner; package:
  packaged; pad: padded; palingenesis: palingenesia; paper: papers; parent: parented; pattern: patterned; pave:
  paving; pedagogic: pedagog pedagogue; people: peopled; perceive: perceived; percent: percentage; personalize:
  personalized; perusal: perusing; pest: pestis; pipe: piping; pipette: pipet; plan: planned; planation:
  planate; plant: planted; play: playette playlet; practice: practician; praise: praising; prefix: prefixum;
  prejudice: prejudiced; prescribe: prescribed prescript prescriptive; preserve: preserved; press: pressed;
  privilege: privileged; proceed: proceedings; professor: prof; project: projectile; prosody: prosodion;
  prospect: prospective; protagonist: protagonism; protect: protected; prove: proved proven; publicize:
  publicized; publish: published; pulmonary: pulmonic; punish: punished; purpose: purposive; puzzle: puzzled
  puzzling; quench: quenched; race: racing; rage: raging; raid: raiding; raise: raiseable; rake: rakish; rape:
  rapist; rate: rating; raze: razing; realise: realised; recast: recasting; receive: received; recognise:
  recognisance recognised; recognize: recognizance recognized; record: recorded; reduce: reduced; refine:
  refined; refutal: refutable; register: registered; relax: relaxing; remove: removable; report: reported;
  reproduce: reproducer; request: requested; require: required; reread: rereading; rest: rested; restrain:
  restrained; restrict: restricted; return: returning; revise: revised; revive: revived reviving; rib: ribbed;
  rich: riches; rifle: rifling; rise: rising; roll: rolled; room: roomette roomie; sacrifice: sacrificant
  sacrificator; salvation: salvative; save: saved saving; schedule: scheduled; scholia: scholium; script:
  scripted; scruple: scruples; secretary: secretarian; seed: seeded; semiconducting: semiconductive; sense:
  sensed; separate: separated; serpentine: serpent; settle: settled; shade: shaded; share: shared; shave:
  shaven; short: shorts; side: siding; size: sizable sizing; slip: slippage; smear: smearing; smooth: smoothed;
  soft: softie; soil: soiled; solution: solute; soon: sooner; sophisticate: sophisticated; sorb: sorbate; space:
  spaced; sparkler: sparkling; speak: spoken; specialise: specialised; specialize: specialized; specify:
  specified; spectacle: spectacles; spectacles: specs; square: squared; stage: staged; starches: starchless;
  statistics: stats; stem: stemmed; stratify: stratified; struggle: struggling; subsidise: subsidised;
  subsidize: subsidized; subsidy: subsiding; substituend: substituendum; succeed: succeeding; suppress:
  suppressed; syllable: syllabation; table: tablet; talk: talks; tap: tapped; tear: tears; terrify: terrified;
  terror: terribly; thank: thanks; thief: thievery; think: thought; tide: tidal; time: timed timing; tone:
  toned; top: topped; toughen: toughened; toxic: toxant; track: tracked; tract: tractile; train: trained;
  transaction: transactions; treasury: treasure treasurer; trim: trimmed; troop: troops; trope: tropify;
  trouble: troubled; trouser: trousers; true: truism truly; trunks: trunk; tube: tubal tubing; tumor: tumour;
  turn: turned; tutelary: tutelar; unadaptable: unadapted; unalterable: unaltered; unanimity: unanimated;
  unanswerability: unanswered; unappreciative: unappreciated; unarm: unarmed; unarticulate: unarticulated;
  unbalance: unbalanced; unbar: unbarred; unbeaten: unbeatable; unbelt: unbelted; unbolt: unbolted; unbranched:
  unbranching; unchallengeable: unchallenged; unchangeable: unchanged; unclassifiable: unclassified; unclean:
  uncleanable; uncommercial: uncommercialized; uncomparable: uncomparably; uncontrollable: uncontrolled;
  unconvinced: unconvincing; uncover: uncovered uncovering; uncreative: uncreate; uncross: uncrossed; uncut:
  uncuttable; undefinable: undefined; undeserved: undeserve; undesirous: undesiring; undeterminable:
  undetermined; undiscipline: undisciplined; undiscoverable: undiscovered; undomestic: undomesticated; undress:
  undressed undressing; uneconomic: uneconomical; unemployed: unemployable; unexcited: unexcitable; unexciting:
  unexcited; unexplorative: unexplored; unexplored: unexploratory; unexpressible: unexpressed; unfasten:
  unfastened; unfilmable: unfilmed; ungradable: ungraded; unheatable: unheated; unidentifiable: unidentified;
  unify: unifying; unimaginative: unimaginable; unimpressive: unimpressed; unindustrial: unindustrialized;
  uninformative: uninformed; uninhabitable: uninhabited; uninteresting: uninterested; uninvited: uninviting;
  unjustifiable: unjustified; unknowing: unknowable; unlace: unlaced; unlearn: unlearned; unlike: unlikable;
  unlive: unlivable unliveable; unlock: unlockable; unloved: unloving; unman: unmanned; unmelodic: unmelodious;
  unmeritable: unmerited; unmixable: unmixed; unmodifiable: unmodified; unnerve: unnerved; unnoticeable:
  unnoticed; unopposable: unopposed; unorthodox: unorthodoxy; unproportionable: unproportionate; unprotected:
  unprotective; unpublishable: unpublished; unquote: unquotable; unreachable: unreached; unread: unreadable;
  unreal: unrealised unrealized; unreasonable: unreason; unrecognised: unrecognized; unredeemable: unredeemed;
  unregister: unregistered; unregretful: unregretting; unrenewable: unrenewed; unreportable: unreported;
  unrestrained: unrestraint; unrestricted: unrestrictive; unrewarded: unrewarding; unrhythmic: unrhythmical;
  unsalable: unsaleable; unsatisfied: unsatisfying; unseal: unsealed; unseeable: unseeing; unsettle: unsettled;
  unshade: unshaded; unshaved: unshaven; unsighted: unsightly; unsociable: unsocial; unspeaking: unspeakable;
  unsuitable: unsuited; unsupported: unsupportive; unthinking: unthinkable; unthought: unthoughtful; untune:
  untuneful; unveil: unveiled; unverifiable: unverified; unwashable: unwashed; unwearied: unweary; urbanize:
  urbanized; vanquish: vanquished; veg: veggie; veil: veiled; ventilate: ventilated; victimize: victimized;
  vocalization: vocalizing; voice: voiced; volcanic: volcanian; vote: voting; wake: waking; wane:
  waning; waste: wasted; wed: wedded; westwards: westward; whisker: whiskers; whiskey: whisky; wild: wilds;
  wine: winy; wire: wiring; wise: wisdom; woodwork: woodworking; work: works; worst: worse; write: writ written;
  year: years; zone: zoning
`;

/* The ring holds eight words. When a group has more, these leave the rings of the others first. Each keeps a ring
   of its own, with the word it comes from. */
const last = `
  absorbate criminalness criminate extendible extensile liberalness presentness presentist rightish scaleless
  scalic sensed sensuous sociality
`;

const list = s => s.split(';').map(x => x.trim().split(/\s+/)).filter(x => x[0]);
const sets = list(apart).map(set => new RegExp('^(' + set.map(w => w.replace('*', '.*')).join('|') + ')$'));

module.exports = {
  /* the set a word stands in, or -1 */
  setOf: w => sets.findIndex(s => s.test(w)),
  together: list(together).flatMap(([word, ...forms]) => forms.map(f => [word.replace(':', ''), f])),
  last: new Set(last.trim().split(/\s+/))
};
