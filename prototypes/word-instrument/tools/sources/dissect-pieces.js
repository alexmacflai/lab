/* Dissect: pieces written out by hand for words the sources and the rules of build-lexicon.js leave whole.
   Each entry spells its word. What is in brackets is a root; what stands before the first root is a prefix, and what
   follows the last one is suffixes, with a full stop between two of them. So ab[brevi=short]ate.d is ab, brevi, ate, d.
   A root's meaning follows an equals sign. It holds from there on for that spelling, until another is given. A root
   with none has the meaning the build finds for it, as it does for any other word.
   A prefix has the Latin or Greek sense under `prefixes`; one marked ! means not. A suffix has the meaning
   build-lexicon.js gives it, or else the one under `suffixes`. */
const prefixes = {
  'a ad ac af ag al an ap ar as at': 'to, towards', 'ab abs': 'away', 'com con col cor co': 'together, with', 'de': 'down, away', 'dis di dif': 'apart',
  'e ex ef': 'out', 'in im en em': 'in, into', 'ob oc of op o os': 'against, towards', 'per': 'through', 'pre': 'before', 'pro pur': 'forward', 're red': 'back, again',
  'sub suc suf sug sup su': 'under', 'sur super': 'over, above', 'se': 'apart', 'trans tres': 'across', 'ante anti': 'before', 'ant': 'against', 'inter intel': 'between', 'circum': 'around',
  'extra': 'outside', 'extro': 'outwards', 'es': 'out', 'bene': 'well', 'male mal': 'badly', 'ambi amb amphi': 'both', 'ana': 'up, back', 'apo': 'away from', 'cata': 'down', 'dia': 'through',
  'epi ep': 'upon', 'hypo': 'under', 'hyper': 'over', 'met': 'change', 'para par': 'beside', 'peri': 'around', 'syn sym sy': 'together', 'pan': 'all', 'bi': 'two', 'tri': 'three', 'tele': 'far',
  'eu ev': 'well', 'homo': 'same', 'hetero': 'different', 'mono mon': 'one', 'auto': 'self', 'over': 'above, too much', 'under': 'below', 'mis': 'wrongly, badly', 'be': 'thoroughly, to make',
  'non ne neg': 'not', 'pros': 'towards', 'neo': 'new', 'post': 'after', 'quadru': 'four', 'pseudo': 'false', 'contro contra contr cont': 'against', 'ec': 'out', 'prod': 'forward', 'sum': 'under'
};
const suffixes = {
  /* endings that only make the word what it is */
  ...Object.fromEntries('e a ia is us on um ium as os la rum icon es ago eau illa ella enza agne ey ue ice ce ure ela ude und ol od oon gy sy ody osy esty edy iny any io il o eon ot iment oy ius iour eum anda'.split(' ').map(s => [s, 'a noun ending'])),
  ...Object.fromEntries('ane ete te ute ern erious itous eel une ain ose'.split(' ').map(s => [s, 'an adjective ending'])),
  'd ied': 'having been', 'ated ized': 'having been made', 'fied efied': 'made', 'it at ut ul ur': 'to make, made', 'iz': 'to make, to become', 'ulate iate uate': 'to make, to do',
  'ulent olent': 'full of', 'ulence ulency olence': 'the state of being full of', 'id escent ob': 'being, living', 'men ma m se sis osis ze': 'the act or its result', 'enda end and': 'to be done',
  'itious tious arious': 'coming from, relating to', 'uous ulous orious': 'full of, tending to', 'eur iste ator ter n': 'one who, that which', 'fer': 'to carry', 'et': 'a small one', 'ix': 'a thing, a woman who',
  'cle icle ule cul icul usc ula': 'a small one', 'acle acles acul ac': 'a thing, a means', 'arium oir uary iary': 'a place for, one who', 'ior': 'more', 'est': 'most', 'eme': 'most, a unit',
  'atus ury ature ture iture ament': 'the act or its result', 'eal atical areous ular acular ural orial enary iform iac ital tal ite tine ime ign aire ean monial ale': 'relating to', 'our': 'a state, a quality',
  'ologic ological ologian': 'of the study of', 'ologist': 'one who studies', 'acious': 'tending to', 'acity': 'the quality of being', 'ity osity uity eity ety': 'the quality of being', 'ib abil bil': 'able to be', 'ble': 'able to be, able to', 'ility ies ities': 'the quality of being',
  'fic': 'making', 'ific': 'making', 'acy tude itud': 'the state of being', 'ience iency': 'the state or act of', 'ient nt': 'doing', 'ician': 'one who works with', 'ast': 'one who', 'asm': 'a state', 'mony': 'a state', 'tive': 'tending to',
  'ique': 'relating to, a skill', 'istics tics': 'the study of', 'isan izan ner der': 'one who, that which', 'zen': 'one who lives in', 'line': 'a thing made from', 'rine': 'the act or its result', 'iculum': 'a course', 'ide': 'a compound', 'ad': 'a group of', 'bund': 'about to',
  'icip': 'to take', 'esc': 'to become', 'cum': 'a small amount', 'bie': 'one who is', 'imen': 'a thing, a means', 'ace': 'a thing made of', 'me': 'a thing, a result', 'ense': 'the state or act of', 'in': 'having, making', 'ibus': 'with, by', 'le': 'a thing, a means'
};
const pieces = `
a[bandon=control] ab[bat=father]ial ab[brevi=short]ate.d ab[lat=carried]ive ab[neg=to deny]ate ab[ol=to grow]ish ab[omin=an omen]ate a[bridge=short]
[absent][minded=having a mind] ab[und=a wave]ant [academ=Plato's school]e [academ]ia [academ]y ac[company] ac[compl=to fill]ish ac[count=to reckon] ac[credit=to believe]ed
[acet=vinegar]ify [acet]um a![chromat=colour]ism a![chromat]ize [acid]ulate [acid]ulent ac[knowledge] ac[quaint=known] [acu=sharp]ity [acu]men [acumin=sharp]ate
ad[dict=to say]ed ad[dit=to give]ion ad[dit]ive ad[dress=straight] ad[her=to stick]ence ad[ministr=to serve]ate a[droit=right] ad[ulter=to corrupt]ant ad[umbr=shadow]ate
[advan=from before]ce [advant=from before]age ad[vent=to come]itious ad[vice=seen] a![dynam=power]ic [aer=air]ob.ic [aesthet=to perceive]e [aestiv=summer]al af[fair=to do]
af[fili=a son]ate.d af[front=the forehead]ed [after]ward [ag=to act]ency [ag]enda ag[greg=a flock]ation [agit=to drive]ate [agit]ation [agr=a field]arian
[agri=a field][culture=tending] a![human] [air][drome=a running course] [alchem=turning metals]ic [alchem]ical [alchem]ize [alchem]y a![lexi=words][thym=feeling]ic
[alien=belonging to another]ation [ali=a wing][form=shape] [ali=to feed]ment [ali]ment.al [alkal=soda ash]i [alkal]ise al[levi=light]ant al[luvi=to wash]ation
[altru=other people]ism [altru]ist [altru]ist.ic.ally [amat=to love]eur a[maz=to stun]ed amb[ig=to drive]uous ambi[vers=to turn]ive a[men=to lead]ability
a![ment=the mind]ia [amic=a friend]able a![mnes=memory]ia a![mnes]ty a[mount=a hill] amphi[bi=life]an amphi[bi]ous [ampl=large]ification [amput=to cut off]ate [amput]ee
ana[bol=to throw]ic ana[bol]ism an![aer]ob.ic ana[log=word, proportion]ic ana[log]y ana[ly=to loosen]se ana[lys=to loosen]is ana[lys]t ana[lyt=to loosen]ic ana[lyt]ical
ana[ly]ze ana[stroph=to turn]e [anci=before]ent [andro=man][gyn=woman]e [angu=a snake]ine [angul=a corner]ar [angul]ate [anim=breath, life]al [anim]ate
[ankl=the ankle]et.s [anni=year][vers]ary [annul=a ring]ar an![onym=name]ity [anser=a goose]ine ant[acid] ant[agon=struggle, contest]ise ant[agon]ism ant[agon]ist
ante[pend=to hang]ium [anter=before]ior anti[cip=to take]ant anti[cip]ate anti[dote=given] anti[nomi=law]an anti[pathet=to feel]ic anti[path=to feel]y [antiqu=old]e
an![ur=a tail]an [anxi=troubled]ous a![path]y a![phyll=a leaf]ous a![planat=wandering]ic apo[log=word, speech]et.ic apo[log]ise apo[stas=to stand]y apo[stat=to stand]e
apo[thec=to store]ary ap[par=to prepare]atus ap[par=to appear]ency ap[par=to appear]ent ap[parit=to appear]ion ap[peal=to drive] ap[pease=peace] ap[pell=to call]ant
ap[pell]ate ap[pell]ation ap[pell]ative ap[pend]ix ap[pet=to seek]is.ing ap[pet]iz.ing ap[plause=to clap] ap[prehens=to seize]ive ap[prise=to learn] ap[proach=near]
ap[propri=one's own]ate a![pter=a wing]ic a![pter]ous [aqu=water]arium [aqu]at.ics [aqu]eous [ar=to plough]able [arachn=a spider]id.ian [arbitr=a judge]ary [arbitr]ate
[arbor=a tree]aceous [arbor]eal [arbor]eous [arbor]escent [archae=ancient]ologian [archae]ologic [archae]ological [archae]ologist [archa=ancient]ize [arche=ancient]ologic
[arche]ological [arche]ologist [arche]ology [archi=chief][tect=a builder]ure [ardu=steep]ous [aren=sand]aceous [arm=weapons]ament [arm]ing [arm]our.ed ar[range=a row]
ar[rest=to stop] ar![rhythm]ic ar[riv=the shore]iste [arte=skill][fact=made] [arte][fact]ual [arthro=a joint][pod=foot]an [articul=a joint]ary [articul]ate
[arti=skill][fact=made] [arti][fact]ual [arti][fic=to make]e [arti][fic]er [arti][fic]ial [artio=even][dactyl=a finger, a toe] [artio][dactyl]ous [artis=skill]an
[artist]ic.ally [artist]ry a[scend=to climb] as[certain] [ascet=to train]ic a[spect=to look]ual [asper=rough]ity as[set=enough]s as[size=to sit] as[soci=a companion]able
as[soci]ability as[sure] a[ston=thunder]ied a[ston]ish.ed a[ston]ish.ing a[stound=thunder]ing [astro=star][nom=law, order]ic [astut=cunning]e a![syl=a right of seizure]um
a![tarac=disturbed]tic [atav=an ancestor]ist a![the=a god]ism [athl=a contest]et.e [atroc=cruel]ious [atroc]ity at[tain=to touch]ed at[tent=to stretch]ive
[attitud=posture, stance]in.ise at[torn=to turn]ey at[tract=to pull]or a![typ=a kind]ic [auct=to increase]ion [aud=to dare]acious [aud]acity [aud=to hear]ib.ility
[audi=to hear]ence [audi]t.ory [auri=the ear]cle [auri]cul.ate [auri]cul.at.ed [auster=harsh, dry]e [authent=one's own master]ic [authent]ic.ate [auth=to make grow]or
[auth]or.ity [auth]or.ized auto[mat=thinking, moving]ic auto[mat]ise auto[mat]on auto[nom]ous [avar=to crave]ice [avar]ic.ious a[ven=to come]ue a[verse=turned] a[vers]ion
a[vers]ive [axiom]atical [ball][game] [ball][player] [bank=a money bench][rupt=broken] [barr=a bar]el [barr]ier [barr]ist.er [basidio=a small base][mycet=a fungus]e
[battle][field] [battle][wagon] [beauti=pleasing looks]fy [beaut=pleasing looks]y be[fuddl=to confuse]ed be[gott=to get]en be[havi=to hold oneself]our be[hold=to keep]en
be[lat=late]ed be[lief=dear, trusted] [belli=war][cos=full of]e [belli][ger=to carry on]ency [belli][ger]ent be[long]ing.s bene[fact=to do]or bene[fic=to do]e
bene[fic]ence bene[fic]ent bene[fic]ial bene[fic]iary bene[fit=done] bene[vol=to wish]ence bene[vol]ent be[numb]ed be[queath=to say] be[seech=to seek]ing
be[sieg=a siege]ing [biblio=book][thec=a store] bi[cycl=a wheel]ing [bin=two by two]ary [bio][graph]ic [bio][graph]y [bi=twice][scuit=cooked] [black][out]
[blat=to babble]ancy [blood][curdl=to clot]ing [blue]ish [bobby][sock] [book][keep]ing [bore=the north wind]al [bore]as [box][car]s [brace=the arms]s [brack=a support]et
[break][down] [breech]ed [bride][well=a spring] [buff=to puff up]oon [bureau][crat=rule]ic.ally [burgo=a town][master] [buy][out] [cachect=in bad condition]ic
[cachex=bad condition]ia [cachex]y [cadav=to fall]er [calc=lime]areous [calcul=a pebble]ary [calcul]ate [calcul]ous [calcul]us [cale=to be warm][faci=to make]ent
[calend=first day of the month]ar [call=hard skin]ous [call]us [calor=heat]ie [calor]ific [cancell=a lattice]ate [cancell]ated [cancell]ous [cand=to shine]ela [cand]id
[candi=sugar]ed [candl=to shine]e [cand]or [cap=to hold]acity [capri=a goat, a whim]ce [capt=the head]ain [carbur=carbon]ise [carbur]ize [cardin=a hinge]al [caress]ing
[carni=flesh][vor=to devour]e [carpent=a cart]er [carpent]ry [carri=to bear]age [carry][out] [cast][away] [castig=to correct]ate cata[bol]ic cata[bol]ism cata[log]er
cata[pult=to hurl] [categor=a class]ise [categor]y [cath=down][edr=a seat]a [cath][edr]al [cath=wholly][ol=whole]ic [caud=a tail]ate [caust=to burn]ic [cauter=to burn]ize
[caut=to take care]ion [cec=blind]ity [ceil=an overhead surface]ed [celebr=much visited]ate [celebr]ity [celer=swift]ity [celest=the sky]a [celest]ial
[cell=a small room]ar [cell=a small room]ular [cens=to judge]or [cens]ure [cens]us [cent=a hundred]enary [cent][enn=year]ial [cent]ury [ceram=pottery]ic [cert=sure]ain
[certi=sure]fic.ate [certi]fic.ation [certi]fy [certi]tude [champ=a field]agne [champ]ion [charac=to engrave]ter [charac]ter.istic.ally [charism=a gift, grace]a
[charit=dear]able [charit]y [charn=flesh]el [chart=paper]aceous [chauvin=Nicolas Chauvin]ism [chauvin]ist [chem=alchemy]ic [chem]ist [chimer=a monster]ical
[chor=a dance, singing]al [chor]ic [chor]us [circ=a ring]le [circu=around][it=gone] [circul=a ring]ate [circul]at.ory circum[stanti=to stand]ate [citi=a city]fied
[citi]zen [city]fied [clair=clear][voy=to see]ance [clair][voy]ant [clam=to shout]ant [clam]or [clar=clear]ification [class]ic.s [classi=a rank]fic.ation
[classi]fic.at.ory [claus=to shut]e [clav=a key]ier [clav=a nail]us [claw][back] [clean]se [clean][up] [clem=mild]ency [clem]ent [cler=an allotted share]gy [cler]ic
[cler]ic.al [clin=a bed]ic [cloak]ed [cloistr=closed]al co[alit=to grow]ion [cod=a system of laws]ification co[effici=to bring about]ent co[ev=an age]al.s
[cogit=to think]ate [cog][wheel] [cold][heart]ed col[labor=work]at.or col[laps=to slip]e [coll=the neck]ar col[leg=chosen]iate col[loqu=to speak]y [colon=a settler]y
com[bin=two by two]at.orial com[bust=to burn] com[bust]ib.ility [come]ly com[ment=the mind] com[merce=goods] com[mode=a measure] com[mun=duty, shared]e com[mun]ic.ate
com[pact=fastened] com[pan=bread]y com[paris=equal]on com[petit=to seek]or com[petit]ory com[plic=to fold]acy com[pon=to put]ent com[prehens]ib.ility com[prehens]ible
com[prehens]ive con[cave=hollow] con[ceal=to hide] con[cert=to settle] con[cord=heart]at con[dens=thick]e con[di=to put]ment con[dit=to say]ion con[dit]ion.s
con[duit=to lead] con[feder=a treaty]acy con[fid=to trust]ent.ial con[found=to pour]ed con[fut=to beat back]e con[geal=to freeze] con[gel=to freeze]ation con[glob=a ball]e
con[glomer=a ball]ate con[gratul=pleasing]ary con[gru=to agree]ent con[gru]ity con[gru]ous con[junct=to join] con[junct]ion con[junct]ive con[nex=to bind]ion
con[niv=to shut the eyes]ing con[not=to mark]ative con[not]e con[sanguin=blood]e con[sens=to feel]us con[sider=the stars] con[sider]ate con[spirat=to breathe]ory
con[st=to stand]ancy con[straint=drawn tight] con[tag=to touch]ion con[tag]ious con[tamin=to touch]ate con[tempor=time]an.eity con[tempt=to scorn]ib.ility con[tempt]uous
con[tent=held] con[tinu=to hold]e contr[ary=facing] contra[st=to stand] cont[rol=a register] contro[vers]y con[veni=to come]ence con[veni]ent con[vert]ib.ility
con[vex=carried] con[vey=the road] co[occur] [cop=to join]ul.ate [cori=leather]aceous [corni=a horn][ger=to bear]ous [coron=a crown]ate [corpor=body]al [corpor]ate
[corps=body]e [corp=body]ulence [corp]ulency [corp]ulent cor[ros=to gnaw]ion cor[ros]ive [cort=bark, rind]ical [corusc=to flash]ant [corusc]ate [cosmo][pol=city]ite
[counter=against][feit=made] [counter][mand=to order] [cour=the heart]age [covet=to desire]ous [coward=one who shows the tail]ice [creat]e [cred]it [cred]ulous
[crimin=an offence]al [crimin]ate [cripp=to creep]ling [cris=to judge]is [crit=to judge]ic [crit]ique [cross][road]s [cruci=a cross]al [cruci]fer [crypt=hidden]ic
[crypto=hidden][graph]ic.al [crypto][graph]y [culmin=the top]ate [culp=blame]ability [culp]able [cultiv=to till]able [cultiv]ate [cunct=to delay]ation [cunct]at.or
[cupr=copper]ic [cupr]ous [curr=to run]ency [curr]ent [curr]iculum [curv=bent]ature [cust=a guard]ody [cut=skin]icle [cut][out] [cybern=to steer]ate
[dat=to set a time]able de[activ=lively]ate [dead][line] [deal]ing.s de[bark=a ship] de[bat=to beat]e de[bilit=weak]at.ing de[ceit=taken] [dec=ten][enn=year]ary
[dec=fitting]ent de[cid=to fall]uous de[clens=to lean]ion de[collet=a collar]e [decor=grace]ous [decor]um de[crease=to grow] de[cre=to grow]ment de[crepit=to creak]
[decuss=a ten, an X]ate de[dic=to proclaim]ate de[face] de[feas=to undo]ible de[feat=done] de[fec=dregs]ate de[feder=a treaty]al.ize de[fence=to strike] de[fend=to strike]
de[fense=struck] de[fer=to bring]ent.ial de[fici=to do]ent de[ficit=lacking] de[fin=limit]ite de[foli=leaf]ated de[fray=to spend] de[funct=to perform] de[gree=a step]
de[gust=to taste]at.or de[human]ise de[lect=to entice]ability de[leg=to send]acy [delet=to destroy]erious de[lic=to entice]ate de[luge=to wash] de[mean=to lead]or
de[mobil=able to move]ise [demon]iac de[monstr=to show]able de[monstr]ate de[mytho=a story]log.ise de[not=to mark]e de[odour]ant de[pict=to paint] de[pil=hair]ate
de[ploy=to fold] de[pose] de[put=to reckon]y de[relict=left behind] de[scend=to climb] de[scent=to climb] de[spair=hope] de[sper=hope]ate de[stin=to stand]ed
de[stit=to stand]ute de[struct]ib.ility de[terior=lower]ate de[termin=an end]ate de[vast=empty]ate de[velop=to wrap] de[vi=the way]ance de[vi]ant de[vi]ate de[vi]ous
de[vital=of life]ise de[vote=a vow] de[vout=a vow] [dextr=the right hand]al dia[bol=to throw]ic dia[gno=to know]se dia[gnos=to know]is dia[gnost=to know]ic dia[gram]
dia[gramm=to write]atic dia[gramm]at.ical dia[lect=to speak]ic dia[metr=measure]al dia[metr]ic dia[metr]ic.al dia[phan=to show]ous [dicho=in two][tom=to cut]ize
[dicho][tom]y [dict]um [die][hard] di[electr=amber]ic [diet]et.ical dif[fer]ent.iate [digit=a finger]ate [digit]al.is [dign=worthy]ify [dign]ity di[lig=to choose]ence
di[lu=to wash]ent di[mens=to measure]ion di[minut=to lessen]ion [diplom=a folded paper]acy [diplom]at [dis=apart][array] dis[aster=a star] [discip=to learn]le [discip]line
[disco=a record][thequ=a store]e dis[creet=separated] dis[figure] dis[function] dis[guise=manner] dis[junct]ion dis[junct]ive dis[orient=the east]ate dis[parag=rank]e
dis[place] dis[pose] dis[semin=seed]ate dis[sens]us dis[son=sound]ant dis[suade=to urge] dis[suas=to urge]ion dis[suas]ive [dist=to stand apart]al dis[temper=to mix]
dis[tinct=to mark off] dis[tinct]ive di[strait=pulled] di[vest=clothing] di[vest]iture [div=a god]ine [doc=to teach]ile [doct=to teach]or [doct]or.ate [doct]rine
[docu=to teach]ment [dom=a house]ain [domest=the home]ic [domicil=a home]iate [domin=a master]ant [domin]ate [domin]eer.ing [domin]ion [door][keep]er [dorm=to sleep]ancy
[dorm]ant [dors=the back]um [dramat=a play, drama]ic.ally [dramat]ise [dramat]ize [drast=to act]ic [drast]ic.ally [draw]er.s [dubi=doubt]ous [du=two][plic=to fold]ability
[du][plic]able [du][plic]ate [dynam]ic e[bulli=to boil]ent ec[centr=the middle]ic ec[lect=to choose]ic ec[stas=to stand]y [ed=to eat]ible [edi=a building][fic]ation
[edi][fic]e [edi][fy=to make]ing e[duc=to lead]ate ef[fect=to do]uate ef[femin=a woman]ate ef[fic=to do]acy ef[fici]ent [egal=equal]it.arian [egal]ity [ego]t.ist
e[jacul=to throw]ate e[labor]ate [elast=to drive]ic e[lat=carried]ed [electr=amber]ic [electr]on e[lev=to raise]ate e[lic=to entice]it e[lig=to choose]ib.ility e[lig]ible
e[limin=a threshold]ate e[limin]ee e[loqu]ence e[loqu]ent e[lus=to play]ive e[man=hand][cip]ate e[mascul=male]ate em[bank] em[bark] em[bay]ment e[merg=to dip]e e[merg]ent
e[mers=to dip]ion e[migr=to move home]ant e[migr]ate e[migr]e e[min=to jut out]ence e[min]ent [emot=feeling][icon] em[path]etic em[phas=to show]is em[phat=to show]ic
[empir=experience]ic em[ploy=to fold] em[power] en[cephal=the head]on en[chant=to sing] en[counter=against] en[cumbr=a hindrance]ance en[dur=to last]e en[erg=work]y
en[force] en[gross=large] en[hance=high] e[norm=a rule]ous en[sure] [enter=between][prise=taken] [enter][tain=to hold] en[thrall=a slave]ing en[thusi=a god within]asm
en[thusi]ast en[thusi]ast.ic en[tice=a firebrand] en[title] [entr=to go in]ance [entr]ant e[numer]able ep[exeget=to explain]ic ep[hemer=a day]al epi[cen=common]e
ep[is=into][od=a way]e [equ]ator [equestr=a horse]ian [equi=equal][libr=a balance]ate [equi][libr]ium [equit=fair]able [equi][val=to be worth]ence [equi][voc=to call]ate
[ergo=work][nom]ic e[ros]ion e[ros]ive [err]atic [err]at.um [err]on.eous [escal=a ladder]ate es[cape=a cloak] [eso=to carry][phag=to eat]us [eso=within]ter.ic
[esuri=to be hungry]ence [esuri]ent [especi=a kind]al [ess=to be]ence [ess]ent.ial [estim=to value]ate [estiv=summer]al [estiv]ate [estrang=foreign]ed [etern=lasting]al
[etern]ity [ethere=the upper air]al [eth=character, custom]ics [ethn=a people]ic [ethn]ic.al [etym=true]on eu[phon]ous [Europ=the continent]e eu[ther=a beast]ian
e[vacu=empty]ate e[valu=to be worth]ate ev[angel=a messenger]ise e[vapor=steam]ate e[vas]ion e[vas]ive e[vid=to see]ent e[vit=to avoid]able ex[chequer=a chessboard]
ex[cre=to separate]ment ex[cret=to separate]a ex[culp]ate ex[ecr=sacred]able ex[empt=taken] ex[erc=to restrain]ise ex[haust=to draw up]ive ex[ig=to weigh, to drive]ency
ex[ig]ent ex[ig]uity ex[ig]uous ex[ist=to stand]ent.ial ex[orc=an oath]ise ex[orc]ism ex[orc]ize [exo=outside]ter.ic [exo]tic ex[panse=spread] ex[pans=to spread]ible
ex[pans]ive ex[ped=foot]it.ed ex[ped]it.ious ex[pendit=to pay]ure ex[peri=to try]ent.ial ex[peri]ment ex[planat=level, plain]ory ex[plicit=folded] ex[plode=to clap]
ex[ploit=to fold] ex[plos=to clap]ion ex[plos]ive ex[quisit=sought]e ex[tens]ile ex[tens]or ex[tent=stretched] [exter=outside]ior [extern=outside]al ex[tinct=to quench]
ex[tinct]ion [extran=outside]eous extra[ordin=order]ary extra[vag=to wander]ant extra[vers]ion extra[vert] extra[vert]ed [extr=outside]eme extro[vers]ive
ex[uber=fruitful]ant [fabl=a story]ed [fabric]ate [fac=to do]ile [facil=easy]it.ate [fac=to make][simile=alike] [fact=to make]or [facult=ability]y [fantas=to show]y
[fasci=a bundle]cle [fasci]cul.ation [fasci]cul.us [fascin=a spell]ate [fatig=to tire]ue [favour]ite [favor]ite [fec=fruitful]und [feder=a treaty]al [feder]ate [feel]ing.s
[felicit=happy]ate [felicit]y [fel=a cat]ine [fem=a woman]ale [femin=a woman]ine [fert=to bear]ile [fert]il.is.er [fest=a feast]al [fibr=a thread]osity
[ficti=to shape]tious [fiduci=trust]ary [field][hand] [figur]ative [fil=a son]ial [filtr=a filter]ation [finance]s [financ=money matters]ier [fin]ish [fin]ite
[fire][drake=a dragon] [fisti=the fist][cuff]s [fix]ture [flacc=limp]id [flagell=a whip]ant [flagell]ate [flagell]um [flamb=a flame]oy.ant [flamm=a flame]able
[flamm]ability [flatt=even, level]en.ed [flat=a blowing]ulence [flat]ulency [flat]ulent [flex]or [flor]id [flour=a flower]ish [fluctu=a wave]ate [foli]age [foli]ate
[foli]um [food][stuff] [forest]ry [form]er [formid=dread]able [formid]ability [form]ula [form]ular.ize [fortun=luck]e [foss=dug]il [fragr=to smell sweet]ance [fragr]ant
[frang=to break]ible [fratern=a brother]al [fratern]ise [fratern]ity [fratern]ize [frenzi=madness]ed [frequ=crowded]ent [frequ]ence [frict=to rub]ion [frig=cold]id
[frigor=cold]ific [frug=fruit]al [frustr=in vain]ate [frutic=a shrub]ose [frutic]ul.ose [fug]itive [ful][fil=to fill] [ful][fill] [fulmin=lightning]ate [fumig=smoke]ant
[fumig]ate [funct=to perform]ion [funer=a burial]al [funer]ary [funer]eal [fung=a mushroom]us [furn=to supply]ish [furn]iture [galact=milk]ic [galax=milk]y
[galvan=Luigi Galvani]ic [galvan]ise [galvan]ism [galvan]ize [garn=to fit out]ish [garrul=talkative]ity [gaso=vapour]line [gear][shift] [gen=birth]ital [gen]ital.ia
[gen]ital.s [gen]ius [gent=of good birth]eel [gent]il.ity [gent]le [genu=native]ine [geo][graph]y [geo][metr]id [germ=sprouted from]ane [gesticul=a gesture]ate
[gigant=a giant]ism [glac=ice]ial [glaci=ice]ate [glaci]er [glaz=glass]ed [gloom]ing [glutin=glue]osity [gnos=to know]is [gnost=to know]ic [gossip][monger]ing
[gourm=fine food]and [graci=favour]ous [grad=a step]ate [grad]at.ory [grad]ual [gradu=a step]ate [gramm=a letter]ar [gramm]atic [gramm]at.ical [grand]ee [graph]eme
[graph]ics [graph]ite [grati=pleasing]fic.ation [grat]is [grati]tude [gratu=pleasing]itous [gratu]ity [gratul=to wish joy]at.ory [gravit=weight]ate [greg=a flock]arious
[groc=wholesale]er [grown][up] [grudg]ing [guarant=a pledge]ee [guarant]y [guerr=war]illa [gutt=the throat]ural [habit]at [habitu=a custom]ate [hapt=to touch]ic
[hard][bound=tied] [harmon=agreement]ical [harmon]ics [harmon]ise [harmon]y [harpsi=a harp][chord=a string] [head][quarter]s [hebdom=seven]ad [hell][hole]
[hemo=blood][rrhag=to burst]e [here=to choose]tic [hermaphrodit=Hermes and Aphrodite]e [hesit=to stick]ance [hesit]ant [hesit]ate hetero[dox] hetero[dox]y
hetero[gene=kind]ity hetero[gene]ous [hibern=winter]al [hibern]ate [hier=holy][arch=to rule] [hier][arch]y [hier]atic [hilari=cheerful]ous [hinder]ance [hirsut=hairy]e
[histor=inquiry]y [hold][up] [homil=a sermon]et.ic [homil]y homo[gene]ous homo[gen]ise homo[log]ic homo[log]ize homo[log]ous
[honorific=giving honour]abil.itud.in.it.at.ibus [hor=an hour]ary [horizon]tal [horo=an hour][log=to tell]e [horr=to shudder]ible [horr]id [horr]or
[horti=a garden][culture=tending] [hospit=a guest]able [hospit]al [hospit]al.ity [host=an enemy]ile [host]il.it.ies [hum=earth, man]an [hum]ane [human]it.ies
[hum=the ground]ble [humili=low]ate [hum=a mood]our [hymn]al [hymn]ary hyper[bat=to go]on [hypn=sleep]osis [hypnot=sleep]ic hypo[thec=to put]ate hypo[thes=to put]is
hypo[thet=to put]ical [identi=the same]fic.ation [identi]fy [ident=the same]ity [ideo=an idea][log]ic [ign=fire]ite i![gnobl=noble]e i![gnor=to know]e i![gnor]ize
[imag=a likeness]ine [imit=to copy]ate im![merit]or.ious im![mov=to move]able im[pact=driven] im[pair=worse]ed im[part] im![pecc=to sin]able im[ped]iment
im![penit=to repent]ence im![penit]ency [imper=to command]ative im![perfect]ible im![perfor=to bore]ated [imper]ial im![perish]ability im![perman=to stay]ency
im![pertin=to concern]ence im![pertin]ent im[pet=to rush]uous im[ple=to fill]ment im[plicit=folded] im[plod=to clap]e im[plor=to weep]ing im[plos]ion im[port] im[pos]ing
im[post=put] im[post]er im[post]or im![pot=power]ence im![pot]ency im[pover=poor]ish im![practic=to do]able im[pregn=with child]ate im[pregn]ation im![pregn=to take]able
im![pregn=to take]ability im[print]ery im[prove=profit] in!ad[vert]ence in!ad[vert]ent in![art]ist.ic in[born] in[case] in[cip=to begin]ience in[cip]iency in[cip]ient
in!com[mut]ability in!com[pet=to seek]ency in!con[sequ]ent in!con[sist]ency in!con[test]ible in!con[tin=to hold]ence in!con[tin]ency in!con[veni]ence in[culp]ate
in[debt]ed [ind=India]ium in[dic=to point out]ant [indi=within][gen=born]ous [indig=to need]ent in!dis[cret=separated]e in!dis[cret]ion in!dis[posit]ion in!dis[put]ability
in!dis[solu=to loosen]ble in![dol=pain]ence [industr=diligence]y in[ebri=drunk]ate in!ef[fa=to speak]ble in!e[luct=to struggle]ability in!ex[haust]ible in!ex[peri]ent
in[farct=stuffed] [infer=below]ior [infern=below]o in![fin]itude in[flamm]at.ory in[flat=to blow]e in[genu=born free]ous in[gred=to step]ient in[her]it in[it=to go]ial
in[it]iate in![noc=to harm]ence in![noc]ency in![quiet]ude in[quisit=to seek]or in[stig=to goad]ate in[stitut=to set up]e in[stru=to build]ment [insul=an island]ant
[insul]ar in[sure] in![teg=to touch]er in![tegr=whole]al in![tegr]ate in![tegr]ity intel[lect] intel[lect]ion intel[lect]ual intel[lig=to choose]ence intel[lig]ent
intel[lig]ible in[tent=stretched] inter[change]ability inter[course=a running] inter[est=to be] [inter=within]ior inter[lac=a cord]ed inter[nation]al.ise inter[net]
[intestin=inward]e [intim=innermost]ate in[ton]ate in[ton]e in[tric=tangles]ate in[trigue=tangles] [intrins=inward]ic in[trust] in[vest]iture in[vigor=strength]at.ing
in![vinc=to conquer]ib.ility in[vite] in![vulner=a wound]ability ir!re[sist]ib.ility [irrit=to excite]able [irrit]ate [isol=an island]able [isol]ate [iter=again]ate
[jeal=zeal]ous [jewel]ry [joc=a joke]ular [jok]ing [journ=a day]al [journ]ey [jubil=to shout for joy]ant [jubil]ate [judic=a judge]at.ory [judic]ial [juncac=a rush]eous
[junc=a rush]ous [junct]ure [juni=younger]or [jurid=of the law]ic [juris=law][dict]ion [just]ice [justi=right]fic.ation [justi]fic.ative [justi]fic.at.ory [juven=young]ile
[kine=to move]tics [knee-][length] [labi=a lip]ate [lab=to slip]ile [labor]at.ory [lacon=a Spartan]ic [lamin=a thin plate]ate [land][lubber] [land][scape=shape]
[langu=the tongue]age [langu=to be faint]ish [langu]or [lapid=a stone]ate [larcen=robbery]er [larcen]y [lass=weary]itude [lat=to lie hidden]ent [lat]est [latit=wide]ude
[laud=praise]at.or [laundr=to wash]y [law][mak]e [leath=tanned skin]er [left][over]s [legal]ist.ics [leg=to read]end [leg=to read]ib.ility [legis=law][lat=carried]e
[legitim=lawful]ate [legum=a bean, a pea]e [legum]in.ous [len=mild]ient [leni=mild]fy [len]itive [lentig=a freckle]in.ous [lepido=a scale][pter]on [lepr=scaly]ous
[lepr]osy [let][down] [levit=light]ate [lev]at.or [lex=a word]icon [li=to bind]able [li]abil.ities [liber]o [liber]tine [libr=a book]ary [lic=to be allowed]ence [lic]ense
[licent=freedom]ious [lid]d.ed [light][bulb] [light]s [limp]ing [linea=a line]ment [lip=fat]ide [lique=fluid][fact]ion [lique]fy [liqu=fluid]id [liqui=fluid]fy [liqu]or
[liter]at.ure [litig=a lawsuit]ant [litig]ate [litig]ious [lock][out] [loco=place][mot]or [lodg]ing.s [long=long][ev=an age]ity [look][out] [lop][sid=a side]ed [low][born]
[ludicr=play]ous [lumin=light]ance [lumin]ary [lumin]ous [lun=the moon]atic [lun]ation [lustr=to shine]e [macul=a spot]a [macul]ate [macul]ation [macul]e
[magister=a master]ial [magni=great]tude [main=the hand][tain=to hold] [maj=greater]esty [maj]usc.ule [make][up] mal[adjust]ive male[fic]iary male[vol]ence male[vol]ent
[mal]ice [mal]ign [mal]ign.ant [malle=a hammer]able [malle]ability [mamm=a breast]al [man=the hand]age [man=the hand]duct.ion [mani=the hand][fest=struck]
[manipul=a handful]ate [manipul]ability [manu=the hand]al [manu][fact]ure [manu][script] [mar]ine [marit=the sea]ime [mascul=male]ine [mascul]in.is.ation
[mastic=to chew]ate [mastigo=a whip][phor=to bear]an [materi=stuff]el [mathemat=to learn]ical [matr=mother]ix [matur=ripe]ate [matur]e [maxim=greatest]ation [maxim]um
[mechan=a machine]ics [mechan]ism [mechan]ist [mechan]ize [medi][ev=an age]al [medi][aev=an age]al [medi]an [medic=to heal]al [medic]a.ment [medic]ine [medi][ocr=a peak]e
[medit=to ponder]ate [medi]um [melior=better]ate [mel=a song]ody [memor]and.a [memor]and.um [memor]y [menac]ing [mendac=lying]ious [mendic=a beggar]ant [mens=a table]al
[mens=a month]es [menstru=monthly]al [menstru]um [mensur=to measure]able [mensur]al [merc=goods]ant.ile [mercen=wages]ary [merch=goods]ant [meretric=a prostitute]ious
[meridi=midday]an [meridi]on.al [merit]or.ious met[em=in][psych]osis [meticul=fearful]ous [mictur=to pass water]ate [mictur]ition [migr=to move home]ant [migr]ate
[milit=a soldier]ance [milit]ancy [milit]ant [milit]ar.ise [milit]ary [miner=a mine]al [minim=least]ise [minim]um [ministr]ant [minusc=rather small]ule [minut=small]e
[minut]e.s [mirac=a wonder]le [mirac]ul.ous mis[behav]iour [miscell=mixed]an.eous [miscell]any mis[chance] [misc=to mix]ible mis[cre=to believe]ant mis[mat=a partner]ed
mis[nom=name]er [miso=hating][soph=wise]er [miss=to send]ile [mitig=mild]ated [mixt=to mix]ure [mob=to move]ile [mod=a measure]al.ity [moder=a measure]ate [mod]ern
[mod]est [modi=a measure]cum [modi]fy [mod]ule [moist]ure [molec=a mass]ule [moment=movement]an.eous [moment]um [mon=alone][arch=to rule] [monast=to live alone]ery
[monast]ic [monet=a mint, coin]ary mono[pol=to sell]ise mon[opson=to buy]y mono[ton]y [mont=to go up]age [mor=custom]ale [morb=disease]id [morb]ific [mori=to die]bund
[mort][gage=a pledge] [mort]ician [mortu=dead]ary [motor][truck] [muliebr=a woman]ity [multi=many][fari=sorts]ous [multi][ple=to fold] [multi][plic]ative
[mund=the world]ane [muni=duty][cip=to take]al [muni=a gift][fic]ent [murder]ess [mur=a mouse]ine [mus=a mouse]cle [mus]cul.us [mutil=maimed]ate [my=to shut][op=the eye]ia
[myster=a secret]y [mysti=secret]fy [myst=secret]ic [mytho][log]ic [mytho][log]ist [nan=a dwarf]ism [nasc=to be born]ency [nasc]ent [naut=a sailor]ical [nebul=mist]ose
[necess=needful]ary [necess]ity [needle][work]er [nefari=wicked]ous [neg=to deny]ate neg[lect=to gather] neg[lig]ence neg[lig]ent neg[oti=leisure]ate neg[oti]ant
[neighb=near]our neo[plast=to mould]ic [nephr]os [nerv=a sinew]us [nerv]ure ne[sci=to know]ence ne[sci]ent [neuter=neither]ed [new]bie [night][mare=an evil spirit]
[nomin=name]ate [nomin]ative non[chal=to be warm]ance non[hierarch=ranks]ic non[living] non[plus=more]ed non[tele][scop]ic [not=to know]ice [noti=to know]fic.ation
[noti]fy [not]ion [not=known]orious [nour=to feed]ish [novel=new]la [nox=to harm]ious [nub=to marry]ile [nucle=a kernel]ate [nucle]us [nutri=to feed]ent [nutri]fy
[nutri]ment [nutri]tious ob[edi=to hear]ence ob[edi]ent ob[lig=to bind]ate ob[long] ob[nox]ious ob[sess=to sit]ed ob[sol=to be used]ete ob[sta=to stand]cle
ob[stin=to stand]ate ob[streper=to make a noise]ous ob[stru=to build]ent ob[tus=to beat]e ob[vi=the way]ate oc[curr]ent [ocul=the eye]ar [odi=hatred]ous
[oeso=to carry][phag]us of[fence=to strike] of[fend=to strike] of[fense=struck] of[fens=to strike]ive [offici=a duty]ant [offici]ate [olymp=Mount Olympus]ian o[miss]ion
o[miss]ive [onomato=name][poe=to make]ia [onomato][poe]ical [onym]ity [onym]ous [opaqu=dark]e [ophid=a snake]ian [opi=poppy juice]ate [opinion]at.ed op[pon]ent
op[port=a harbour]une [optim=best]ist [ora=to speak]t.ory [organ]ic [organ]is.er [organ]s [ori=to rise]ent [ori=a mouth][fic]e [orig=to rise]in [orna=to fit out]ment
[orna]te [ortho=straight][dox] [ortho=straight][pter]on [osc=the mouth]ine [oscit=to yawn]ance [oscit]ant [ossi=bone]cle [ossi]cul.ar [ossi]cul.ate [ossi]fy
os[tens=to stretch]ible os[tens]ive os[tent=to stretch]ate over[plus=more] over[power]ing over[rid]ing [overt=open]ure [oxy=sharp][mor=dull]on [pac=peace]ific [padd]ed
[palae=ancient][ont=being]ologist [palae][ont]ology [pale=ancient][ont]ology [palat=roof of the mouth]e [palat]ial [palato=roof of the mouth][gloss=the tongue]al
[palin=again][genes=birth]ia [palm]ist.er pan[demon]ium [panty=underpants][waist] [paper]s para[dox] para[graph] par[allel=of one another] para[lyt]ic
para[lyz=to loosen]ed para[meter=a measure] para[metr]ic par[amount=uphill] para[sit=food]e [pare=to give birth]nt [parl=to speak]ia.ment par[ochi=a house]al
[parsi=to spare]mony [part=a share]icip.ate [part=a side]isan [part=a side]izan [part]ner [parturi=to be in labour]ent [parturi]tion par[ven=to come]u
[passer=a sparrow]ine [past=to feed]or [past]ure [patern=a father]al [patern]ity [patho=suffering][log]ist [pat=to suffer]ience [pat]ient [patr=a father]ician
[patri=fatherland]ot [patr]on [pauc=few]al [pauc]ity [pay][back] [peas=the country]ant [peculi=one's own]ar [pecuni=money]ary [ped=a child][agog=to lead] [ped][agog]ic
[ped][agog]ue [pedestr=on foot]ian [pelv=a basin]is [pen=a fine]al.ty [pen=to repent]ance [penetr=inside]able [penetr]ate [penit=to repent]ent [penit]ent.ial
[penit]ent.iary [penur=want]y per[cent=a hundred] per[cept]ib.ility per[chance] per[cip]ient per[cuss=to strike]ion per[dit=to lose]ion per[egrin=a field]e
peri[anth=a flower] peri[od=a way] peri[pher=to carry]y peri[stal=to set]sis per[me=to pass]able per[me]ate [person]a per[suade=to urge] per[suas=to urge]ible per[suas]ion
per[suas]ive [pest=plague]il.ent [pest]il.ent.ial [pest]is [petri=stone][fact]ion [petri]fic.ation [petri]fy [petr=stone][ol=oil]eum [phalacr=bald]osis
[pharmaco=a drug][pe=to make]ia [pharmac=a drug]y [phenomen=appearing]on [phil][ander=a man] [phil][anthrop]ic [philo][soph=wise]er [philo][soph]ise [photo][graph]ic.ally
[phras=to tell]e [phyl=a tribe]et.ic [phys]ics [phys]ique [piano][forte=loud] [pick]ing.s [pict=to paint]ure [pil=hair]osity [pisc=fish]at.ology [pite=mercy]ous
[plan=to wander]et [plant]ation [plast=to mould]er [plast]ic [plast]ic.ally [plat=flat]eau [plat=flat][form] [plat]itude [platon=Plato]ic [plaus=to applaud]ib.ility
[plaus]ible [plebei=the common people]an [plen=full]um [pleon=more]asm [plexi=a stroke][metr]y [pli=to fold]ability [pli]ancy [pli]ant [plumb=lead]ago
[plur=many][anim=mind]ity [pneumon=the lung]ia [pneumon]ic [pod=foot]ium [poet]ic [poet]ry [poiet=to make]ic [poign=to prick]ant [polic=a city]y [polit=a city]ic
[polit]ic.o [pond=a weight]er [pond]er.ous [popul]ar [porc=a pig][upine=a spine] [portrait]ure [pos=able][sess=to sit] [poss=to be able]ible [post=after]er.ior
[postul=to demand]ate [postul]at.or [postur=a placing]e post[war] [pot=to drink]able [pot=to drink]ation [pot=power]ency [pot=power]ent [poultic=porridge]e [pover=poor]ty
[pract=to do]ice [pract]ic.ian [pract]ise [prax=to do]is pre[bend=to hold] pre[cari=to beg]ous pre[cipit=the head]ant pre[coc=to ripen]ity [predat=to plunder]or
pre[dic=to say]ate pre[dilect=to love]ion pre[dis][pose] pre[fix]um pre[gn=to be born]ant [prehens]ion pre[judge] pre[judic]ial pre[mi=to buy]um pre[monit=to warn]ion
pre[monit]ory pre[ponder=a weight]ant pre[ponder]ate pre[pose] pre[sci=to know]ence pre[s=to be]ence pre[serve] pre[stig=to bind]e pre[sumpt]uous pre[tens]ion
pre[tent=to stretch]ious pre[val]ence pre[veni]ent pre[war] [prim=first]er [prin=first][cip]al [prin][cip]le [pris=to seize]on [privi=private][leg=law]e
[prob=likely, proven]abil.ism [prob]abil.ity pro[blem=thrown] pro[bosc=to feed]id.ean pro[ced]ure pro[ceed]ing.s pro[clam]ation prod[ig=to drive]al pro[fici=to make]ency
pro[fit=made] pro[lix=flowing] pro[long]ed pro[min=to jut out]ence pro[paedeut=to teach]ic [propag=a slip of a plant]ate [propag]anda [propag]and.ise pro[phe=to speak]cy
pro[phe]t pro[phylact=to guard]ic pro[pit=to seek]ious pro[pon]ent pro[rogu=to ask]e pros[od=a song]y pro[stitut=to set up]e [prot=first][agon=struggle, contest]ism
[prote=first]in pro[tract]ed pro[wess=worth] [proxim=nearest]al [proxim]ate [prud=foreseeing]ence [prud]ent [prud]ent.ial pseudo[scient=knowledge]ific
[psalter=a stringed instrument]ium [psych]e [psych][iatr=to heal]y [psycho][path] [publ=the people]ic [publ]ic.ally [publ]ish [pugil=a boxer]ism [pugil]ist
[pulchri=beautiful]tude [pulmon=the lung]ary [pulmon]ic [pulver=dust]ize [pulver]ulence [pun=a penalty]ish [pun]itive [pun]it.ory [puri=clean]fic.ation [puri]fy
pur[sue=to follow] pur[suit=followed] [putr=rotten]esc.ible quadru[ple=to fold] quadru[plic]ate [qual=of what kind]ity [quanti=how much]fic.ation [quanti]fy
[quant=how much]ity [quart=a fourth]er [quick]y [quiesc=to rest]ent [quizz]ical [quotidi=every day]an [radi=a ray]ant [radi]ate [rag=anger]ing [rami=a branch]fy
[rapac=grasping]ious [rar=thin, uncommon]efied [rar]ify [rat=to reckon]able [ratiocin=to reason]ate [ration=reason]al [realist]ic.ally re[anim]ated re[bury]ing
re[cent=new] re[cip]ient [reciproc=back and forth]al [reciproc]ate [reciproc]ity re[cogn=to know]is.ance re[cogn]ise re[cogn]it.ion re[cogn]ize re[coil=the rear]
re[collect] re[com][pense=weighed] re[concile=brought together] re[concili=to bring together]ation re[cord=the heart] re[cover=to regain] re[cre=to believe]ant
re[cruit=to grow] [recti=straight]fic.ation [recti]tude red[empt=to buy]ion red[empt]ive red[empt]ory red[ol=to smell]ence re[dress=straight] red[und=a wave]ance
re[gard=to watch] [reg=a king, to rule]in.al [registr=a record]ant [regul=a rule]ate re[habilit=able]ate re[hears=to rake]e [re=a thing]ific.ation re[lease=to loosen]
re[lief=to raise] re[lig=to bind]ion re[lig]ious re[main=to stay] re[main]der re[muner=a gift]ate re[organ]is.ation re[pair=to prepare] re[par=to prepare]able re[par]ation
re[past=to feed] re[peal=to call] re[pent=to be sorry] re[petit=to seek]ious re[plen=full]ish re[present] re[press]ing re[produc]ib.ility re[proof=to test]
re[prove=to test] [rept=to creep]ile [re=a matter][public=of the people] re[pudi=to cast off]ate re[pugn=to fight] re[quit=to settle]e re[read]ing re[scue=to shake off]
re[serv]oir re[sid]ent.ial re[sidu=to stay behind]e re[solut=to loosen]e re[sort=to go out] re[spond=to promise] re[staur=to renew]ant re[tail=to cut]
re[tali=like for like]ate re[tent=held]ive re[tic=silent]ence re[tic]ent [ret=a net]icle [ret]icul.ar [ret]icul.ate re[tire=to pull] re[trench=to cut] re[triev=to find]al
re[trieve=to find] re[turn]ing re[venge=to avenge] re[ver=to be in awe]end re[ver]ent.ial re[vital]iz.ing re[volt=to roll] re[ward=to watch] [rhetor=a speaker]ic [ribb]ed
[ritu=a rite]al [rod=to gnaw]ent [rollick]ing [romantic]ist.ic [rumin=to chew the cud]ant [rumin]ate [rust]ed [sacer=holy][dot=to give]al [sack]ed [sacri=holy][fic]ant
[sacri][fic]at.or [sacri][fic]e [safe]ty [sagac=keen, wise]ious [sagitt=an arrow]al [sales][clerk] [sales][person] [sali=to leap]ence [sali]ent [sal=salt]ine
[salubri=healthy]ous [salut=health, a greeting]e [salut]at.ory [salv=safe]ation [salv]ative [salvi=safe]fic [sancti=holy]tude [sanct=holy]ity [sanct]uary [sandal]ed
[sapon=soap]aceous [sarcas=to tear flesh]m [sati=enough]ate [sati]ation [sati]ety [satis=enough][fact]ion [satis][fact]ory [satis]fy [schemat=a plan]ize [schemat]is.ation
[scholast=of a school]ic [scholi=a comment]a [scholi]um [scient=knowledge]ific [scient]ist [scorbut=scurvy]us [script=writing]ural [scrup=a sharp stone]le [scrup]ul.ous
[scrut=to search]iny se[crec=set apart]y se[cret]er [secul=an age]ar [sedi=to sit]ment [sedul=diligent]ous [semin=seed]ar [semin]ary [sen=old]ior [sensu=feeling]ous
[sentent=an opinion]ial [sentent]ious [senti=to feel]ment [sentin=a watch]el se[par=to prepare]ate se[par]ative [sep=to rot]sis [sept=to rot]ic [sequestr=a trustee]ation
[ser=a row]ies [seri=weighty]ous [serp=to creep]ent [serr=a saw]ate [serv]ice [servit=a servant]or [set]t.ing [settl]ing.s [seven]s [share][cropp]er [shelv]y [short]en.ed
[sicc=dry]ative [sight][see] [sign]ature [signi=a sign]fic.ance [signi]fic.ant [signi]fic.ation [silen=quiet]ce [silen]t [simil=like]ar [simpl=single]e
[simpli=single]fic.ation [simult=at once]an.eous [sincer=pure]e [singl=one]e [sinistr=the left]al [situ=a place]ate [skept=to look closely]ic [slak]ed [smith]y
[soci=a companion]able [soci]abil.ity [soci]al [soci]ety [socio=society][cultur]al [socio][log]ical [soldi=pay]er [soli=alone][loqu]y [solit=alone]ary [solu=to loosen]ble
[solu]bil.ity [solut]e [solv=to loosen]ate [soma=the body][esthes=feeling]ia [somat=the body][esthes]ia [somn=sleep]olence [somn]olent [soph=wise]ism [soph]ist
[sophist=worldly]ic.ate [sopor=sleep]ific [sorbe=to suck in][faci]ent [sorcer=a caster of lots]er [sorcer]iz.e [sorcer]y [sord=dirt]id [soror=a sister]ity [space]y
[spasm]od.ic [spati=space]al [spat=a flat blade]ula [speci=a kind]al [speci]es [speci]fic [speci]fy [spec=to look]imen [speci=to look]ous [spect]acles [spect]ac.ular
[spect]rum [spec]ul.ate [spir=breath]it [spir]it.s [spir]it.uous [spir]it.u.al.ty [spoil][sport] [spoli=to plunder]ation [spont=of one's own will]an.eity [spont]an.eous
[sporad=scattered]ic [spring][-load]ed [spuri=false]ous [stabil=standing firm]ity [sta=to stand]ble [stagn=a pool]ant [stagn]ate [stair]s [starch]es [startl]ed
[stat=to stand]istics [stat]ue [stat]us [steam][boat] [ster=barren]ile [still]y [stimul=a goad]ant [stimul]ate [stimul]us [stip=a small payment]end [straight][away]
[strangul=to choke]ate [strat=an army][eg=to lead]ic [strat][eg]y [strati=a layer]fy [strat=a layer]um [street][walk] [strenu=brisk]ous [stup=to be stunned]id
[stupe=to be stunned]fy [suas=to urge]ion sub[due=to lead] sub[sequ]ence sub[servi=to serve]ent sub[sidi=to sit]ary sub[stitu=to set up]end sub[vers]ion suc[cinct=girded]
[succ=juice]ulence [succ]ulency [succ]ulent suc[cumb=to lie down] [suct=to suck]ion [suct]orial [sud=to sweat]ate suf[fici=to make]ency suf[fici]ent sug[gest]ib.ility
[sui=of oneself][cid=to kill]e sum[mon=to warn] super[annu=year]ate super[cili=an eyelid]um super[im][pos]ed super[intend] [super=above]ior sup[ple=to fill]ment
[supposit=put in place]it.ious [sur=surface][fact=to act]ant sur[fici=the face]al [surg]ery sur[pass]ing sur[plus=more] sur[prise=taken] sur[render=to give back]
sur[rog=to ask]ate sur[round=a wave] sur[round]ing.s sur[vey=to see] sur[vive] su[spect] su[spic]ious su[spire] [sustent=to hold up]ation [sustent]acular
[syllab=taken together]ary [syllab]ation [syllab]ic [syllab]ic.ate [syllab]ific.ation [syllab]ify [syllab]ize [syllab]le sym[bol] sym[metr]ise sym[path]ise syn[chron]al
syn[chron]ise syn[chron]y syn[det=to bind]ic syn[drom=to run]e syn[erg=work]ism syn[erg]ist syn[thes=to put]is syn[thes]ise sy[stem=set up] [tabern=a hut]acle
[tact=to arrange]ic [tact]ic.ian [tact]ics [take][away] [take][off] [take][out] [take][over] [tang=to touch]ib.ility [tantal=Tantalus]iz.ing [tauto=the same][log]ic
[techn]ique [tedi=weariness]um [tee][total] tele[com=communication] tele[gnos]is tele[scop]ic.ally tele[vis]e [tellur=the earth]ian [tellur]ic [temper=to mix]a.ment
[temper]ate [temper]ature [tempor=time]al [tempor]ary [ten=to hold]acious [tent=to try]ative [termin=an end]al [termin]ate [termin]ation [termin]us [terr=earth]ace
[terrestr=earth]ial [terr]it.ory [test]at.or [testi=a witness]mony [testi]monial [test=a witness]is [thank]s [theatr=to watch]e [the=a god]ism [the]ist.ic [theo][log]ist
[theoret=to look at]ical [theor=to look at]y [therap=to treat, to heal]y [therapeut=to treat, to heal]ic [there][fore] [throw][away] [titul=a title]ar [titul]ary
[toler=to bear]able [toler]ance [toler]ant [toler]ate [topp]ed [torp=to be numb]id [toxic=a poison]ant [tract]or [tradit=to hand over]ion [trag=a goat, a play]edy [trag]ic
[trait=to hand over]or [tranquill=calm]ise [tranquill]ize trans[act=to do] trans[act]ion.s trans[cribe=to write] trans[cript=written]ion trans[form]ed trans[i=to go]ent
trans[it=to go]ory trans[mogrify=to alter] trans[par=to appear]ence [treat]ise [treat]y [trem=to shake]ble tres[pass] [trench=to cut]ant [tribun=a tribe]al
[tribut=to give]ary [tribut]e [trigono=a triangle][metr]ician tri[vi=the way]a tri[vi]al [trouble][mak]er [try][out] [tum=to swell]our [tumult=an uproar]uous
[turbul=a crowd, a stir]ent [turn][down] [turn][out] [tutel=protection]ar [tyrann=an absolute ruler]ic [tyrann]ise [tyrann]y [tyr=an absolute ruler]ant
[ubiqu=everywhere]ity [ultim=last]ate [un=one][anim=mind]ous un![apparel=clothing]ed under[grad] un![excell]ed [un=one]iform un![latch]ed [upp=high]ity [urb=a city]ane
[urin=urine]al [uxor=a wife]ious [vacu=empty]um [vag=to wander]ary [vagr=to wander]ant [vali=strong]ant [van=before][guard] [vari=different]ed [veget=to enliven]able
[veget]al [veget]ate [veget]ative [veget]ive [vehi=to carry]cle [vener=desire]eal [vent=the wind]il.ate [verd=green]ancy [verd]ant [ver=true][dict] [verd]ure
[vermicul=a small worm]ate [vermicul]ation [vertebr=a joint, to turn]ate [verticill=a whorl]ate [vestibul=an entrance]e [veter=old]an [vi=life]able [vicin=near]al
[vili=cheap]fic.ation [vinac=wine]eous [vinc=to conquer]ible [vindic=to avenge]tive [vin=wine][egar=sour] [vini=wine]fy [vin]ous [viol=force]able [viol]ate [viol]ence
[viol]ent [virtu=manliness, worth]al [virtu]e [viscer=the inner organs]al [visc=sticky]id [visc]ous [viv]arium [vocabul=a word, a name]ary [volat=to fly]ile
[volcan=Vulcan, god of fire]ian [volcan]o [volu=to roll]ble [volu=a roll]me [volum=a roll]in.ous [volum]in.osity [volunt=will]ary [volupt=pleasure]uary [volupt]uous
[voy=the way]age [vulg=the common people]ar [vulner=a wound]able [walk][out] [warrant]y [wash][up] [wed=to pledge]d.ed [well=in a good way][being] [whisk]er.s
[wick=a witch]ed [widow][man=a man] [wild=untamed][er=an animal]ness [wind][lass=a pole] [wool][gather] [wrinkl]ed [xanth=yellow]ous [zeal]ot
`;
/* the table read into the form of `split` in dissect-review.js: text:kind:meaning, the meaning left out where the build finds it */
const PRE = Object.fromEntries(Object.entries(prefixes).flatMap(([k, m]) => k.split(' ').map(p => [p, m])));
const SUF = Object.fromEntries(Object.entries(suffixes).flatMap(([k, m]) => k.split(' ').map(s => [s, m])));
const root = {}, split = {};
for (const entry of pieces.trim().split(/\s+(?![^[]*\])/)) {
  const [, before, roots, after] = entry.match(/^([^[]*)((?:\[[^\]]+\])+)(.*)$/), out = [];
  for (const [, p, not] of before.matchAll(/([a-z]+)(!?)/g)) { if (!not && !PRE[p]) throw new Error('No meaning for the prefix of ' + entry); out.push(`${p}:prefix:${not ? 'not, without' : PRE[p]}`); }
  for (const [, r, m] of roots.matchAll(/\[([^\]=]+)(?:=([^\]]+))?\]/g)) { if (m) root[r] = m; out.push(`${r}:root` + (root[r] ? ':' + root[r] : '')); }
  for (const s of after.split('.').filter(Boolean)) out.push(`${s}:suffix` + (SUF[s] ? ':' + SUF[s] : ''));
  split[out.map(p => p.split(':')[0]).join('')] = out;
}
module.exports = { split };
