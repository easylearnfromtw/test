/* Original arc control and viewport composition for OR-sport. */
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const MAX_POWER=1.25;
export function arcPoint(value){const a=clamp(value,0,MAX_POWER)/MAX_POWER*Math.PI;return {x:24+60*Math.sin(a),y:78+60*Math.cos(a)}}
export function arcPower(x,y){const a=Math.atan2(Math.max(0,x-24),y-78);return clamp(a/Math.PI*MAX_POWER,0,MAX_POWER)}
export function timingResult(power,cursor){const miss=clamp(cursor,-.35,1.25),quality=clamp(1-Math.abs(miss)*1.15,.25,1);return{power:power*(.72+.28*quality),error:miss*.22,quality,label:Math.abs(miss)<=.055?'PERFECT':Math.abs(miss)<=.15?'GREAT':Math.abs(miss)<=.32?'GOOD':'MISS'}}
export function scoreRelative(strokes,par){const n=strokes-par;return n===0?'E':n>0?'+'+n:String(n)}
export function addressCamera(aspect,charge=0){const narrow=aspect<.9;return {behind:narrow?10.8:aspect<1.35?8.4:7.3,side:narrow?2.1:3.4,elevation:narrow?4.0:3.0,lookAhead:narrow?3.5:4.6,lookHeight:1.15,fov:narrow?55:50,zoom:Math.max(0,Math.min(1,charge))*1.5}}
