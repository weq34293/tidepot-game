// cards.js — 54 playable cards (+1 curse), 18 utensils (relics), tide rules.
// A card's tide tag is the heart of TIDEPOT: FLOOD cards grow with the
// rising tide, EBB cards grow as it falls, SIMMER cards go into the pot
// and land two turns later, much bigger. The bonus is printed on the card
// face, live, so the plan is readable at a glance.
export const TIDE_CYCLE = [1, 2, 3, 2, 1, 0]; // tide level each turn, then repeat
export const TIDE_NAMES = ['Dead Low', 'Low Tide', 'Rising', 'HIGH TIDE'];
export function tideBonus(tag, tide) {
  if (tag === 'flood') return tide;
  if (tag === 'ebb') return 3 - tide;
  return 0;
}

// kind: attack | skill | power ; target: enemy | all | self | none
// fx keys: dmg, hits, block, draw, steam, heal, soaked, scald, weak,
// seasoned, simmer (turns in the pot), exhaust, pearls, blockPerTurn,
// tideUp/tideDown (move the tide itself), finisher (+dmg vs hurt foes),
// rend (dmg per Soaked, then clear it), potDmg (+dmg per card in pot),
// lidSlam (dmg = your Lid), xDmg (spend all Steam), spread (copy the
// target's statuses to the others), thorns, steamNext, purge, conjure,
// killSteam. Every archetype is a different plan, not a bigger number.
export const CARDS = {
  fillet:   { name: 'Fillet Knife', cost: 1, kind: 'attack', tag: 'plain', target: 'enemy', icon: 'knife',
              fx: { dmg: 6 }, text: 'Deal 6.', up: { dmg: 9 } },
  lid:      { name: 'Pot Lid', cost: 1, kind: 'skill', tag: 'plain', target: 'self', icon: 'lid',
              fx: { block: 5 }, text: 'Gain 5 Lid.', up: { block: 8 } },
  taste:    { name: 'Taste & Season', cost: 1, kind: 'power', tag: 'plain', target: 'self', icon: 'spoon',
              fx: { seasoned: 1 }, text: 'Gain 1 Seasoned: your attacks deal +1.', up: { seasoned: 2 } },
  splash:   { name: 'Brine Splash', cost: 0, kind: 'attack', tag: 'flood', target: 'enemy', icon: 'splash',
              fx: { dmg: 3, soaked: 1 }, text: 'Deal 3. Apply 1 Soaked (+50% damage taken).', up: { dmg: 5 } },
  skewer:   { name: 'Harpoon Skewer', cost: 2, kind: 'attack', tag: 'ebb', target: 'enemy', icon: 'harpoon',
              fx: { dmg: 11 }, text: 'Deal 11.', up: { dmg: 15 } },
  surge:    { name: 'Flood Surge', cost: 2, kind: 'attack', tag: 'flood', target: 'all', icon: 'wave',
              fx: { dmg: 7 }, text: 'Deal 7 to ALL enemies.', up: { dmg: 10 } },
  ebbblade: { name: 'Ebb Blade', cost: 1, kind: 'attack', tag: 'ebb', target: 'enemy', icon: 'blade',
              fx: { dmg: 5, draw: 1 }, text: 'Deal 5. Draw 1.', up: { dmg: 8 } },
  saltcrust:{ name: 'Salt Crust', cost: 1, kind: 'skill', tag: 'ebb', target: 'self', icon: 'salt',
              fx: { block: 6 }, text: 'Gain 6 Lid.', up: { block: 9 } },
  coral:    { name: 'Coral Guard', cost: 2, kind: 'skill', tag: 'flood', target: 'self', icon: 'coral',
              fx: { block: 11 }, text: 'Gain 11 Lid.', up: { block: 15 } },
  boil:     { name: 'Rolling Boil', cost: 1, kind: 'attack', tag: 'simmer', target: 'all', icon: 'pot',
              fx: { dmg: 14, simmer: 2 }, text: 'SIMMER 2: deal 14 to ALL enemies when it lands.', up: { dmg: 19 } },
  braise:   { name: 'Slow Braise', cost: 2, kind: 'attack', tag: 'simmer', target: 'enemy', icon: 'braise',
              fx: { dmg: 24, simmer: 2 }, text: 'SIMMER 2: deal 24 to one enemy when it lands.', up: { dmg: 32 } },
  broth:    { name: 'Pearl Broth', cost: 1, kind: 'skill', tag: 'simmer', target: 'self', icon: 'broth',
              fx: { heal: 9, block: 6, simmer: 1 }, text: 'SIMMER 1: heal 9 and gain 6 Lid.', up: { heal: 13, block: 9 } },
  chum:     { name: 'Chum Bucket', cost: 1, kind: 'skill', tag: 'plain', target: 'all', icon: 'bucket',
              fx: { soaked: 2 }, text: 'Apply 2 Soaked to ALL enemies.', up: { soaked: 3 } },
  net:      { name: 'Net Toss', cost: 1, kind: 'skill', tag: 'plain', target: 'enemy', icon: 'net',
              fx: { weak: 2, dmg: 3 }, text: 'Deal 3. Apply 2 Weak (attacks -25%).', up: { weak: 3, dmg: 5 } },
  hotoil:   { name: 'Hot Oil', cost: 1, kind: 'attack', tag: 'plain', target: 'enemy', icon: 'oil',
              fx: { dmg: 4, scald: 4 }, text: 'Deal 4. Apply 4 Scald (burns each turn).', up: { dmg: 6, scald: 6 } },
  vent:     { name: 'Steam Vent', cost: 0, kind: 'skill', tag: 'flood', target: 'self', icon: 'vent',
              fx: { steam: 1, block: 2 }, text: 'Gain 1 Steam and 2 Lid.', up: { steam: 2, block: 3 }, exhaust: true },
  mise:     { name: 'Mise en Place', cost: 1, kind: 'skill', tag: 'plain', target: 'self', icon: 'mise',
              fx: { draw: 3 }, text: 'Draw 3 cards.', up: { draw: 4 } },
  helping:  { name: 'Second Helping', cost: 2, kind: 'attack', tag: 'plain', target: 'enemy', icon: 'fork',
              fx: { dmg: 5, hits: 3 }, text: 'Deal 5 three times.', up: { dmg: 7 } },
  anchor:   { name: 'Anchor Drop', cost: 3, kind: 'attack', tag: 'ebb', target: 'enemy', icon: 'anchor',
              fx: { dmg: 20, weak: 1 }, text: 'Deal 20. Apply 1 Weak.', up: { dmg: 27 } },
  icebox:   { name: 'Icebox', cost: 2, kind: 'power', tag: 'plain', target: 'self', icon: 'ice',
              fx: { blockPerTurn: 4 }, text: 'At the start of your turn, gain 4 Lid.', up: { blockPerTurn: 6 } },
  spice:    { name: 'Spice Rack', cost: 2, kind: 'power', tag: 'plain', target: 'self', icon: 'spice',
              fx: { seasoned: 2 }, text: 'Gain 2 Seasoned.', up: { seasoned: 3 } },
  tidelock: { name: 'Tidal Lock', cost: 1, kind: 'skill', tag: 'plain', target: 'self', icon: 'lock',
              fx: { steam: 2, draw: 1 }, text: 'Gain 2 Steam. Draw 1.', up: { steam: 3 }, exhaust: true },
  cleaver:  { name: 'Cleaver Arc', cost: 1, kind: 'attack', tag: 'plain', target: 'all', icon: 'cleaver',
              fx: { dmg: 5 }, text: 'Deal 5 to ALL enemies.', up: { dmg: 8 } },
  recipe:   { name: 'Recipe Card', cost: 0, kind: 'skill', tag: 'plain', target: 'self', icon: 'recipe',
              fx: { draw: 2 }, text: 'Draw 2 cards.', up: { draw: 3 }, exhaust: true },
  moonpool: { name: 'Moonpool', cost: 1, kind: 'skill', tag: 'flood', target: 'self', icon: 'broth',
              fx: { block: 4, heal: 4 }, text: 'Gain 4 Lid. Heal 4.', up: { block: 6, heal: 6 } },
  undertow: { name: 'Undertow', cost: 1, kind: 'attack', tag: 'ebb', target: 'enemy', icon: 'wave',
              fx: { dmg: 6, weak: 1 }, text: 'Deal 6. Apply 1 Weak.', up: { dmg: 9, weak: 2 } },
  whirlpool:{ name: 'Whirlpool', cost: 2, kind: 'attack', tag: 'flood', target: 'all', icon: 'lock',
              fx: { dmg: 5, soaked: 1 }, text: 'Deal 5 to ALL enemies. Apply 1 Soaked to ALL.', up: { dmg: 7, soaked: 2 } },
  barnacle: { name: 'Barnacle Armor', cost: 2, kind: 'power', tag: 'ebb', target: 'self', icon: 'coral',
              fx: { block: 8, blockPerTurn: 2 }, text: 'Gain 8 Lid. Each turn, gain 2 Lid.', up: { block: 12, blockPerTurn: 3 } },
  chowder:  { name: 'Clam Chowder', cost: 1, kind: 'skill', tag: 'simmer', target: 'self', icon: 'braise',
              fx: { heal: 7, draw: 2, simmer: 1 }, text: 'SIMMER 1: heal 7. Draw 2 cards.', up: { heal: 10, draw: 3 } },
  stockpot: { name: 'Stockpot Bomb', cost: 3, kind: 'attack', tag: 'simmer', target: 'all', icon: 'pot',
              fx: { dmg: 22, simmer: 2 }, text: 'SIMMER 2: deal 22 to ALL enemies when it lands.', up: { dmg: 29 } },
  pearltoss:{ name: 'Pearl Toss', cost: 0, kind: 'attack', tag: 'plain', target: 'enemy', icon: 'bucket',
              fx: { dmg: 4, pearls: 6 }, text: 'Deal 4. Gain 6 pearls.', up: { dmg: 6, pearls: 10 } },
  clamslam: { name: 'Clam Slam', cost: 2, kind: 'attack', tag: 'plain', target: 'enemy', icon: 'skillet',
              fx: { dmg: 9, block: 6 }, text: 'Deal 9. Gain 6 Lid.', up: { dmg: 13, block: 9 } },
  kelpwrap: { name: 'Kelp Wrap', cost: 1, kind: 'skill', tag: 'plain', target: 'enemy', icon: 'net',
              fx: { weak: 2, soaked: 1 }, text: 'Apply 2 Weak and 1 Soaked.', up: { weak: 3, soaked: 2 } },
  valve:    { name: 'Pressure Valve', cost: 1, kind: 'skill', tag: 'plain', target: 'all', icon: 'vent',
              fx: { scald: 3 }, text: 'Apply 3 Scald to ALL enemies.', up: { scald: 5 } },
  tasting:  { name: 'Tasting Menu', cost: 0, kind: 'skill', tag: 'plain', target: 'self', icon: 'recipe',
              fx: { draw: 2, steam: 1 }, text: 'Draw 2 cards. Gain 1 Steam.', up: { draw: 3 }, exhaust: true },
  midnight: { name: 'Midnight Snack', cost: 1, kind: 'attack', tag: 'plain', target: 'enemy', icon: 'fork',
              fx: { dmg: 7, heal: 4 }, text: 'Deal 7. Heal 4.', up: { dmg: 10, heal: 6 } },
  moonrise: { name: 'Moonrise', cost: 1, kind: 'skill', tag: 'flood', target: 'self', icon: 'moon',
              fx: { tideUp: 1, draw: 1 }, text: 'Raise the tide by 1 this turn. Draw 1.', up: { draw: 2 } },
  kingtide: { name: 'King Tide', cost: 3, kind: 'attack', tag: 'flood', target: 'all', icon: 'crown',
              fx: { dmg: 8, finisher: 6 }, text: 'Deal 8 to ALL. +6 vs foes below half HP.', up: { dmg: 11, finisher: 8 } },
  springtide:{ name: 'Spring Tide', cost: 1, kind: 'skill', tag: 'flood', target: 'self', icon: 'wave',
              fx: { block: 5, steamNext: 2 }, text: 'Gain 5 Lid. Next turn, gain 2 Steam.', up: { block: 7, steamNext: 3 } },
  floodgate:{ name: 'Floodgate', cost: 2, kind: 'attack', tag: 'flood', target: 'enemy', icon: 'gate',
              fx: { dmg: 6, potDmg: 5 }, text: 'Deal 6. +5 for each card in the pot.', up: { dmg: 9, potDmg: 7 } },
  drainroom:{ name: 'Drain the Room', cost: 1, kind: 'skill', tag: 'ebb', target: 'self', icon: 'drain',
              fx: { block: 4, tideDown: 2 }, text: 'Gain 4 Lid. Lower the tide by 2 this turn.', up: { block: 7 } },
  lowwater: { name: 'Low-Water Lunge', cost: 1, kind: 'attack', tag: 'ebb', target: 'enemy', icon: 'blade',
              fx: { dmg: 7, finisher: 7 }, text: 'Deal 7. +7 if the foe is below half HP.', up: { dmg: 9, finisher: 10 } },
  mudflat:  { name: 'Mudflat Trap', cost: 1, kind: 'skill', tag: 'ebb', target: 'enemy', icon: 'trap',
              fx: { dmg: 4, soaked: 1, spread: 1 }, text: 'Deal 4. Apply 1 Soaked, then spread its statuses to ALL others.', up: { dmg: 6, soaked: 2 } },
  ripcurrent:{ name: 'Rip Current', cost: 0, kind: 'attack', tag: 'ebb', target: 'enemy', icon: 'rip',
              fx: { dmg: 4, draw: 1 }, text: 'Deal 4. Draw 1. Exhaust.', up: { dmg: 6 }, exhaust: true },
  secondcourse:{ name: 'Second Course', cost: 1, kind: 'attack', tag: 'simmer', target: 'all', icon: 'course',
              fx: { dmg: 9, scald: 3, simmer: 1 }, text: 'SIMMER 1: deal 9 to ALL enemies. Apply 3 Scald to ALL.', up: { dmg: 12, scald: 4 } },
  banquet:  { name: 'Grand Banquet', cost: 2, kind: 'skill', tag: 'simmer', target: 'self', icon: 'banquet',
              fx: { heal: 8, seasoned: 1, draw: 2, simmer: 2 }, text: 'SIMMER 2: heal 8, gain 1 Seasoned, draw 2.', up: { heal: 12, draw: 3 } },
  pressurecook:{ name: 'Pressure Cook', cost: 1, kind: 'attack', tag: 'simmer', target: 'enemy', icon: 'pressure',
              fx: { dmg: 16, simmer: 1, killSteam: 2 }, text: 'SIMMER 1: deal 16. If it kills, gain 2 Steam.', up: { dmg: 21 } },
  leftovers:{ name: 'Leftovers', cost: 0, kind: 'skill', tag: 'simmer', target: 'self', icon: 'leftovers',
              fx: { block: 7, steam: 1, simmer: 1 }, text: 'SIMMER 1: gain 7 Lid and 1 Steam.', up: { block: 10 } },
  brinerend:{ name: 'Brine Rend', cost: 1, kind: 'attack', tag: 'plain', target: 'enemy', icon: 'salt',
              fx: { dmg: 4, rend: 3 }, text: 'Deal 4. +3 per Soaked on the foe, then clear its Soaked.', up: { dmg: 6, rend: 4 } },
  lidslam:  { name: 'Lid Slam', cost: 1, kind: 'attack', tag: 'plain', target: 'enemy', icon: 'lid',
              fx: { lidSlam: 1 }, text: 'Deal damage equal to your Lid (minimum 3).', up: { lidSlam: 1 } },
  urchinapron:{ name: 'Urchin Apron', cost: 2, kind: 'power', tag: 'plain', target: 'self', icon: 'thorns',
              fx: { thorns: 3, block: 5 }, text: 'Gain 5 Lid. Attackers take 3 damage when they hit you.', up: { thorns: 5, block: 8 } },
  cleantowel:{ name: 'Clean Towel', cost: 0, kind: 'skill', tag: 'plain', target: 'self', icon: 'towel',
              fx: { purge: 1, heal: 3, draw: 1 }, text: 'Remove a curse from your hand or piles. Heal 3. Draw 1. Exhaust.', up: { heal: 6 }, exhaust: true },
  echorecipe:{ name: 'Echo Recipe', cost: 1, kind: 'skill', tag: 'plain', target: 'self', icon: 'recipe',
              fx: { conjure: 'splash', draw: 1 }, text: 'Add a Brine Splash to your hand. Draw 1.', up: { draw: 2 } },
  allin:    { name: 'All-In Stew', cost: 0, kind: 'attack', tag: 'plain', target: 'enemy', icon: 'dice',
              fx: { xDmg: 4 }, text: 'Spend ALL your Steam: deal 4 per Steam spent.', up: { xDmg: 5 } },
  napkin:   { name: 'Soggy Napkin', cost: 9, kind: 'curse', tag: 'plain', target: 'none', icon: 'napkin',
              fx: {}, text: 'Unplayable. It just sits there, damp.' },
};
export const STARTER_DECK = ['fillet', 'fillet', 'fillet', 'fillet', 'lid', 'lid', 'lid', 'lid', 'taste', 'splash'];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => !STARTER_DECK.includes(id) && id !== 'napkin');
export const RARE = new Set(['anchor', 'braise', 'spice', 'icebox', 'surge', 'stockpot', 'whirlpool', 'barnacle',
  'kingtide', 'banquet', 'allin', 'urchinapron', 'floodgate']); // gold ★ gem on the card face
