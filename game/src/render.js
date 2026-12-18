// render.js — every screen as DOM: title, climax battle table, draft, end.
// Cards are real DOM so values stay legible at thumbnail size.
import { SCHOOLS, HEROES, RELICS, BOSSES, cardById, CARDS } from './cards.js';
import { cardCost } from './engine.js';
const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export function cardHtml(id, opts={}){
  const c=cardById(id), s=SCHOOLS[c.school];
  return `<div class="card rar-${c.rarity} ${opts.cls||''}" data-hand="${opts.hand??''}" data-pick="${opts.pick??''}"
    style="--school:${s.color};--dark:${s.dark};transform:rotate(${opts.rot||0}deg) translateY(${opts.lift||0}px)">
    <div class="cost">${opts.cost??c.cost}</div>
    <div class="cname">${esc(c.name)}</div>
    <div class="cart"><span class="cartIcon">${c.art}</span><span class="cartSchool">${s.icon} ${s.name}</span></div>
    <div class="ctype">${c.type.toUpperCase()} · ${c.rarity.toUpperCase()}</div>
    <div class="ctext">${esc(c.text)}</div></div>`;
}
function hpBar(hp,max,cls=''){ const p=Math.max(0,Math.min(100,hp/max*100));
  return `<div class="hpbar ${cls}"><div style="width:${p}%"></div><span>${Math.max(0,hp)} / ${max} HP</span></div>`; }
function statusChips(st){ const names={burn:'🔥 Burn',poison:'☠ Poison',frost:'❄ Frost',shock:'⚡ Shock',vuln:'◎ Vuln',weak:'↓ Weak'};
  return Object.entries(st).filter(([,v])=>v>0).map(([k,v])=>`<span class="chip st-${k}">${names[k]} ${v}</span>`).join(''); }

export function titleHtml(G){
  return `<div class="screen title">
   <div class="titleGlow"></div>
   <h1>AETHERFALL</h1>
   <div class="tagline">72 CARDS · 4 SCHOOLS · 3 MODES · 12 BOSSES · 18 RELICS</div>
   <p class="sub">A deckbuilding card battler. Read the enemy intent, spend 3 energy,
   stack Burn / Poison / Frost / Shock, summon allies, draft a deck that breaks the Sovereign.</p>
   <div class="heroes">${HEROES.map(h=>{const s=SCHOOLS[h.school];return `
     <button class="hero ${G.hero.id===h.id?'sel':''}" data-hero="${h.id}" style="--school:${s.color}">
       <div class="heroIcon">${h.icon}</div><b>${h.name}</b><i>${h.title}</i>
       <span>${s.icon} ${s.name} · ${h.hp} HP</span><small>${h.passive}</small></button>`;}).join('')}</div>
   <div class="modes">
     <button data-mode="campaign" class="${G.mode==='campaign'?'sel':''}">⚔ CAMPAIGN<small>12-boss ascent · draft after every win</small></button>
     <button data-mode="duel" class="${G.mode==='duel'?'sel':''}">♞ DUEL<small>one brutal rival, full intent shown</small></button>
     <button data-mode="draft" class="${G.mode==='draft'?'sel':''}">★ DRAFT<small>pick 15 cards, then boss rush</small></button>
   </div>
   <button class="bigBtn" id="startBtn">▶ &nbsp;BEGIN THE ASCENT&nbsp; <small>(Enter)</small></button>
   <div class="howto">Click a card to play it · 1–9 play hand · Space ends turn · click an enemy to target ·
   Block absorbs damage · Vulnerable = +50% taken · Frost 3 = enemy skips · M mute</div>
   <div class="schoolStrip">${Object.values(SCHOOLS).map(s=>`<span style="color:${s.color}">${s.icon} ${s.name} — ${s.blurb}</span>`).join('')}</div>
  </div>`;
}

