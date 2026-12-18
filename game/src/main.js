// main.js — input, mode flow (Campaign / Duel / Draft), screenshot staging.
// ?shot=start|play|draft|end&seed=N renders deterministic staged screens
// built with the real engine, for the dossier screenshots.
import { HEROES, BOSSES, RELICS, cardById } from './cards.js';
import { newRun, startBattle, playCard, endTurn, draftChoices, autopilot, log } from './engine.js';
import { titleHtml, battleHtml, draftHtml, endHtml } from './render.js';
import { sfx, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261218);
const G = { screen:'title', hero:HEROES[0], mode:'campaign', run:null, target:0,
  banner:'', fxText:'', muted:false, justPlayed:'', finalWon:false,
  best:Number(localStorage.getItem('aetherfall-best')||0),
  runs:Number(localStorage.getItem('aetherfall-runs')||0), draftLeft:0, draftTitle:'' };
const app = document.getElementById('app');

function render(){
  app.innerHTML = G.screen==='title' ? titleHtml(G)
    : G.screen==='battle' ? battleHtml(G)
    : G.screen==='draft' ? draftHtml(G) : endHtml(G);
  bind();
}
function beginRun(){
  G.run = newRun(G.hero, G.mode, seed + G.runs*7919);
  G.runs++; localStorage.setItem('aetherfall-runs', G.runs);
  if (G.mode==='draft'){ G.draftLeft=15; G.draftTitle='DRAFT — PICK 1 OF 3 (15 PICKS)';
    G.run.draftChoices = draftChoices(G.run,3); G.screen='draft'; }
  else { startBattle(G.run, BOSSES[G.mode==='duel'?7:0]); G.screen='battle';
    G.banner = G.mode==='duel' ? 'DUEL — READ THE INTENT' : 'BOSS 1/12 — '+BOSSES[0].name.toUpperCase(); }
  render();
}
function afterBattle(){
  const run=G.run;
  if (!run.battle.won){ finish(false); return; }
  sfx.win();
  if (G.mode==='duel' || run.node>=11){ finish(true); return; }
  if (run.node%3===2){ const pool=RELICS.filter(r=>!run.relics.includes(r.id));
    if(pool.length) run.relics.push(pool[(run.rng()*pool.length)|0].id); }
  G.draftTitle='VICTORY — DRAFT 1 CARD';
  run.draftChoices = draftChoices(run, run.relics.includes('relic-11')?4:3);
  G.screen='draft'; render();
}
function nextBoss(){
  const run=G.run; run.node++;
  startBattle(run, BOSSES[Math.min(run.node,11)]);
  G.banner=`BOSS ${run.node+1}/12 — ${BOSSES[Math.min(run.node,11)].name.toUpperCase()}`;
  G.target=0; G.screen='battle'; render();
}
function finish(won){
  G.finalWon=won; G.screen='end';
  if (G.run.score>G.best){ G.best=G.run.score; localStorage.setItem('aetherfall-best',G.best); }
  won?sfx.win():sfx.lose(); render();
}
function doPlay(i){
  const before=G.run.hp;
  const res=playCard(G.run,i,G.target);
  if(!res.ok){ G.banner=res.why.toUpperCase(); render(); return; }
  G.justPlayed=res.card.id; sfx.play();
  const fx=G.run.battle.fx.splice(0);
  const dmg=fx.filter(f=>f.kind==='dmg').reduce((a,f)=>a+f.amount,0);
  G.fxText = dmg?`-${dmg}`:res.card.name.toUpperCase();
  if(dmg) sfx.hit();
  G.banner='';
  render();
  setTimeout(()=>{G.fxText=''; if(G.screen==='battle')render();},900);
  if(G.run.battle.over) setTimeout(afterBattle,700);
  if(G.run.hp<before) sfx.hurt();
}
function doEndTurn(){
  endTurn(G.run); sfx.hurt();
  const fx=G.run.battle.fx.splice(0);
  const hurt=fx.filter(f=>f.kind==='hurt').reduce((a,f)=>a+f.amount,0);
  G.fxText=hurt?`-${hurt} HP`:'';
  render();
  setTimeout(()=>{G.fxText=''; if(G.screen==='battle')render();},900);
  if(G.run.battle.over) setTimeout(afterBattle,700);
}
function bind(){
  app.querySelectorAll('[data-hero]').forEach(el=>el.onclick=()=>{
    G.hero=HEROES.find(h=>h.id===el.dataset.hero); sfx.draw(); render(); });
  app.querySelectorAll('[data-mode]').forEach(el=>el.onclick=()=>{ G.mode=el.dataset.mode; render(); });
  const on=(id,fn)=>{const el=document.getElementById(id); if(el) el.onclick=fn;};
  on('startBtn',beginRun); on('againBtn',()=>{G.screen='title';render();});
  on('endTurnBtn',doEndTurn);
  on('muteBtn',()=>{G.muted=toggleMute();render();});
  on('potionBtn',()=>{ if(G.run.potions>0){G.run.potions--;
    G.run.hp=Math.min(G.run.maxHp,G.run.hp+12); log(G.run,'Potion: +12 HP.'); render();} });
  on('demoBtn',()=>{ const r=autopilot(G.run); G.fxText=r.won?'AUTOPILOT WINS':'AUTOPILOT FALLS';
    render(); setTimeout(afterBattle,800); });
  on('healBtn',()=>{ if(G.run.gold>=60){G.run.gold-=60;
    G.run.hp=Math.min(G.run.maxHp,G.run.hp+18); render();} });
  on('relicBtn',()=>{ const pool=RELICS.filter(r=>!G.run.relics.includes(r.id));
    if(G.run.gold>=120&&pool.length){G.run.gold-=120;
      G.run.relics.push(pool[(G.run.rng()*pool.length)|0].id); render();} });
  on('skipBtn',()=>{ if(G.draftLeft>0){G.draftLeft--; draftStep();} else nextBoss(); });
  app.querySelectorAll('[data-hand]').forEach(el=>{
    if(el.dataset.hand!=='') el.onclick=()=>doPlay(Number(el.dataset.hand)); });
  app.querySelectorAll('[data-enemy]').forEach(el=>el.onclick=()=>{
    G.target=Number(el.dataset.enemy); render(); });
  app.querySelectorAll('[data-pick]').forEach(el=>{
    if(el.dataset.pick!=='') el.onclick=()=>{
      G.run.deck.push(G.run.draftChoices[Number(el.dataset.pick)]); sfx.play();
      if(G.draftLeft>0){ G.draftLeft--; draftStep(); } else nextBoss(); }; });
}
function draftStep(){
  if(G.draftLeft<=0){ G.run.node=7; nextBoss(); return; }
  G.draftTitle=`DRAFT — PICK 1 OF 3 (${G.draftLeft} PICKS LEFT)`;
  G.run.draftChoices=draftChoices(G.run,3); render();
}
document.addEventListener('keydown',e=>{
  if(e.key==='m'||e.key==='M'){ G.muted=toggleMute(); render(); return; }
  if(G.screen==='title'&&e.key==='Enter') beginRun();
  else if(G.screen==='end'&&e.key==='Enter'){ G.screen='title'; render(); }
  else if(G.screen==='battle'){
    if(e.key===' '){ e.preventDefault(); doEndTurn(); }
    const n=Number(e.key); if(n>=1&&n<=9&&G.run.battle.hand[n-1]) doPlay(n-1);
  }
});

