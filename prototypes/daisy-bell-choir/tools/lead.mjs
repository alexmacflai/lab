import fs from 'fs'; import {read,rate} from './esp.mjs'; import * as klatt from './vendor/klatt-syn/Klatt.js';
globalThis.window=globalThis; for(const f of ['formant.js','mouth.js']) (0,eval)(fs.readFileSync(f,'utf8'));
const {T,HISS,SHUT,frame,parts,level}=Formant; T['ɚ']=['v',490,1350,1690];
const HZ=16000, Q=0.38/1.25, LEAD=0.3;
const N={G:98,A:110,B:123.47,c:130.81,d:146.83,e:164.81,f:174.61,g:196};
// word | syllables: note, beats, onset . nucleus . coda (phones by index in the reading are consumed in order); '!' = breath after
const S=`Daisy g3 d.eɪ. e3 z.i.
Daisy c3 d.eɪ. G3 z.i.!
give A1 g.ɪ.v
me B1 m.i.
your c1 j.ʊr.
answer A2 .æ.n c1 s.ɚ.
do G6 d.u.!
I'm d3 .aɪ.m
half g3 h.æ.f
crazy e3 kr.eɪ. c3 z.i.!
all A1 .ɔ.l
for B1 f.ɔr.
the c1 ð.ə.
love d2 l.ʌ.v
of e1 .ʌ.v
you d5 j.u.!
it e1 .ɪ.t
won't f1 w.oʊ.nt
be e1 b.i.
a d1 .ə.
stylish g2 st.aɪ. e1 l.ɪ.ʃ
marriage d1 m.æ. c4 r.ɪ.dʒ!
I d1 .aɪ.
can't e2 k.æ.nt
afford c1 .ə. A2 f.ɔr.d
a c1 .ə.
carriage A1 k.æ. G4 r.ɪ.dʒ!
but G1 b.ʌ.t
you'll c2 j.u.l
look e1 l.ʊ.k
sweet d2 sw.i.t
upon G1 .ə. c2 p.ɑ.n
the e1 ð.ə.
seat d1 s.i.t
of e1 .ʌ.v
a f1 .ə.
bicycle g1 b.aɪ. e1 s.ɪ. c1 k.əl.
built d2 b.ɪ.lt
for G1 f.ɔr.
two c5 t.u.!`;
const split=s=>{const o=[];for(const c of s){if(c==='ʒ'&&o.at(-1)==='d')o[o.length-1]='dʒ';else o.push(c)}return o};
const syl=[],words=[];let beat=0;
S.split('\n').forEach(l=>{const [w,...r]=l.split(' ');const wi=words.push({w})-1;const rd=read(w==='a'?'a':w);
 const cons=rd.marks.filter(m=>!'v'.includes(T[parts(m.id)[0]][0])||m.id==='ɹ');let ci=0;
 const vtop=Math.max(...level(rd.heard,rate()));
 const con=id=>{ // the matching consonant of eSpeak's reading, in order
  const m=cons[ci++]; if(!m||parts(m.id)[0]!==parts(id)[0]) {ci--;console.log('no reading for',id,'in',w);return{id,d:.08}}
  return {id,d:Math.min(id==='l'?.09:.125,Math.max(.045,m.d)),src:{rd,a:m.t,b:m.t+m.d,top:vtop}}};
 for(let i=0;i<r.length;i+=2){let[on,nu,co]=r[i+1].split('.');const end=co.endsWith('!');co=co.replace('!','');
  syl.push({wi,first:i===0,note:N[r[i][0]],beats:+r[i].slice(1),at:beat,on:split(on).map(con),nu:split(nu),co:split(co).map(con),end});beat+=+r[i].slice(1)}});