export function battleHtml(G){
  const run=G.run, b=run.battle, hero=run.hero, s=SCHOOLS[hero.school];
  const hand=b.hand.map((id,i)=>{const c=cardById(id),cost=cardCost(run,c);
    const mid=(b.hand.length-1)/2;
    return cardHtml(id,{hand:i,cost,rot:(i-mid)*3,lift:Math.abs(i-mid)*6,
      cls:(cost>b.energy?'unplayable':'playable')+(G.justPlayed===id?' justPlayed':'')});}).join('');
  const enemies=b.enemies.map((e,i)=>{const es=SCHOOLS[e.school];return `
    <div class="enemy ${e.hp<=0?'dead':''} ${G.target===i?'targeted':''}" data-enemy="${i}" style="--school:${es.color}">
      <div class="intent">${e.hp>0?esc(e.intent?.label||''):''}</div>
      <div class="enemyIcon">${e.icon}</div><b>${esc(e.name)}</b>
      <span class="eschool">${es.icon} ${es.name}${e.block?` · ⛨ ${e.block}`:''}${e.strength?` · ▲ Str ${e.strength}`:''}</span>
      ${hpBar(e.hp,e.maxHp,'enemyHp')}<div class="chips">${statusChips(e.status)}</div></div>`;}).join('');
  const allies=b.allies.map(a=>`<div class="ally"><div class="allyIcon">${a.icon}</div><b>${esc(a.name)}</b>
    <span>⚔ ${a.atk}</span>${hpBar(a.hp,a.maxHp,'allyHp')}</div>`).join('');
  const map=BOSSES.map((boss,i)=>`<span class="node ${i<run.node?'done':i===run.node?'now':''}" title="${boss.name}">${boss.icon}</span>`).join('<i class="link"></i>');
  return `<div class="screen battle">
   <header class="topbar">
     <div class="brand">AETHERFALL <small>72 CARDS · 4 SCHOOLS · 3 MODES</small></div>
     <div class="map">${map}</div>
     <div class="resources"><span>★ Score ${run.score}</span><span>◉ ${run.gold} gold</span>
       <span>🧪 ${run.potions}</span><span>Turn ${b.turn}</span>
       <button id="muteBtn">${G.muted?'🔇':'🔊'}</button></div>
   </header>
   ${G.banner?`<div class="banner">${esc(G.banner)}</div>`:''}
   <section class="enemyRow">${enemies}</section>
   <section class="midRow">
     <div class="heroPanel" style="--school:${s.color}">
       <div class="heroIcon big">${hero.icon}</div>
       <div><b>${hero.name}</b> <i>${hero.title}</i><br><span>${s.icon} ${s.name} · ${hero.passive}</span>
       ${hpBar(run.hp,run.maxHp,'heroHp')}
       <div class="chips">${b.block?`<span class="chip">⛨ Block ${b.block}</span>`:''}
       ${b.strength?`<span class="chip">▲ Strength ${b.strength}</span>`:''}
       ${b.thorns?`<span class="chip">✦ Thorns ${b.thorns}</span>`:''}
       ${Object.entries(b.powers).filter(([,v])=>v>0).map(([k,v])=>`<span class="chip">★ ${k} ${v}</span>`).join('')}</div></div>
       <div class="energy"><b>${b.energy}</b><span>/ ${b.maxEnergy}<br>ENERGY</span></div>
     </div>
     <div class="allyRow">${allies||'<div class="noAlly">No allies — summon cards call them here</div>'}</div>
     <div class="piles"><span>🂠 Draw<br><b>${b.drawPile.length}</b></span>
       <span>Discard<br><b>${b.discard.length}</b></span><span>Exhaust<br><b>${b.exhaustPile.length}</b></span>
       <span>Deck<br><b>${run.deck.length}</b></span></div>
   </section>
   <section class="handRow">${hand||'<div class="noAlly">Hand empty — end the turn</div>'}</section>
   <footer class="actionBar">
     <div class="log">${run.log.slice(0,3).map(l=>`<div>${esc(l)}</div>`).join('')}</div>
     <div class="relics">${run.relics.map(id=>{const r=RELICS.find(x=>x.id===id);
       return `<span class="relic" title="${esc(r.name)}: ${esc(r.text)}">${r.icon} ${esc(r.name)}</span>`;}).join('')||'<span class="relic dim">No relics yet — bosses drop them</span>'}</div>
     <button id="potionBtn" ${run.potions?'':'disabled'}>🧪 Potion +12 HP</button>
     <button id="demoBtn">▶ Autopilot</button>
     <button class="bigBtn" id="endTurnBtn">END TURN ⏭ <small>(Space)</small></button>
   </footer>
   ${G.fxText?`<div class="fxBurst">${esc(G.fxText)}</div>`:''}
  </div>`;
}

