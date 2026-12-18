// cards.js — the 72-card pool: 4 schools x 18 cards, 18 relics, 4 heroes.
// Every card is data: cost, type, rarity and an effect list the engine resolves.
export const SCHOOLS = {
  ember: { name: 'Ember Court', icon: '◆', color: '#ff7a3c', dark: '#7a2b12', blurb: 'Burn stacks. Fire feeds on fire.' },
  tide:  { name: 'Tide Covenant', icon: '●', color: '#39c2ff', dark: '#0d4a6e', blurb: 'Frost, block and endless draw.' },
  thorn: { name: 'Thornwild', icon: '▲', color: '#7ee06a', dark: '#26551c', blurb: 'Poison, summons and regrowth.' },
  void:  { name: 'Void Choir', icon: '■', color: '#c792ff', dark: '#46206e', blurb: 'Shock, exhaust and stolen strength.' },
};
// [name, cost, type, rarity, effects, text]
const RAW = {
ember: [
 ['Cinder Jab',0,'attack','common',{dmg:4},'Deal 4.'],
 ['Flame Lash',1,'attack','common',{dmg:7,burn:2},'Deal 7. Apply 2 Burn.'],
 ['Ashen Guard',1,'skill','common',{block:8},'Gain 8 Block.'],
 ['Kindle',0,'skill','common',{energy:1,exhaust:1},'Gain 1 Energy. Exhaust.'],
 ['Ember Imp',1,'summon','common',{summon:[5,4]},'Summon a 5/4 Ember Imp.'],
 ['Pyrebrand',2,'attack','uncommon',{dmg:11,burn:3},'Deal 11. Apply 3 Burn.'],
 ['Magma Skin',1,'power','uncommon',{thorns:3},'Power: attackers take 3.'],
 ['Wildfire',2,'attack','uncommon',{dmg:6,all:1,burn:2},'Deal 6 to ALL enemies. 2 Burn.'],
 ['Furnace Heart',2,'power','rare',{strength:2},'Power: +2 Strength.'],
 ['Meteor Psalm',3,'attack','rare',{dmg:22,burn:4},'Deal 22. Apply 4 Burn.'],
 ['Phoenix Oath',2,'skill','rare',{heal:10,draw:2},'Heal 10. Draw 2.'],
 ['Blast Furnace',1,'skill','uncommon',{discard:1,energy:2},'Discard 1. Gain 2 Energy.'],
 ['Searing Combo',1,'attack','uncommon',{dmg:3,hits:3},'Deal 3 three times.'],
 ['Coal Golem',3,'summon','rare',{summon:[9,14]},'Summon a 9/14 Coal Golem.'],
 ['Ignition Rite',1,'skill','common',{burn:5},'Apply 5 Burn.'],
 ['Dragon Breath',2,'attack','uncommon',{dmg:9,weak:1},'Deal 9. Apply 1 Weak.'],
 ['Solar Flare',3,'attack','rare',{dmg:16,all:1},'Deal 16 to ALL enemies.'],
 ['Last Ember',0,'attack','rare',{dmg:12,exhaust:1,self:3},'Deal 12. Take 3. Exhaust.'],
],
tide: [
 ['Frost Needle',0,'attack','common',{dmg:3,frost:1},'Deal 3. Apply 1 Frost.'],
 ['Tidal Slam',1,'attack','common',{dmg:8},'Deal 8.'],
 ['Ice Wall',1,'skill','common',{block:10},'Gain 10 Block.'],
 ['Deep Breath',0,'skill','common',{draw:2,exhaust:1},'Draw 2. Exhaust.'],
 ['Reef Guardian',2,'summon','common',{summon:[4,12]},'Summon a 4/12 Reef Guardian.'],
 ['Glacier Spike',2,'attack','uncommon',{dmg:13,frost:2},'Deal 13. Apply 2 Frost.'],
 ['Frozen Aegis',2,'power','uncommon',{blockPerTurn:4},'Power: gain 4 Block each turn.'],
 ['Maelstrom',2,'attack','uncommon',{dmg:7,all:1,draw:1},'Deal 7 to ALL. Draw 1.'],
 ['Abyssal Mind',2,'power','rare',{drawPerTurn:1},'Power: draw +1 each turn.'],
 ['Absolute Zero',3,'attack','rare',{dmg:18,frost:4},'Deal 18. Apply 4 Frost.'],
 ['Healing Rain',1,'skill','uncommon',{heal:8,block:5},'Heal 8. Gain 5 Block.'],
 ['Undertow',1,'skill','common',{vuln:2},'Apply 2 Vulnerable.'],
 ['Wave Rider',1,'attack','uncommon',{dmg:5,draw:1},'Deal 5. Draw 1.'],
 ['Leviathan',3,'summon','rare',{summon:[12,12]},'Summon a 12/12 Leviathan.'],
 ['Permafrost',1,'skill','uncommon',{block:7,frost:2},'Gain 7 Block. 2 Frost.'],
 ['Riptide',2,'attack','uncommon',{dmg:6,hits:2},'Deal 6 twice.'],
 ['Tsunami Decree',3,'attack','rare',{dmg:14,all:1,frost:2},'Deal 14 to ALL. 2 Frost.'],
 ['Mirror Lake',0,'skill','rare',{block:6,draw:1,exhaust:1},'Gain 6 Block. Draw 1. Exhaust.'],
],
thorn: [
 ['Thorn Dart',0,'attack','common',{dmg:3,poison:2},'Deal 3. Apply 2 Poison.'],
 ['Vine Whip',1,'attack','common',{dmg:7,poison:1},'Deal 7. Apply 1 Poison.'],
 ['Barkskin',1,'skill','common',{block:9},'Gain 9 Block.'],
 ['Seedling',0,'summon','common',{summon:[2,3]},'Summon a 2/3 Seedling.'],
 ['Wolf Companion',2,'summon','common',{summon:[7,6]},'Summon a 7/6 Wolf.'],
 ['Venom Bloom',1,'skill','uncommon',{poison:6},'Apply 6 Poison.'],
 ['Photosynthesis',1,'power','uncommon',{healPerTurn:3},'Power: heal 3 each turn.'],
 ['Bramble Storm',2,'attack','uncommon',{dmg:5,all:1,poison:2},'Deal 5 to ALL. 2 Poison.'],
 ['Ancient Treant',3,'summon','rare',{summon:[8,20]},'Summon an 8/20 Treant.'],
 ['Plague Garden',2,'power','rare',{poisonPerTurn:3},'Power: enemies gain 3 Poison/turn.'],
 ['Regrowth',1,'skill','uncommon',{heal:12},'Heal 12.'],
 ['Pack Tactics',1,'skill','uncommon',{buffAllies:2,draw:1},'Allies +2 Attack. Draw 1.'],
 ['Serpent Fang',2,'attack','uncommon',{dmg:9,poison:4},'Deal 9. Apply 4 Poison.'],
 ['Spore Cloud',1,'skill','common',{weak:2,all:1},'ALL enemies gain 2 Weak.'],
 ['Worldroot',3,'power','rare',{strength:1,blockPerTurn:5},'Power: +1 Strength, 5 Block/turn.'],
 ['Hornet Swarm',2,'attack','uncommon',{dmg:2,hits:4},'Deal 2 four times.'],
 ['Verdant Wrath',3,'attack','rare',{dmg:20,heal:6},'Deal 20. Heal 6.'],
 ['Second Spring',0,'skill','rare',{energy:1,heal:4,exhaust:1},'+1 Energy. Heal 4. Exhaust.'],
],
void: [
 ['Void Bolt',0,'attack','common',{dmg:4,shock:1},'Deal 4. Apply 1 Shock.'],
 ['Umbral Cut',1,'attack','common',{dmg:8},'Deal 8.'],
 ['Shadow Veil',1,'skill','common',{block:8,draw:1},'Gain 8 Block. Draw 1.'],
 ['Dark Pact',0,'skill','common',{draw:3,self:2,exhaust:1},'Draw 3. Take 2. Exhaust.'],
 ['Wraith',2,'summon','common',{summon:[8,5]},'Summon an 8/5 Wraith.'],
 ['Chain Lightning',2,'attack','uncommon',{dmg:8,all:1,shock:2},'Deal 8 to ALL. 2 Shock.'],
 ['Soul Harvest',1,'attack','uncommon',{dmg:6,heal:4},'Deal 6. Heal 4.'],
 ['Eclipse',2,'power','uncommon',{strength:2,self:4},'Power: +2 Strength. Take 4.'],
 ['Choir of Teeth',3,'summon','rare',{summon:[11,9]},'Summon an 11/9 Choir.'],
 ['Event Horizon',3,'attack','rare',{dmg:24,exhaust:1},'Deal 24. Exhaust.'],
 ['Mind Shatter',1,'skill','uncommon',{vuln:2,weak:1},'2 Vulnerable, 1 Weak.'],
 ['Static Field',1,'power','uncommon',{shockPerTurn:2},'Power: enemies gain 2 Shock/turn.'],
 ['Reaper Scythe',2,'attack','uncommon',{dmg:12,exhaust:1,draw:1},'Deal 12. Draw 1. Exhaust.'],
 ['Gravity Well',2,'skill','rare',{block:12,energy:1},'Gain 12 Block and 1 Energy.'],
 ['Nightmare',1,'attack','common',{dmg:5,weak:2},'Deal 5. Apply 2 Weak.'],
 ['Starless Nova',3,'attack','rare',{dmg:15,all:1,shock:3},'Deal 15 to ALL. 3 Shock.'],
 ['Borrowed Time',0,'skill','rare',{energy:2,exhaust:1,self:3},'+2 Energy. Take 3. Exhaust.'],
 ['Null Sigil',1,'skill','uncommon',{block:6,vuln:1},'Gain 6 Block. 1 Vulnerable.'],
]};
export const CARDS = [];
for (const [school, list] of Object.entries(RAW))
  list.forEach(([name,cost,type,rarity,fx,text],i)=>
    CARDS.push({id:school+'-'+i, school, name, cost, type, rarity, fx, text,
      art: ['♜','♞','♟','♝','♛','♚'][i%6]}));