console.log('beats',beat);
// layout: each vowel opens on its beat; consonants take their time from the end of the note before
const seg=[];const time=b=>LEAD+b*Q;const sum=l=>l.reduce((a,c)=>a+c.d,0);
// consonants quicken with the tempo, and give way further where they would crowd out a short vowel
syl.forEach(s=>{s.co.forEach(c=>{if(c.id==='l')c.d=.11});[...s.on,...s.co].forEach(c=>c.d=Math.max(.04,c.d*.82))});
syl.forEach((s,i)=>{const l=[...s.co,...(syl[i+1]?.on||[])],room=s.beats*Q-.125;if(!s.end&&sum(l)>room)l.forEach(c=>c.d*=Math.max(.62,room/sum(l)))});
syl.forEach((s,i)=>{const nx=syl[i+1],t0=time(s.at);const put=(p,a,b,src)=>seg.push({p,a,b,src,s,i});
 let t=t0-sum(s.on);s.start=t;for(const c of s.on){put(c.id,t,t+c.d,c.src);t+=c.d}
 const full=time(s.at+s.beats);
 let stop=s.end?full-Math.min(.32,s.beats*Q*.22)-(nx?sum(nx.on)*.5:0):full-sum(nx.on)-(nx.first&&!nx.on.length?.03:0);
 const v1=stop-sum(s.co),len=v1-t0;if(len<.1)console.log('short vowel',words[s.wi].w,len);
 if(s.nu.length===2){const g=Math.min({ɪ:.17,ʊ:.17,r:.16,l:.22}[s.nu[1]],len*.42);put(s.nu[0],t0,v1-g);put(s.nu[1],v1-g,v1)}else put(s.nu[0],t0,v1);
 t=v1;for(const c of s.co){put(c.id,t,t+c.d,c.src);t+=c.d}s.stop=t});
const total=syl.at(-1).stop+.25;
// frames
const STEP=.005,GL=.03;const plain=[];
for(const g of seg){const ps=parts(g.p),n=ps.length;ps.forEach((p,k)=>plain.push({...g,p:g.p==='ɚ'?'ɚ':p,a:g.a+(g.b-g.a)*k/n,b:g.a+(g.b-g.a)*(k+1)/n}))}
const near=(x,y)=>x&&y&&Math.abs(x-y)<.004;const F=[];let pi=0;
const pitch=t=>{let i=syl.findLastIndex(s=>s.start<=t);if(i<0)return syl[0].note;const s=syl[i],pr=syl[i-1];if(!pr||pr.end)return s.note;const k=Math.min(1,(t-s.start)/.045);return pr.note*(s.note/pr.note)**k};
for(let t=0;t<total-1e-6;t+=STEP){const i=plain.findIndex(s=>t<s.b),s=plain[i];
 if(!s||t<s.a-1e-6){const z=s||plain.at(-1);F.push(frame(STEP,T[z.p].slice(1),{tone:pitch(t),voice:-40}));continue}
 const [kind,...f]=T[s.p];let form=f;const pr=near(plain[i-1]?.b,s.a)&&plain[i-1],nx=near(plain[i+1]?.a,s.b)&&plain[i+1];
 // glides within a vowel are slower than those into a consonant
 const w1=pr&&'vg'.includes(T[pr.p][0])&&'vg'.includes(kind)?.05:GL,w2=nx&&'vg'.includes(T[nx.p][0])&&'vg'.includes(kind)?.05:GL;
 const nb=t-s.a<w1&&pr?pr:s.b-t<w2&&nx?nx:null;
 if(nb&&kind!=='n'){const g=SHUT[nb.p]||T[nb.p].slice(1),q=nb===pr?(t-s.a)/w1:(s.b-t)/w2,w=.5+q/2;form=f.map((v,k)=>v*w+g[k]*(1-w))}
 const [bands,around]=HISS[s.p]||[];let o;
 if(kind==='v')o={voice:0};else if(kind==='g')o={voice:-4};else if(kind==='n')o={voice:-6,nasal:true};else if(kind==='h')o={breath:-23};
 else if(kind==='f')o={hiss:{s:22,'ʃ':15,f:12,'θ':12}[s.p],bands,around};
 else if(kind==='z')o={voice:s.p==='v'?-3:-8,hiss:{z:14,'ʒ':8,v:-4,'ð':4}[s.p],bands,around};
 else o={hiss:'pb'.includes(s.p)?-10:'td'.includes(s.p)?18:12,bands,around,voice:kind==='b'?-12:undefined};
 o.tone=pitch(t);F.push(frame(STEP,form,o))}
