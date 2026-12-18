// audio.js — synthesized WebAudio: card snaps, hits, victory arpeggio. No files.
let ctx=null, muted=false;
export function toggleMute(){ muted=!muted; return muted; }
function ac(){ if(!ctx) ctx=new (window.AudioContext||window.webkitAudioContext)(); return ctx; }
function tone(freq,dur,type='sine',gain=0.08,when=0){
  if(muted) return; try{ const a=ac(),o=a.createOscillator(),g=a.createGain();
    o.type=type; o.frequency.value=freq; g.gain.setValueAtTime(gain,a.currentTime+when);
    g.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+when+dur);
    o.connect(g).connect(a.destination); o.start(a.currentTime+when); o.stop(a.currentTime+when+dur);
  }catch(e){/* audio is decoration */}
}
export const sfx = {
  play:()=>{tone(520,.09,'triangle',.07);tone(780,.12,'triangle',.05,.04);},
  hit:()=>tone(140,.16,'sawtooth',.09),
  hurt:()=>tone(90,.25,'sawtooth',.1),
  block:()=>tone(300,.12,'square',.05),
  draw:()=>tone(660,.06,'sine',.04),
  win:()=>[523,659,784,1046].forEach((f,i)=>tone(f,.35,'triangle',.09,i*.13)),
  lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.4,'sine',.09,i*.16)),
};
