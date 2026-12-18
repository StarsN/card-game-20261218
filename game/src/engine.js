// engine.js — deterministic combat core: energy, block, 6 status effects,
// summons, powers, relics, enemy intents. Seeded RNG, no Math.random in rules.
import { CARDS, cardById, starterDeck } from './cards.js';
export function makeRng(seed){ let s = seed>>>0 || 1;
  return ()=>{ s ^= s<<13; s ^= s>>>17; s ^= s<<5; s>>>=0; return s/4294967296; }; }
export const shuffle = (a,rng)=>{ for(let i=a.length-1;i>0;i--){const j=(rng()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];} return a; };
const blankStatus = ()=>({burn:0,poison:0,frost:0,shock:0,vuln:0,weak:0});

export function newRun(hero, mode, seed){
  const rng = makeRng(seed);
  return { hero, mode, seed, rng, screen:'battle', node:0, gold:90, score:0,
    hp:hero.hp, maxHp:hero.hp, deck:starterDeck(hero.school), relics:[], potions:2,
    wins:0, losses:0, log:[], battle:null, draftChoices:[], message:'' };
}
export function startBattle(run, boss, opts={}){
  const rng = run.rng;
  const deck = shuffle([...run.deck], rng);
  const b = { boss, turn:1, energy:3, maxEnergy:3, hand:[], drawPile:deck, discard:[], exhaustPile:[],
    block: run.relics.includes('relic-1')?8:0, strength:0, thorns:0,
    powers:{blockPerTurn:0,drawPerTurn:0,healPerTurn:0,poisonPerTurn:0,shockPerTurn:0},
    allies: run.hero.id==='sylas' ? [{name:'Wolf',atk:3,hp:5,maxHp:5,icon:'♞'}] : [],
    enemies:[{name:boss.name, hp:boss.hp, maxHp:boss.hp, school:boss.school, icon:boss.icon,
      block:0, status:blankStatus(), intent:null, strength:0}],
    playedThisTurn:0, over:false, won:false, fx:[] };
  if (opts.minions) for (const m of opts.minions)
    b.enemies.push({name:m[0],hp:m[1],maxHp:m[1],school:m[2],icon:'♟',block:0,status:blankStatus(),intent:null,strength:0});
  run.battle = b;
  drawCards(run, run.hero.id==='mira'?6:5);
  rollIntents(run);
  log(run, `${boss.name} blocks the ascent. Read its intent, then strike.`);
  return b;
}
export function log(run,msg){ run.log.unshift(msg); run.log = run.log.slice(0,7); }
export function drawCards(run,n){
  const b=run.battle;
  for(let i=0;i<n;i++){
    if(!b.drawPile.length){ b.drawPile=shuffle(b.discard,run.rng); b.discard=[]; }
    if(!b.drawPile.length) break;
    if(b.hand.length<10) b.hand.push(b.drawPile.pop());
  }
}
function damage(run, target, amount, source){
  let dmg = amount;
  if (target.status?.vuln>0) dmg = Math.ceil(dmg*1.5);
  if (target.block>0){ const absorbed=Math.min(target.block,dmg); target.block-=absorbed; dmg-=absorbed; }
  target.hp -= dmg;
  run.battle.fx.push({kind:'dmg', target:target.name, amount:dmg, source});
  return dmg;
}
export function cardCost(run, card){
  if (run.hero.id==='nox' && run.battle.playedThisTurn===0) return 0;
  return card.cost;
}
export function playCard(run, handIndex, targetIndex=0){
  const b=run.battle; if(!b||b.over) return {ok:false,why:'battle over'};
  const id=b.hand[handIndex]; if(!id) return {ok:false,why:'no card'};
  const card=cardById(id), cost=cardCost(run,card);
  if (cost>b.energy) return {ok:false,why:'not enough energy'};
  b.energy-=cost; b.playedThisTurn++;
  b.hand.splice(handIndex,1);
  const fx=card.fx, alive=b.enemies.filter(e=>e.hp>0);
  const target=alive[Math.min(targetIndex,alive.length-1)] || b.enemies[0];
  const targets = fx.all? alive : [target];
  if (fx.dmg){ const hits=fx.hits||1;
    for(let h=0;h<hits;h++) for(const t of targets)
      damage(run,t,fx.dmg+b.strength+(b.playedThisTurn===1&&run.relics.includes('relic-12')?4:0),card.name); }
  for(const t of targets){ for(const s of ['burn','poison','frost','shock','vuln','weak'])
    if(fx[s]) t.status[s]+=fx[s]; }
  if(fx.block) b.block+=fx.block;
  if(fx.draw) drawCards(run,fx.draw);
  if(fx.energy) b.energy+=fx.energy;
  if(fx.heal) run.hp=Math.min(run.maxHp,run.hp+fx.heal);
  if(fx.self) run.hp-=fx.self;
  if(fx.strength) b.strength+=fx.strength;
  if(fx.thorns) b.thorns+=fx.thorns;
  for(const p of ['blockPerTurn','drawPerTurn','healPerTurn','poisonPerTurn','shockPerTurn'])
    if(fx[p]) b.powers[p]+=fx[p];
  if(fx.summon){ const bonus=run.relics.includes('relic-14')?3:0;
    b.allies.push({name:card.name.replace(/^(Summon )/,''),atk:fx.summon[0]+(run.relics.includes('relic-4')?1:0),
      hp:fx.summon[1]+bonus,maxHp:fx.summon[1]+bonus,icon:card.art}); }
  if(fx.buffAllies) b.allies.forEach(a=>a.atk+=fx.buffAllies);
  if(fx.discard && b.hand.length) b.discard.push(b.hand.shift());
  (fx.exhaust?b.exhaustPile:b.discard).push(id);
  if(fx.exhaust && run.relics.includes('relic-15')) drawCards(run,1);
  run.score += 10 + cost*5;
  log(run, `Played ${card.name}.`);
  checkEnd(run);
  return {ok:true, card};
}
export function rollIntents(run){
  const b=run.battle;
  for(const e of b.enemies){ if(e.hp<=0){e.intent=null;continue;}
    const r=run.rng(), tier=b.boss.tier||3;
    if (e.status.frost>=3){ e.intent={kind:'frozen',label:'❄ FROZEN — skips'}; e.status.frost-=3; }
    else if (r<0.55) e.intent={kind:'attack',amount:4+Math.round(tier*0.9)+((run.rng()*4)|0)+e.strength,label:''};
    else if (r<0.72) e.intent={kind:'block',amount:6+tier,label:''};
    else if (r<0.87) e.intent={kind:'buff',amount:2,label:'▲ +2 Strength'};
    else e.intent={kind:'hex',amount:1,label:'✦ Hex: Weak + Vulnerable'};
    if(e.intent.kind==='attack') e.intent.label=`⚔ Attack ${e.intent.amount}`;
    if(e.intent.kind==='block') e.intent.label=`⛨ Block ${e.intent.amount}`;
  }
}
function tickStatuses(run){
  const b=run.battle;
  for(const e of b.enemies){ if(e.hp<=0) continue; const s=e.status;
    if(s.burn){ damage(run,e,s.burn+(run.hero.id==='kael'?1:0),'Burn'); s.burn=Math.max(0,s.burn-1); }
    if(s.poison){ damage(run,e,s.poison,'Poison'); s.poison=Math.max(0,s.poison-1); }
    if(s.shock){ damage(run,e,s.shock+(run.relics.includes('relic-8')?2:0),'Shock'); s.shock=0; }
    if(s.vuln) s.vuln--; if(s.weak) s.weak--;
    if(b.powers.poisonPerTurn) s.poison+=b.powers.poisonPerTurn;
    if(b.powers.shockPerTurn) s.shock+=b.powers.shockPerTurn;
  }
}
export function endTurn(run){
  const b=run.battle; if(!b||b.over) return;
  // Allies strike the front enemy.
  for(const a of b.allies){ const t=b.enemies.find(e=>e.hp>0); if(t) damage(run,t,a.atk,a.name); }
  checkEnd(run); if(b.over) return;
  tickStatuses(run); checkEnd(run); if(b.over) return;
  // Enemies act on their telegraphed intent — readable, counterable.
  for(const e of b.enemies){ if(e.hp<=0||!e.intent) continue; const it=e.intent;
    if(it.kind==='attack'){ let amt=it.amount; if(e.status.weak>0) amt=Math.ceil(amt*0.75);
      if(run.relics.includes('relic-16')) amt=Math.max(0,amt-2);
      const absorbed=Math.min(b.block,amt); b.block-=absorbed; run.hp-=(amt-absorbed);
      b.fx.push({kind:'hurt',amount:amt-absorbed,source:e.name});
      if(b.thorns) damage(run,e,b.thorns,'Thorns');
      if(run.relics.includes('relic-10')) damage(run,e,3,'Mirror Shield');
    } else if(it.kind==='block') e.block+=it.amount;
    else if(it.kind==='buff') e.strength+=it.amount;
    else if(it.kind==='hex'){ b.hexed=(b.hexed||0)+1; }
    log(run, `${e.name}: ${it.label}.`);
  }
  if(run.hp<=0){ if(run.relics.includes('relic-7')&&!run.revived){run.revived=true;run.hp=Math.ceil(run.maxHp*0.3);log(run,'Phoenix Feather revives you!');}
    else { b.over=true; b.won=false; run.losses++; return; } }
  b.discard.push(...b.hand); b.hand=[];
  b.turn++; b.playedThisTurn=0; b.energy=b.maxEnergy;
  if(!run.relics.includes('relic-13')) b.block=0;
  b.block+=b.powers.blockPerTurn;
  if(b.powers.healPerTurn) run.hp=Math.min(run.maxHp,run.hp+b.powers.healPerTurn);
  drawCards(run,5+b.powers.drawPerTurn);
  rollIntents(run);
  checkEnd(run);
}
export function checkEnd(run){
  const b=run.battle; if(!b||b.over) return;
  if(b.enemies.every(e=>e.hp<=0)){ b.over=true; b.won=true; run.wins++;
    run.score+=200+(b.boss.tier||1)*50; run.gold+=Math.round((30+(b.boss.tier||1)*8)*(run.relics.includes('relic-5')?1.4:1));
    run.hp=Math.min(run.maxHp,run.hp+6); // victory breather
    if(run.relics.includes('relic-2')) run.hp=Math.min(run.maxHp,run.hp+4);
  }
  if(run.hp<=0){ b.over=true; b.won=false; run.losses++; }
}
export function draftChoices(run,n=3){
  const pool=CARDS.filter(c=>c.rarity!=='common'||run.rng()<0.6);
  const out=[]; while(out.length<n){ const c=pool[(run.rng()*pool.length)|0];
    if(!out.includes(c.id)) out.push(c.id); }
  return out;
}
// Headless autopilot: greedy policy used for validation (and the Demo button).
export function autopilot(run, maxTurns=60){
  let turns=0;
  while(run.battle && !run.battle.over && turns<maxTurns){
    let guard=0;
    while(guard++<12){ const b=run.battle;
      const idx=b.hand.findIndex(id=>cardCost(run,cardById(id))<=b.energy);
      if(idx<0) break; playCard(run,idx,0); if(b.over) break; }
    if(run.battle.over) break;
    endTurn(run); turns++;
  }
  return {won:!!run.battle?.won, turns, hp:run.hp, score:run.score};
}