export function draftHtml(G){
  const run=G.run;
  const choices=run.draftChoices.map((id,i)=>cardHtml(id,{pick:i,cls:'pickable'})).join('');
  const deckCount={}; run.deck.forEach(id=>deckCount[id]=(deckCount[id]||0)+1);
  const deckList=Object.entries(deckCount).map(([id,n])=>{const c=cardById(id);
    return `<span style="color:${SCHOOLS[c.school].color}">${SCHOOLS[c.school].icon} ${esc(c.name)} ×${n}</span>`;}).join('');
  return `<div class="screen draft">
   <h2>${G.draftTitle||'VICTORY — DRAFT 1 CARD'}</h2>
   <div class="tagline">DECK ${run.deck.length} CARDS · ◉ ${run.gold} GOLD · ★ ${run.score} · ${run.hp}/${run.maxHp} HP · BOSS ${Math.min(run.node+1,12)}/12 NEXT</div>
   <div class="draftRow">${choices}</div>
   <div class="draftActions">
     <button id="healBtn">✚ Rest: heal 18 (60 gold)</button>
     <button id="relicBtn">★ Buy a relic (120 gold)</button>
     <button id="skipBtn">Skip draft → next boss</button>
   </div>
   <div class="deckList"><b>YOUR DECK</b>${deckList}</div>
   <div class="relics">${run.relics.map(id=>{const r=RELICS.find(x=>x.id===id);
     return `<span class="relic">${r.icon} ${esc(r.name)} — ${esc(r.text)}</span>`;}).join('')}</div>
  </div>`;
}

export function endHtml(G){
  const run=G.run, won=G.finalWon;
  return `<div class="screen end ${won?'won':'lost'}">
   <div class="endIcon">${won?'♛':'♟'}</div>
   <h1>${won?'THE SOVEREIGN FALLS':'THE ASCENT ENDS'}</h1>
   <div class="tagline">${won?'VICTORY':'DEFEAT'} · ${run.hero.name} THE ${run.hero.title.toUpperCase()} · ${run.mode.toUpperCase()} MODE</div>
   <div class="endStats">
     <span><b>${run.score}</b>Score</span><span><b>${run.wins}</b>Bosses beaten</span>
     <span><b>${run.deck.length}</b>Cards drafted</span><span><b>${run.relics.length}</b>Relics</span>
     <span><b>${Math.max(0,run.hp)}/${run.maxHp}</b>HP left</span><span><b>${run.gold}</b>Gold</span>
   </div>
   <div class="chronicle">
     <div class="chron winChron"><b>♛ HALL OF VICTORY</b><span>Beat all 12 bosses to crown the run.
       Best score is kept in this browser.</span><strong>Best: ${G.best}</strong></div>
     <div class="chron loseChron"><b>♟ HALL OF THE FALLEN</b><span>Every defeat still drafts knowledge:
       read intents, block the big hits, freeze at 3 Frost.</span><strong>Runs: ${G.runs}</strong></div>
   </div>
   <div class="deckList"><b>FINAL DECK</b>${run.deck.map(id=>{const c=cardById(id);
     return `<span style="color:${SCHOOLS[c.school].color}">${SCHOOLS[c.school].icon} ${esc(c.name)}</span>`;}).join('')}</div>
   <button class="bigBtn" id="againBtn">↻ &nbsp;NEW RUN&nbsp; <small>(Enter)</small></button>
  </div>`;
}
export const poolSize = CARDS.length;
