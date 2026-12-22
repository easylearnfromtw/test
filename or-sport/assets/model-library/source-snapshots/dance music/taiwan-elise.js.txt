
(()=>{'use strict';
// Public-domain Beethoven, WoO 59: independently synthesized street-chime arrangement.
// Each event is measured in the same pulse units as the rhythm game.
const id=100,bpm=150,sr=22050,pulse=60/bpm,total=128,events=[];
const phrase=[
 [0,76,1],[1,75,1],[2,76,1],[3,75,1],[4,76,1],[5,71,1],[6,74,1],[7,72,1],[8,69,2],
 [11,60,1],[12,64,1],[13,69,1],[14,71,2],[17,64,1],[18,68,1],[19,71,1],[20,72,2],
 [23,64,1],[24,76,1],[25,75,1],[26,76,1],[27,75,1],[28,76,1],[29,71,1],[30,74,1],[31,72,1],
 [32,69,2],[35,60,1],[36,64,1],[37,69,1],[38,71,2],[41,64,1],[42,72,1],[43,71,1],[44,69,3]
];
for(const start of [0,48])for(const [t,n,d] of phrase)events.push([start+t,n,d]);
for(const [t,n,d] of phrase)if(t<32)events.push([96+t,n,Math.min(d,128-96-t)]);
// A final A-minor resolution replaces the last two pulses.
events.splice(events.findIndex(e=>e[0]===126));events.push([126,69,2]);
const grid=Array.from({length:129},(_,i)=>Math.round(i*pulse*sr)/sr);
function melodyChart(difficulty,events,grid){
 const d=Math.max(1,Math.min(3,Number(difficulty)||1));
 const out=[],usedAt=Array(4).fill(-Infinity),freeAt=Array(4).fill(-Infinity);
 let last=-Infinity,previousLane=-1,holdEnd=-Infinity;
 const minGap=[0,.79,.39,.39][d],repeat=[0,.79,.79,.79][d];
 for(let j=0;j<events.length;j++){
  const [beat,pitch,duration]=events[j],t=grid[beat];
  if(beat<5||beat>125||t-last<minGap-1e-7)continue;
  // Normal keeps three of four quick melody attacks, leaving room for the next gesture.
  if(d===2&&beat%4===3&&t-last<.6)continue;
  const target=pitch>=75?3:pitch>=71?2:pitch>=68?1:0;
  const lanes=[0,1,2,3].filter(l=>t-usedAt[l]>=repeat-1e-7&&t-freeAt[l]>=.24-1e-7)
    .sort((a,b)=>(Math.abs(a-target)+(a===previousLane?.6:0))-(Math.abs(b-target)+(b===previousLane?.6:0)));
  if(!lanes.length)continue;
  const lane=lanes[0],next=events[j+1]?.[0]??128,active=t<holdEnd-1e-7;
  let length=0;
  // A sustained key follows an actual long melody note, never a fabricated duration.
  if(d>=2&&duration>=2&&beat+duration<=125&&beat+duration<=next&&!active&&t>=holdEnd+.3){
   length=duration;
  }
  out.push({beat,dir:lane,length,end:beat+length});
  usedAt[lane]=t;freeAt[lane]=grid[beat+length];
  if(length)holdEnd=grid[beat+length];
  // A rare double accent, only on a real melody onset with adequate spacing.
  if(d===3&&!active&&!length&&[5,24,48,72,96,120].includes(beat)&&lanes.length>1){
   const other=lanes.find(l=>Math.abs(l-lane)>=2);
   if(other!==undefined){out.push({beat,dir:other,length:0,end:beat});usedAt[other]=freeAt[other]=t}
  }
  previousLane=lane;last=t;
 }
 return out.sort((a,b)=>a.beat-b.beat||a.dir-b.dir);
}
let url=null;
function synthesize(){
 const frames=Math.round(total*pulse*sr),pcm=new Float32Array(frames);
 const hz=n=>440*Math.pow(2,(n-69)/12);
 function chime(beat,n,length,amp,kind){
  const start=Math.round(beat*pulse*sr),end=Math.min(frames,start+Math.round(length*pulse*sr));
  const freq=hz(n);
  for(let i=start;i<end;i++){
   const t=(i-start)/sr,left=(end-i)/sr,phase=2*Math.PI*freq*t;
   const env=Math.min(1,t/.006,left/.027)*Math.exp(-t*(kind===0?1.9:3.2));
   // Band-limited, bright electronic bell with a gently rounded buzzer tone.
   let v=kind===0?Math.sin(phase)+.32*Math.sin(3*phase)+.12*Math.sin(5*phase)+.045*Math.sin(7*phase):Math.sin(phase)+.16*Math.sin(2*phase);
   pcm[i]+=amp*env*v;
  }
 }
 for(const [t,n,d] of events)chime(t,n,d,.32,0);
 // Quiet original accompaniment; the recognizable street melody remains foremost.
 for(let p=0;p<128;p++){
  const local=p%48,root=local>=11&&local<17?52:local>=35&&local<42?52:45;
  if(p%2===0)chime(p,root,1.45,.095,1);
  else chime(p,root+7,.75,.055,1);
  // Light electronic pulse, even across melodic rests, anchors all gameplay beats.
  const at=Math.round(p*pulse*sr),dur=Math.round(.055*sr);
  for(let j=0;j<dur&&at+j<frames;j++){const t=j/sr;pcm[at+j]+=.035*Math.sin(2*Math.PI*(970*t-2200*t*t))*Math.exp(-t*90)*Math.min(1,t/.002)}
 }
 let peak=0;for(let i=0;i<frames;i++){pcm[i]*=Math.min(1,(frames-i)/(.2*sr));peak=Math.max(peak,Math.abs(pcm[i]))}
 const gain=Math.min(2,.91/Math.max(.001,peak));
 const buffer=new ArrayBuffer(44+frames*2),v=new DataView(buffer),str=(a,s)=>{for(let i=0;i<s.length;i++)v.setUint8(a+i,s.charCodeAt(i))};
 str(0,'RIFF');v.setUint32(4,buffer.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,frames*2,true);
 for(let i=0;i<frames;i++)v.setInt16(44+2*i,Math.round(Math.max(-1,Math.min(1,pcm[i]*gain))*32767),true);
 return buffer;
}
const wave=Array.from({length:125},(_,i)=>{const b=i*128/125;return events.some(([t,n,d])=>t<=b&&t+d>b)?52:29});
window.orchidElise={id,song:["台灣垃圾車（給愛麗絲）",'Taipei Dream',bpm,2,6,"L. van Beethoven / ORCHLD ASOCIATION"],wave,grid,events,chart(difficulty){return melodyChart(difficulty,events,grid)},synthesize,source(){if(!url)url=URL.createObjectURL(new Blob([synthesize()],{type:'audio/wav'}));return url}};
window.orchidAudio.grids[id]=grid;
})();