// ---- deterministic screenshot staging (real engine, staged mid-climax) ----
function stage(shot){
  G.hero=HEROES[0]; G.mode='campaign';
  G.run=newRun(G.hero,'campaign',seed);
  const run=G.run;
  run.node=11; run.gold=342; run.score=4875; run.wins=11; run.potions=2;
  run.hp=41; run.maxHp=84;
  run.relics=['relic-0','relic-4','relic-6','relic-12','relic-16'];
  run.deck=['ember-9','ember-5','ember-7','ember-13','tide-9','thorn-8','void-9','ember-1',
    'ember-2','tide-2','thorn-5','void-5','ember-8','tide-13','ember-16','void-15','thorn-16','ember-0'];
  if(shot==='start'){ G.screen='title'; }
  else if(shot==='draft'){ run.node=5; run.draftChoices=['ember-9','tide-13','void-9'];
    G.draftTitle='VICTORY — DRAFT 1 CARD'; G.screen='draft'; }
  else if(shot==='end'){ run.score=6420; run.wins=12; run.hp=23; G.finalWon=true; G.best=6420; G.runs=7;
    G.screen='end'; }
  else { // play: the climax frame — final boss, minions, statuses, full hand
    startBattle(run,BOSSES[11],{minions:[['Void Acolyte',26,'void'],['Ember Herald',31,'ember']]});
    const b=run.battle; b.turn=7; b.energy=3; b.block=14; b.strength=3; b.thorns=3;
    b.powers.blockPerTurn=4;
    b.enemies[0].hp=58; b.enemies[0].status={burn:6,poison:4,frost:2,shock:3,vuln:2,weak:1};
    b.enemies[0].intent={kind:'attack',amount:24,label:'⚔ Attack 24'};
    b.enemies[1].hp=17; b.enemies[1].status.poison=5;
    b.enemies[1].intent={kind:'hex',amount:1,label:'✦ Hex: Weak + Vulnerable'};
    b.enemies[2].hp=22; b.enemies[2].status.burn=4;
    b.enemies[2].intent={kind:'attack',amount:13,label:'⚔ Attack 13'};
    b.allies=[{name:'Coal Golem',atk:10,hp:11,maxHp:17,icon:'♜'},
              {name:'Leviathan',atk:12,hp:9,maxHp:15,icon:'♝'}];
    b.hand=['ember-9','ember-7','tide-9','thorn-8','void-5','ember-3','ember-16'];
    b.drawPile=run.deck.slice(0,9); b.discard=run.deck.slice(9,14); b.exhaustPile=['ember-17'];
    run.log=['Meteor Psalm hits for 31 — Burn 6, Vulnerable!','Coal Golem slams the Sovereign.',
      'Sovereign telegraphs Attack 24 — block or freeze it.'];
    G.banner='FINAL BOSS 12/12 — AETHERFALL SOVEREIGN';
    G.fxText='-31 CRITICAL';
    G.screen='battle';
  }
  render();
}
const shot=params.get('shot');
if(shot) stage(shot); else render();
window.__aetherfall={G,beginRun,doPlay,doEndTurn,autopilot,cardById};
