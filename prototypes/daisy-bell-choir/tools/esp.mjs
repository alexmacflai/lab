import mod from './vendor/espeak-ng/espeak-ng.js'; import data from './vendor/espeak-ng/espeak-ng-data.js';
const m=await mod({getPreloadedPackage:()=>Uint8Array.from(Buffer.from(data,'base64')).buffer});
const e=new m.eSpeakNGWorker(); 
export const rate=()=>e.get_samplerate();
export function read(text,voice='en-us',r=150){e.set_voice(voice);e.set_rate(r);const marks=[],heard=[];let end=0;
 e.synthesize(text,(a,ev)=>{for(const x of a)heard.push(x/32768);for(const v of ev){if(v.type==='phoneme'&&v.id)marks.push({id:v.id,t:v.audio_position/1000});if(v.type==='end')end=v.audio_position/1000}return false});
 marks.forEach((k,i)=>k.d=(marks[i+1]?.t??end)-k.t);return{marks,heard,end}}