// FULL SERVICE: play a FLOOD, an EBB and a SIMMER card in one turn and the
// kitchen fires on all burners — +1 Steam, draw 1, every enemy Soaked.
export const SERVICE_TAGS = ['flood', 'ebb', 'simmer'];
export function serviceProgress(tagsPlayed) {
  return SERVICE_TAGS.map((tag) => ({ tag, done: tagsPlayed.includes(tag) }));
}
export function serviceComplete(tagsPlayed) {
  return SERVICE_TAGS.every((tag) => tagsPlayed.includes(tag));
}

export const UTENSILS = {
  ladle:  { name: 'Brass Ladle', icon: 'ladle', text: '+1 Steam on the first turn of each battle.' },
  spoon:  { name: 'Pearl Spoon', icon: 'spoon', text: 'Heal 3 after every battle.' },
  skillet:{ name: 'Iron Skillet', icon: 'skillet', text: 'Your first attack each battle deals +4.' },
  saltcellar: { name: 'Salt Cellar', icon: 'salt', text: 'Enemies start each battle with 1 Soaked.' },
  kettle: { name: 'Copper Kettle', icon: 'kettle', text: 'SIMMER cards land 1 turn sooner (min 1).' },
  ring:   { name: 'Life Ring', icon: 'ring', text: '+14 max HP, heal 14 now.' },
  chart:  { name: 'Tide Chart', icon: 'chart', text: 'Draw 1 extra card on HIGH TIDE turns.' },
  whetstone: { name: 'Whetstone', icon: 'stone', text: 'Upgrade a random card in your deck.' },
  apron:  { name: 'Lead Apron', icon: 'ring', text: '+10 max HP, heal 10 now.' },
  lantern:{ name: 'Diver Lantern', icon: 'kettle', text: 'Draw 1 extra card on the first turn of each battle.' },
  brinejar:{ name: 'Brine Jar', icon: 'salt', text: 'Start each battle with 1 Seasoned.' },
  menu:   { name: 'Gilded Menu', icon: 'recipe', text: 'FULL SERVICE also grants 12 pearls.' },
  bell:   { name: 'Tide Bell', icon: 'bell', text: 'On HIGH TIDE turns, gain 1 extra Steam.' },
  tongs:  { name: 'Iron Tongs', icon: 'tongs', text: 'SIMMER cards deal +5 damage when they land.' },
  picklefork:{ name: 'Pickle Fork', icon: 'fork', text: 'Enemies start each battle with 1 Weak.' },
  colander:{ name: 'Golden Colander', icon: 'colander', text: 'Everything in the Pantry costs 20% less.' },
  mitt:   { name: 'Ember Mitt', icon: 'mitt', text: 'Scald you apply is increased by 1.' },
  captkey:{ name: "Captain's Key", icon: 'key', text: 'Start each battle with 8 Lid.' },
};
export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return base;
  return { ...base, name: base.name + '+', fx: { ...base.fx, ...(base.up || {}) } };
}
export function scaledFx(inst, tide) {
  const def = cardDef(inst);
  const bonus = tideBonus(def.tag, tide);
  const fx = { ...def.fx };
  if (bonus && fx.dmg) fx.dmg += bonus;
  if (bonus && fx.block) fx.block += bonus;
  return { def, fx, bonus };
}