export const cardById = id => CARDS.find(c=>c.id===id);
export const HEROES = [
 {id:'kael', name:'KAEL', title:'Ember Duelist', school:'ember', hp:72, icon:'♞', passive:'Burn deals +1 per stack.'},
 {id:'mira', name:'MIRA', title:'Tide Oracle', school:'tide', hp:68, icon:'♝', passive:'Draw +1 on turn 1.'},
 {id:'sylas',name:'SYLAS',title:'Thorn Warden', school:'thorn',hp:80, icon:'♜', passive:'Start with a 3/5 Wolf.'},
 {id:'nox',  name:'NOX',  title:'Void Cantor', school:'void', hp:64, icon:'♛', passive:'First card each turn costs 0.'},
];
export const RELICS = [
 ['Cinder Crown','+1 Energy on turn 1'],['Frost Pearl','Start each battle with 8 Block'],
 ['Thorn Idol','Heal 4 after each battle'],['Void Lens','Draw +1 on turn 1'],
 ['War Drum','Allies +1 Attack'],['Golden Chalice','+40% gold from battles'],
 ['Iron Heart','+12 Max HP'],['Phoenix Feather','Revive once at 30% HP'],
 ['Storm Sigil','Shock deals +2'],['Venom Vial','Poison ticks twice on turn 1'],
 ['Mirror Shield','Reflect 3 damage'],['Scholar Tome','Draft choices +1 card'],
 ['Ember Boots','First attack +4 damage'],['Tide Charm','Block does not decay'],
 ['Root Amulet','Summons +3 HP'],['Eclipse Ring','Exhausted cards draw 1'],
 ['Dragon Scale','Take 2 less damage'],['Star Compass','See 2 map paths ahead'],
].map(([name,text],i)=>({id:'relic-'+i,name,text,icon:['♛','●','▲','■','◆','★'][i%6]}));
export const BOSSES = [
 ['Goblin Tollkeeper',42,'ember'],['Drowned Knight',55,'tide'],['Bramble Hag',60,'thorn'],
 ['Static Wraith',66,'void'],['Magma Twins',74,'ember'],['Frost Leviathan',82,'tide'],
 ['Plague Druid',88,'thorn'],['Eclipse Cantor',96,'void'],['Solar Dragon',108,'ember'],
 ['Abyssal Queen',118,'tide'],['Worldroot Titan',130,'thorn'],['AETHERFALL SOVEREIGN',155,'void'],
].map(([name,hp,school],i)=>({name,hp,school,tier:i+1,icon:['♟','♞','♝','♜','♛','♚'][i%6]}));
export function starterDeck(school){
  const pool = CARDS.filter(c=>c.school===school);
  const pick = n => pool[n].id;
  return [pick(0),pick(0),pick(1),pick(1),pick(2),pick(2),pick(3),pick(4),pick(5),pick(7)];
}