const wave=klatt.generateSound({sampleRate:HZ,glottalSourceType:0},F);
// loudness: vowels held level; each consonant keeps the contour it has in eSpeak's reading
const HOP=.004,cache=new Map();const lv=rd=>{if(!cache.has(rd))cache.set(rd,level(rd.heard,rate()));return cache.get(rd)};
const want=[];for(let k=0;k*HOP<wave.length/HZ;k++){const t=k*HOP,g=seg.find(s=>t>=s.a&&t<s.b);let v=0;
 if(g&&!g.src)v=(/[iuɪʊ]/.test(g.p)?.62:.72);
 if(g?.src){const a=lv(g.src.rd),x=(g.src.a+(g.src.b-g.src.a)*(t-g.a)/(g.b-g.a))/HOP;v=(a[Math.floor(x)]||0)/g.src.top;v=Math.min(.7,v*('fvθðszʃdʒtkpgb'.includes(g.p[0])?1.5:1));if(g.p==='l')v=Math.max(v,.34);if('vð'.includes(g.p))v=Math.max(v,.13)}
 if(g){const s=g.s;if(!g.src){v*=1-.18*Math.min(1,(t-g.a)/1.2);if(s.end&&!s.co.length)v*=Math.min(1,(s.stop-t)/.09);if(!s.on.length)v*=Math.min(1,(t-s.start+.004)/.02)}}
 want.push(v)}
const sm=want.map((v,i)=>{const a=want.slice(Math.max(0,i-1),i+2);return a.reduce((x,y)=>x+y,0)/a.length});
const mine=level(wave,HZ),gain=mine.map((m,i)=>(sm[i]||0)<.01?0:Math.min(40,sm[i]/(m+1e-4))),hop=HOP*HZ,out=new Float32Array(wave.length);
for(let i=0;i<out.length;i++){const k=Math.min(gain.length-1,Math.floor(i/hop)),f=(i%hop)/hop;out[i]=wave[i]*(gain[k]*(1-f)+gain[Math.min(gain.length-1,k+1)]*f)}
for(const g of seg)if(g.p==='k'&&g.src){const len=Math.min(g.src.b-g.src.a,g.b-g.a),r=rate(),h=g.src.rd.heard,A=Math.round((g.b-len)*HZ),n=Math.round(len*HZ),fd=48;
 for(let j=0;j<n;j++){const x=(g.src.a+j/HZ)*r,k=Math.floor(x),v=((h[k]||0)*(1-x+k)+(h[k+1]||0)*(x-k))/g.src.top,w=Math.min(1,j/fd,(n-1-j)/fd);out[A+j]=out[A+j]*(1-w)+v*w}}
let pk=0;for(const v of out)pk=Math.max(pk,Math.abs(v));console.log('peak',pk,'secs',out.length/HZ);
const pcm=new Int16Array(out.length);out.forEach((v,i)=>pcm[i]=Math.tanh(v/2.1)*.92*32767);
const b=Buffer.alloc(44);b.write('RIFF',0);b.writeUInt32LE(36+pcm.byteLength,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(HZ,24);b.writeUInt32LE(HZ*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(pcm.byteLength,40);
fs.mkdirSync('page',{recursive:true});fs.writeFileSync('page/daisy-bell.wav',Buffer.concat([b,Buffer.from(pcm.buffer)]));
// mouth positions, each kept at least 90 ms by borrowing from the one after
let pos=[];const r3=x=>Math.round(x*1000)/1000;
seg.forEach((g,i)=>{const p=Mouth.of(g.p==='ɚ'?'ə':g.p)[0];if(i&&g.a-seg[i-1].b>.05)pos.push([seg[i-1].b,'rest']);pos.push([g.a,p])});pos.push([seg.at(-1).b,'rest']);
pos=pos.filter((p,i)=>!i||p[1]!==pos[i-1][1]);for(let i=1;i<pos.length;i++)pos[i][0]=Math.max(pos[i][0],pos[i-1][0]+.09);
words.forEach((w,i)=>{const m=syl.filter(s=>s.wi===i);w.a=r3(m[0].start);w.b=r3(m.at(-1).stop)});
let late=0;pos.forEach(p=>{p[0]=r3(p[0])});
fs.writeFileSync('page/song.js','/* The song as it is sung: when each word is on the lips, and when the mouth takes each position, in seconds. */\nwindow.SONG = {\n  words: '+JSON.stringify(words.map(w=>[w.w.replace("'",'’'),w.a,w.b]))+',\n  mouth: '+JSON.stringify(pos)+'\n};\n');
fs.writeFileSync('seg.json',JSON.stringify(seg.map(g=>[words[g.s.wi].w,g.p,r3(g.a),r3(g.b),g.s.note])));
export {plain,near,sm,out,syl,words,seg,pos,HZ,Q,LEAD,T,HISS,SHUT,frame,parts,level,read,rate,klatt};
