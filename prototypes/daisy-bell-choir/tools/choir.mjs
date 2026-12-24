/* Adds the backing voices to the lead of Daisy Bell. Each of the fourteen mouth positions is one singer.
   The four that stand around the lead on the page sing the words with it, in close harmony. The other ten keep
   the rhythm, each on one syllable of its own (bom, doo, ka, fa...), during the words that hold a sound of its
   position. The chords are the four of a slow late-fifties ballad (C, Am, F, G) and their neighbours, three
   beats to a bar. Writes page/choir.wav (stereo) and page/song.js. */
import fs from 'fs';
import {plain,near,sm,out as lead,syl,words,seg,pos,HZ,Q,LEAD,T,HISS,SHUT,frame,parts,level,read,rate,klatt} from './lead.mjs';
const PC={C:0,'C#':1,D:2,Eb:3,E:4,F:5,'F#':6,G:7,Ab:8,A:9,Bb:10,B:11};
const kinds={'':[0,4,7],'6':[0,4,7,9],'7':[0,4,7,10],'M7':[0,4,7,11],m7:[0,3,7,10],m6:[0,3,7,9],'9':[0,4,7,10,2]};
/* one entry a bar; '/' splits it: the chord after it takes the last beat */
const BARS=`C | Am7 | F6 | G7 | F6 | Dm7 | C | Am7 | G7 | Em7 | C6 | Am7 | D9 | D7 | G | G7 |
 Dm7 | Em7 | Am7 | C7 | F6 | F6 | C6 | Am7 | C6 | G7 | Am7 | Dm7 | C6 | G7 | C/Fm6 | C`.replace(/\n/g,' ').split('|').map(s=>s.trim().split('/').map(c=>{const m=c.match(/^([A-G][b#]?)(.*)$/);return{name:c,root:PC[m[1]],tones:kinds[m[2]].map(x=>(x+PC[m[1]])%12)}}));
const chordAt=b=>{const B=BARS[Math.min(31,Math.floor(b/3))];return B[1]&&b%3>=2?B[1]:B[0]};
/* say: what eSpeak reads for the consonant; hit: comes back on the last beat of the bar as well as the first */
const S={
 PP:{say:'bomb',on:'b',nu:'ɒ',co:'m',home:38,lo:33,hi:43,bass:1,hit:1,db:0},
 DD:{say:'do',on:'d',nu:'u',home:45,lo:36,hi:57,bass:2,hit:1,db:-1},
 kk:{say:'car',on:'k',nu:'ɑ',home:53,lo:48,hi:60,hit:1,db:-3},
 RR:{say:'raw',on:'r',nu:'ɑ',home:55,lo:50,hi:62,hit:1,db:-1},
 nn:{say:'la',on:'l',nu:'ɑ',home:57,lo:52,hi:64,db:-1},
 O:{nu:'ɔ',home:59,lo:53,hi:66,db:0},
 E:{nu:'ə',home:60,lo:55,hi:67,db:0},
 FF:{say:'fa',on:'f',nu:'ɑ',home:62,lo:57,hi:69,db:-2},
 aa:{nu:'ɑ',home:64,lo:57,hi:70,db:0},
 U:{nu:'u',home:69,lo:62,hi:76,db:0},
 /* the four around the lead sing the words with it. off: how far above the lead each aims, in semitones, so the
    one below the lead on the page is the lowest and the one above it the highest. lines: the lines of the song it
    sings; without it, all eight. */
 I:{words:1,off:3.5,lines:[0,2,4,5,7],db:0},
 CH:{words:1,off:7.5,db:-1},
 SS:{words:1,off:10.5,db:-1},
 TH:{words:1,off:15.5,lines:[1,3,6,7],db:-2}};
/* every mouth alone, for the page to play when the pointer is on it: its own syllable on its own note */
const SOLO={
 PP:{say:'bomb',on:'b',nu:'ɒ',co:'m',bass:1,hit:1,note:36},DD:{say:'do',on:'d',nu:'u',hit:1,note:43},kk:{say:'car',on:'k',nu:'ɑ',hit:1,note:48},
 RR:{say:'raw',on:'r',nu:'ɑ',hit:1,note:52},nn:{say:'la',on:'l',nu:'ɑ',note:55},TH:{say:'the',on:'ð',nu:'ə',note:57},O:{nu:'ɔ',note:60},E:{nu:'ə',note:62},
 FF:{say:'fa',on:'f',nu:'ɑ',note:64},aa:{nu:'ɑ',note:67},CH:{say:'shah',on:'ʃ',nu:'ɑ',note:69},SS:{say:'sue',on:'s',nu:'u',note:72},I:{nu:'i',note:74},U:{nu:'u',note:76}};
const midi=f=>Math.round(69+12*Math.log2(f/440)),hz=m=>440*2**((m-69)/12);
const has=words.map((w,i)=>[...new Set(seg.filter(g=>g.s.wi===i).flatMap(g=>Mouth.of(g.p==='ɚ'?'ə':g.p)))]);
const span=words.map((w,i)=>{const m=syl.filter(s=>s.wi===i),z=m.at(-1);return{a:m[0].at,b:z.at+z.beats,stop:z.stop}});
const leadAt=b=>midi(syl.findLast(s=>s.at<=b).note);
function assign(names,ch,ld,prev){
 const bass=names.length>1&&names.filter(n=>S[n].bass).sort((a,b)=>S[a].bass-S[b].bass)[0];
 const order=[...names].sort((a,b)=>S[a].home-S[b].home);let best=[1e9];
 const go=(k,ps,c)=>{if(c>=best[0])return;
  if(k===order.length){const up=ps.filter((_,i)=>order[i]!==bass),pcs=new Set([...ps,ld].map(p=>p%12)),t=ch.tones;
   const seventh=t[3];if(!pcs.has(t[1]))c+=9;if(seventh!=null&&!pcs.has(seventh))c+=4;if(!pcs.has(t[2]))c+=1.5;if(!pcs.has(t[0]))c+=5;
   const cnt={};up.forEach(p=>cnt[p%12]=(cnt[p%12]||0)+1);Object.values(cnt).forEach(n=>c+=(n-1)*2);
   if(c<best[0])best=[c,ps];return}
  const n=order[k],v=S[n];
  for(let p=v.lo;p<=v.hi;p++){if(!ch.tones.includes(p%12))continue;if(v.bass===2&&n!==bass&&bass&&p<48)continue;let d=Math.abs(p-v.home)*.35;
   if(prev[n])d+=Math.abs(p-prev[n])*.45;if(n===bass){if(p%12!==ch.root)d+=8}
   else{if(p%12===ld%12)d+=1.5;for(const q of ps){const g=p-q;if(g===0)d+=7;else if(g<0)d+=3;else if(g<2)d+=6;else if(g<3)d+=2.5}
    if([1,11].includes(Math.abs(p-ld)%12))d+=4;if(bass&&p<48)d+=4}
   go(k+1,[...ps,p],c+d)}};
 go(0,[],0);return Object.fromEntries(order.map((n,i)=>[n,best[1][i]]))}
/* who keeps the rhythm on each word: the mouths whose sound is in it. A mouth that would sing less than
   a third of the song this way also takes the words where the fewest others sing, until it has its share. */
const DUR=lead.length/HZ,rh=words.map((w,i)=>has[i].filter(n=>S[n]&&!S[n].words)),extra={};
for(const n of Object.keys(S).filter(n=>!S[n].words)){const share=()=>words.reduce((t,w,i)=>t+(rh[i].includes(n)?w.b-w.a:0),0)/DUR;
 while(share()<.36){let best=-1,bc=1e9;words.forEach((w,i)=>{if(rh[i].includes(n))return;const c=rh[i].length-(rh[i-1]?.includes(n)||rh[i+1]?.includes(n)?.5:0)-(w.b-w.a)*.4;if(c<bc){bc=c;best=i}});rh[best].push(n);(extra[n]||=[]).push(words[best].w)}}
console.log('extra words',JSON.stringify(extra));
const ev=Object.fromEntries(Object.keys(S).map(n=>[n,[]]));let prev={};
words.forEach((w,wi)=>{const {a,b,stop}=span[wi],names=rh[wi];
 const cuts=[a];for(let x=a+1;x<b;x++)if(x%3===0||chordAt(x)!==chordAt(x-1))cuts.push(x);
 const log=[];
 cuts.forEach((x,i)=>{const y=cuts[i+1]??b,ch=chordAt(x),got=assign(names,ch,leadAt(x),prev);prev={...prev,...got};
  log.push(ch.name+'['+Object.entries(got).map(([n,p])=>n+':'+['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'][p%12]+(Math.floor(p/12)-1)).join(' ')+']');
  for(const n of names){const v=S[n],starts=[x];const third=Math.floor(x/3)*3+2;
   if(v.hit&&third>x&&third<y&&y-x>=3&&third+1<=b)starts.push(third);
   starts.forEach((s,k)=>ev[n].push({wi,at:s,to:starts[k+1]??y,note:got[n],legato:!v.on&&i>0,last:(starts[k+1]??y)===b,stop}))}});
 console.log(w.w.padEnd(9),'lead',leadAt(a),log.join(' '))});
/* one singer: the same recipe as the lead's voice, at a finer clock so that high notes stay in tune */
const HI=96000,STEP=.005,time=b=>LEAD+b*Q,total=lead.length/HZ+.6,N=Math.ceil(total*HZ);
const lit={},shape={},wet=[];let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
/* when a mouth takes its own position: each stretch lasts long enough to be seen, and close ones join */
const SEEN=.13;function tidy(l){const o=[];for(let [a,b] of l.sort((x,y)=>x[0]-y[0])){b=Math.max(b,a+SEEN);const z=o.at(-1);if(z&&a-z[1]<.06)z[1]=Math.max(z[1],b);else o.push([a,b])}return o}
function sing(name,vi,v=S[name],E=ev[name]){const rd=v.say&&read(v.say),top=rd&&Math.max(...level(rd.heard,rate()));
 const con=id=>{const m=rd.marks.find(m=>parts(m.id)[0]===parts(id)[0]);if(!m)throw Error(name+' '+id+' '+rd.marks.map(m=>m.id));return{d:Math.min(.09,Math.max(.045,m.d*.82)),a:m.t,b:m.t+m.d}};
 const on=v.on&&con(v.on),L=[];
 E.forEach((e,i)=>{const t0=time(e.at),nx=E[i+1],join=nx&&nx.legato;
  let end=join?time(e.to):e.last?e.stop:time(e.to)-(on?on.d+.03:.03);
  if(nx&&!join)end=Math.min(end,time(nx.at)-(on?on.d:0)-.025);
  if(on)L.push({p:v.on,a:t0-on.d,b:t0,src:on,e});
  const m=v.co&&end-t0>.3?Math.max(t0+.16,t0+(end-t0)*.45):end;
  L.push({p:v.nu,a:t0,b:m,e,open:!e.legato,shut:!join&&m===end});
  if(m<end)L.push({p:v.co,a:m,b:end,e,shut:true,hum:1});
  e.a=on?t0-on.d:t0;e.b=end});
 lit[name]=[];for(const e of E){const z=lit[name].at(-1);if(e.legato&&z)z[1]=e.b;else lit[name].push([e.a,e.b])}
 /* the positions this mouth goes through for its syllable, each kept at least 90 ms, and rest after */
 let sh=[];L.forEach((g,i)=>{if(i&&g.a-L[i-1].b>.02)sh.push([L[i-1].b,'rest']);sh.push([g.a,Mouth.of(g.p)[0]])});sh.push([L.at(-1).b,'rest']);
 sh=sh.filter((p,i)=>!i||p[1]!==sh[i-1][1]);for(let i=1;i<sh.length;i++)sh[i][0]=Math.max(sh[i][0],sh[i-1][0]+.09);shape[name]=sh;
 const mix=new Float64Array(N),cents=(rnd()-.5)*7,rateV=4.9+rnd()*.7,ph=rnd()*6.28;
 // phrases: runs of pieces that touch
 const runs=[];for(const g of L){const r=runs.at(-1);if(r&&g.a-r.at(-1).b<.004)r.push(g);else runs.push([g])}
 for(const R of runs){const A=R[0].a-.02,B=R.at(-1).b+.02,F=[];
  const f0=t=>{const i=Math.max(0,R.findLastIndex(g=>g.a<=t)),e=R[i].e,first=R.find(g=>g.e===e).a+(v.on?on.d:0),z=R.findLast(g=>g.a<first-.001&&g.e!==e);
   let f=hz(e.note);if(z&&e.legato){const k=Math.min(1,Math.max(0,(t-first)/.07));f=hz(z.e.note)**(1-k)*f**k}
   const age=t-first,vib=Math.max(0,Math.min(1,(age-.25)/.4))*13;return f*2**((cents+vib*Math.sin(6.283*rateV*t+ph))/1200)};
  for(let t=A;t<B-1e-6;t+=STEP){const i=Math.max(0,R.findLastIndex(g=>g.a<=t)),s=R[i],[kind,...f]=T[s.p];let form=[...f];
   const pr=R[i-1],nx=R[i+1],nb=pr&&t-s.a<.035?pr:nx&&s.b-t<.035?nx:null;
   if(nb&&kind!=='n'&&nb.p!==s.p){const g=SHUT[nb.p]||T[nb.p].slice(1),q=nb===pr?(t-s.a)/.035:(s.b-t)/.035,w=.5+q/2;form=f.map((x,k)=>x*w+g[k]*(1-w))}
   const F0=f0(t);form[0]=Math.max(form[0],F0*1.03);form[1]=Math.max(form[1],form[0]+250);
   const [bands,around]=HISS[s.p]||[];let o;
   if(kind==='v')o={voice:0,breath:-34};else if(kind==='g')o={voice:-4};else if(kind==='n')o={voice:-6,nasal:true};
   else if(kind==='f')o={hiss:{s:22,'ʃ':15,f:12}[s.p],bands,around};else if(kind==='z')o={voice:-8,hiss:4,bands,around};
   else o={hiss:'pb'.includes(s.p)?-10:'td'.includes(s.p)?18:12,bands,around,voice:kind==='b'?-12:undefined};
   o.tone=F0;const fr=frame(STEP,form,o);if(kind==='v')fr.tiltDb=v.bass===1?3:9;F.push(fr)}
  const w=klatt.generateSound({sampleRate:HI,glottalSourceType:0},F);
  // down to the lead's rate
  const D=HI/HZ,M=60,low=new Float64Array(Math.floor(w.length/D));
  for(let i=0;i<low.length;i++){let x=0;for(let j=-M;j<=M;j++){const c=w[i*D+j];if(c)x+=c*fir[j+M]}low[i]=x}
  const H=.004,cl=rd&&level(rd.heard,rate()),want=[];
  for(let k=0;k*H<low.length/HZ;k++){const t=A+k*H,g=R.find(g=>t>=g.a&&t<g.b);let x=0;
   if(g){if(g.src){const y=(g.src.a+(g.src.b-g.src.a)*(t-g.a)/(g.b-g.a))/H;x=(cl[Math.floor(y)]||0)/top*.8;if('lrð'.includes(g.p))x=Math.max(x,.3);x=Math.min(.55,x)}
    else{const age=t-g.e.a;x=.7*(g.hum?.75:1);
     // a hit speaks and dies away; a held note swells a little
     if(v.hit)x*=.55+.45*Math.exp(-age/.45);else x*=.78+.22*Math.min(1,age/.5);
     if(g.open&&!v.on)x*=Math.min(1,(t-g.a)/.05);if(g.shut)x*=Math.min(1,(g.b-t)/.07)}}
   want.push(x)}
  const mine=level(low,HZ),gain=mine.map((m,i)=>{const s=((want[i-1]||0)+(want[i]||0)+(want[i+1]||0))/3;return s<.004?0:Math.min(60,s/(m+1e-5))}),hop=H*HZ,o=Math.round(A*HZ);
  for(let i=0;i<low.length;i++){const k=Math.min(gain.length-1,Math.floor(i/hop)),f=(i%hop)/hop;low[i]*=gain[k]*(1-f)+gain[Math.min(gain.length-1,k+1)]*f}
  for(const g of R)if(g.p==='k'){const r=rate(),h=rd.heard,len=Math.min(g.src.b-g.src.a,g.b-g.a),s0=Math.round((g.b-len-A)*HZ),n=Math.round(len*HZ);
   for(let j=0;j<n;j++){const x=(g.src.a+j/HZ)*r,k=Math.floor(x),y=((h[k]||0)*(1-x+k)+(h[k+1]||0)*(x-k))/top*.7,q=Math.min(1,j/48,(n-1-j)/48);low[s0+j]=(low[s0+j]||0)*(1-q)+y*q}}
  low.forEach((x,i)=>{if(o+i>=0&&o+i<N)mix[o+i]+=x})}
 return mix}
const fir=(()=>{const M=60,fc=7000/HI,h=[];for(let j=-M;j<=M;j++)h.push((j?Math.sin(2*Math.PI*fc*j)/(Math.PI*j):2*fc)*(.54+.46*Math.cos(Math.PI*j/M)));const s=h.reduce((a,b)=>a+b);return h.map(x=>x/s)})();
/* A mouth beside the lead sings the words themselves, with the lead's own timing and consonants, on its harmony note.
   Its consonants are kept soft, so that four mouths on one word do not hiss. */
function lyric(name){const E=ev[name],dur=lead.length/HZ,cents=(rnd()-.5)*7,mine=new Set(E.map(e=>e.wi));
 const f0=t=>{const i=E.findLastIndex(e=>e.a<=t);if(i<0)return hz(E[0].note);const e=E[i],p=E[i-1];let f=hz(e.note);
  if(p&&e.a-p.b<.12){const k=Math.min(1,(t-e.a)/.045);f=hz(p.note)**(1-k)*f**k}return f*2**(cents/1200)};
 const F=[];
 for(let t=0;t<dur-1e-6;t+=STEP){const i=plain.findIndex(s=>t<s.b),s=plain[i],F0=f0(t);
  if(!s||t<s.a-1e-6){const z=s||plain.at(-1);F.push(frame(STEP,T[z.p].slice(1),{tone:F0,voice:-40}));continue}
  const [kind,...f]=T[s.p];let form=f;const pr=near(plain[i-1]?.b,s.a)&&plain[i-1],nx=near(plain[i+1]?.a,s.b)&&plain[i+1];
  const w1=pr&&'vg'.includes(T[pr.p][0])&&'vg'.includes(kind)?.05:.03,w2=nx&&'vg'.includes(T[nx.p][0])&&'vg'.includes(kind)?.05:.03;
  const nb=t-s.a<w1&&pr?pr:s.b-t<w2&&nx?nx:null;
  if(nb&&kind!=='n'){const g=SHUT[nb.p]||T[nb.p].slice(1),q=nb===pr?(t-s.a)/w1:(s.b-t)/w2,w=.5+q/2;form=f.map((v,k)=>v*w+g[k]*(1-w))}
  form=[...form];if('vg'.includes(kind)){form[0]=Math.max(form[0],F0*1.03);form[1]=Math.max(form[1],form[0]+250)}
  const [bands,around]=HISS[s.p]||[];let o;
  if(kind==='v')o={voice:0,breath:-34};else if(kind==='g')o={voice:-4};else if(kind==='n')o={voice:-6,nasal:true};else if(kind==='h')o={breath:-23};
  else if(kind==='f')o={hiss:{s:22,'ʃ':15,f:12,'θ':12}[s.p],bands,around};
  else if(kind==='z')o={voice:s.p==='v'?-3:-8,hiss:{z:14,'ʒ':8,v:-4,'ð':4}[s.p],bands,around};
  else o={hiss:'pb'.includes(s.p)?-10:'td'.includes(s.p)?18:12,bands,around,voice:kind==='b'?-12:undefined};
  o.tone=F0;const fr=frame(STEP,form,o);if(kind==='v')fr.tiltDb=9;F.push(fr)}
 const w=klatt.generateSound({sampleRate:HI,glottalSourceType:0},F),D=HI/HZ,M=60,low=new Float64Array(Math.floor(w.length/D));
 for(let i=0;i<low.length;i++){let x=0;for(let j=-M;j<=M;j++){const c=w[i*D+j];if(c)x+=c*fir[j+M]}low[i]=x}
 const H=.004,on=words.map((w,i)=>mine.has(i)?[w.a,w.b]:null).filter(Boolean);
 const want=sm.map((v,k)=>{const t=k*H,sp=on.find(([a,b])=>t>=a-.004&&t<b+.004);if(!sp)return 0;const g=seg.find(g=>t>=g.a&&t<g.b);
  return v*(g?.src&&'fvθðszʃʒtkpgbdh'.includes(g.p[0])?.4:1)});
 const lv=level(low,HZ),gain=lv.map((m,i)=>(want[i]||0)<.006?0:Math.min(40,want[i]/(m+1e-4))),hop=H*HZ,mix=new Float64Array(N);
 for(let i=0;i<low.length;i++){const k=Math.min(gain.length-1,Math.floor(i/hop)),f=(i%hop)/hop;mix[i]=low[i]*(gain[k]*(1-f)+gain[Math.min(gain.length-1,k+1)]*f)}
 lit[name]=[];for(const [a,b] of on){const z=lit[name].at(-1);if(z&&a-z[1]<.05)z[1]=b;else lit[name].push([a,b])}
 return mix}
/* The four around the lead move with the tune, syllable by syllable: each takes the note of the chord nearest
   to its own distance above the lead, and they never cross. */
const LINES=[2,7,10,16,22,27,34,40],lineOf=wi=>LINES.findIndex(x=>wi<x),four=Object.keys(S).filter(n=>S[n].words).sort((a,b)=>S[a].off-S[b].off);
syl.forEach((s,si)=>{const cuts=[s.at];for(let x=Math.floor(s.at/3)*3+3;x<s.at+s.beats;x+=3)cuts.push(x);
 cuts.forEach((x,k)=>{const ch=chordAt(x),ld=midi(s.note);let under=ld;
  for(const n of four){let best=0,bc=1e9;for(let p=under+2;p<=ld+26;p++){if(!ch.tones.includes(p%12))continue;const c=Math.abs(p-ld-S[n].off)+(p%12===ld%12?1:0);if(c<bc){bc=c;best=p}}under=best;
   if(S[n].lines&&!S[n].lines.includes(lineOf(s.wi)))continue;
   ev[n].push({wi:s.wi,a:k?time(x):s.start,b:cuts[k+1]!=null?time(cuts[k+1]):s.stop,note:best})}})});
const names=Object.keys(S),voices={};names.forEach((n,i)=>voices[n]=S[n].words?lyric(n):sing(n,i));
// where each mouth stands in the grid, five across, the lead in the middle
export const GRID=['PP','FF','TH','DD','nn','kk','CH','rest','SS','RR','U','O','I','E','aa'];
const left=new Float64Array(N),right=new Float64Array(N),send=new Float64Array(N);
/* fewer singers sing up, more singers hold back, so the lead stays in front */
const crowd=new Float64Array(N);words.forEach((w,i)=>{const n=rh[i].length+four.filter(x=>ev[x].some(e=>e.wi===i)).length;for(let j=Math.max(0,Math.round((w.a-.1)*HZ));j<N;j++)crowd[j]=n});
let ease=3;const duck=crowd.map(n=>(ease+=(n-ease)*.0012,1/Math.sqrt(Math.max(1.5,ease))));
const BACK=+(process.env.BACK||.62);
for(const n of names){const x=voices[n],p=S[n].bass===1?0:((GRID.indexOf(n)%5)-2)*.28,a=(p+1)*Math.PI/4,g=BACK*10**((S[n].db-(S[n].words?0:0))/20),gl=Math.cos(a)*g*1.41,gr=Math.sin(a)*g*1.41;
 for(let i=0;i<N;i++){const y=x[i]*duck[i];left[i]+=y*gl;right[i]+=y*gr;send[i]+=y*g}}
const dry=[Float64Array.from(left),Float64Array.from(right)];
lead.forEach((x,i)=>{left[i]+=x;right[i]+=x;send[i]+=x*.45});
// an echo chamber: a dense tail, darker as it dies, a little different in each ear
const chamber=ch=>{const len=Math.round(1.5*HZ),h=new Float64Array(len);let lp=0;seed=ch+11;for(let i=0;i<len;i++){const t=i/HZ,c=Math.exp(-t*3.2);lp+=((rnd()*2-1)-lp)*(.12+.5*c);h[i]=t<.018?0:lp*Math.exp(-t*5.2)}const e=Math.sqrt(h.reduce((a,b)=>a+b*b,0));return h.map(x=>x/e)};
function conv(x,h){let n=1;while(n<x.length+h.length)n*=2;const f=(re,im,inv)=>{for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
  for(let l=2;l<=n;l*=2){const a=2*Math.PI/l*(inv?1:-1),h=l/2,cs=new Float64Array(h),sn=new Float64Array(h);for(let k=0;k<h;k++){cs[k]=Math.cos(a*k);sn[k]=Math.sin(a*k)}
   for(let i=0;i<n;i+=l)for(let k=0;k<h;k++){const p=i+k,q=p+h,r=re[q]*cs[k]-im[q]*sn[k],s=re[q]*sn[k]+im[q]*cs[k];re[q]=re[p]-r;im[q]=im[p]-s;re[p]+=r;im[p]+=s}}};
 const a=new Float64Array(n),b=new Float64Array(n),c=new Float64Array(n),d=new Float64Array(n);a.set(x);c.set(h);f(a,b);f(c,d);for(let i=0;i<n;i++){const r=a[i]*c[i]-b[i]*d[i];b[i]=a[i]*d[i]+b[i]*c[i];a[i]=r}f(a,b,1);return a.map(v=>v/n)}
const wetL=conv(send,chamber(1)),wetR=conv(send,chamber(2)),pcm=new Int16Array(N*2);let pk=0;
const rms=x=>Math.sqrt(x.reduce((a,b)=>a+b*b,0)/x.length);
console.log('lead',rms(lead).toFixed(3),'backing',rms(dry[0]).toFixed(3),rms(dry[1]).toFixed(3),'chamber',(rms(wetL)*.26).toFixed(3));
for(let i=0;i<N;i++){const end=Math.min(1,(N-i)/(.5*HZ));[left[i]+wetL[i]*.26,right[i]+wetR[i]*.26].forEach((y,c)=>{pk=Math.max(pk,Math.abs(y));pcm[i*2+c]=Math.tanh(y/4.5)*.94*32767*end})}
console.log('peak',pk.toFixed(2));
const wav=(p,ch,file)=>{const b=Buffer.alloc(44);b.write('RIFF',0);b.writeUInt32LE(36+p.byteLength,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(ch,22);b.writeUInt32LE(HZ,24);b.writeUInt32LE(HZ*2*ch,28);b.writeUInt16LE(2*ch,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(p.byteLength,40);fs.writeFileSync(file,Buffer.concat([b,Buffer.from(p.buffer)]))};
wav(pcm,2,'page/choir.wav');
fs.mkdirSync('stems',{recursive:true});for(const n of names)wav(Int16Array.from(voices[n],x=>Math.max(-1,Math.min(1,x/3))*32767),1,`stems/${n}.wav`);
wav(Int16Array.from(dry[0],(x,i)=>Math.max(-1,Math.min(1,(x+dry[1][i])/6))*32767),1,'stems/back.wav');
const r3=x=>Math.round(x*1000)/1000;for(const n of names){lit[n]=lit[n].map(p=>p.map(r3));shape[n]?.forEach(p=>p[0]=r3(p[0]))}
/* the solos: one slot of SLOT seconds each in solos.wav, with a little of the same chamber */
const SLOT=1.6,solo={},keep=[{...lit},{...shape}],track=new Float64Array(Math.ceil(SLOT*14*HZ));
Object.keys(SOLO).forEach((n,k)=>{const t0=k*SLOT+.12,at=(t0-LEAD)/Q,x=sing(n,k,SOLO[n],[{wi:0,at,to:at+3,note:SOLO[n].note,legato:false,last:true,stop:t0+.85}]);
 for(let i=0;i<SLOT*HZ;i++)track[Math.round(k*SLOT*HZ)+i]=x[Math.round(k*SLOT*HZ)+i]||0;
 solo[n]={at:k*SLOT,says:shape[n].map(([t,p])=>[Math.round((t-k*SLOT)*1000)/1000,p])}});
Object.assign(lit,keep[0]);Object.assign(shape,keep[1]);for(const n of names)if(!keep[1][n])delete shape[n];
{const wet=conv(track,chamber(1)),p=new Int16Array(track.length);for(let k=0;k<14;k++){const a=Math.round(k*SLOT*HZ),n=Math.round(SLOT*HZ);for(let i=0;i<n;i++){const y=track[a+i]+wet[a+i]*.22;p[a+i]=Math.tanh(y/4.5)*.94*32767*Math.min(1,(n-i)/(.15*HZ))}}
 wav(p,1,'page/solos.wav')}
fs.writeFileSync('page/song.js','/* When each mouth sings, in seconds from the start of the sound.\n   words: each word of the lead, with its start and end. lead: the positions the middle mouth takes, one after another. back: for every other mouth, sing: the stretches it sings; says: for a mouth with a syllable of its own, the positions it takes. A mouth without says sings the words, so it takes the positions of the lead. */\nwindow.SONG = {\n  words: '+JSON.stringify(words.map(w=>[w.w.replace("'",'’'),w.a,w.b]))+',\n  lead: '+JSON.stringify(pos)+',\n  back: {\n'+names.map(n=>`    ${n}: { sing: ${JSON.stringify(lit[n])}${shape[n]?', says: '+JSON.stringify(shape[n]):''} }`).join(',\n')+'\n  },\n  /* each mouth alone: where its slot starts in solos.wav, and the positions it takes, from the start of the slot */\n  slot: '+SLOT+',\n  solo: '+JSON.stringify(solo)+'\n};\n');
console.log('share of the song',names.map(n=>n+' '+Math.round(lit[n].reduce((t,[a,b])=>t+b-a,0)/DUR*100)).join(', '));
fs.writeFileSync('ev.json',JSON.stringify(Object.fromEntries(names.map(n=>[n,ev[n].map(e=>[r3(S[n].words?e.a:time(e.at)),r3(e.b),hz(e.note),words[e.wi].w])]))));
