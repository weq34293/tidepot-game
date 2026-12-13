// enemies.js — 20 foes: 16 regulars, 3 elites, 1 boss, in 3 act pools.
// Each enemy is a small intent machine: its next move is always shown
// above its head (sword = hit you, shield = guard, swirl = buff,
// drip = curse your deck, bell = summon help, cross = mend an ally,
// coin = steal your pearls), so every turn is a planning problem.
export const ENEMIES = {
  crab:    { name: 'Brine Crab', hp: 30, art: 'crab', hue: 14,
             moves: [ { kind: 'attack', dmg: 7, w: 3 }, { kind: 'guard', block: 8, w: 2 }, { kind: 'attack', dmg: 5, hits: 2, w: 2 } ] },
  eel:     { name: 'Lantern Eel', hp: 26, art: 'eel', hue: 46,
             moves: [ { kind: 'attack', dmg: 6, w: 3 }, { kind: 'buff', str: 2, w: 1 }, { kind: 'attack', dmg: 9, w: 2 } ] },
  kelp:    { name: 'Kelp Sprite', hp: 22, art: 'kelp', hue: 140,
             moves: [ { kind: 'curse', w: 2 }, { kind: 'attack', dmg: 5, w: 3 }, { kind: 'guard', block: 6, w: 1 } ] },
  urchin:  { name: 'Rust Urchin', hp: 38, art: 'urchin', hue: 275,
             moves: [ { kind: 'attack', dmg: 8, w: 3 }, { kind: 'guard', block: 10, w: 2 }, { kind: 'attack', dmg: 4, hits: 3, w: 2 } ] },
  waiter:  { name: 'Drowned Waiter', hp: 34, art: 'waiter', hue: 200,
             moves: [ { kind: 'attack', dmg: 8, w: 3 }, { kind: 'buff', str: 2, w: 1 }, { kind: 'drain', dmg: 6, heal: 6, w: 2 } ] },
  hermit:  { name: 'Pearl Hermit', hp: 44, art: 'hermit', hue: 320,
             moves: [ { kind: 'guard', block: 12, w: 2 }, { kind: 'attack', dmg: 10, w: 3 }, { kind: 'buff', str: 3, w: 1 } ] },
  angler:  { name: 'Angler Sommelier', hp: 36, art: 'eel', hue: 265,
             moves: [ { kind: 'attack', dmg: 8, w: 3 }, { kind: 'curse', w: 1 }, { kind: 'buff', str: 2, w: 2 } ] },
  oyster:  { name: 'Oyster Duchess', hp: 48, art: 'hermit', hue: 175,
             moves: [ { kind: 'guard', block: 14, w: 2 }, { kind: 'attack', dmg: 11, w: 3 }, { kind: 'drain', dmg: 7, heal: 7, w: 1 } ] },
  barnacle:{ name: 'Barnacle Choir', hp: 40, art: 'urchin', hue: 95,
             moves: [ { kind: 'attack', dmg: 4, hits: 3, w: 3 }, { kind: 'buff', str: 2, w: 2 }, { kind: 'guard', block: 9, w: 1 } ] },
  souschef:{ name: 'ELITE — The Sous-Chef', hp: 86, art: 'waiter', hue: 350, elite: true,
             moves: [ { kind: 'attack', dmg: 11, w: 3 }, { kind: 'attack', dmg: 5, hits: 3, w: 2 }, { kind: 'curse', w: 1 }, { kind: 'buff', str: 3, w: 1 } ] },
  golem:   { name: 'Pressure-Cooker Golem', hp: 78, art: 'golem', hue: 24, elite: true,
             moves: [ { kind: 'attack', dmg: 12, w: 3 }, { kind: 'attack', dmg: 6, hits: 2, w: 2 }, { kind: 'buff', str: 3, w: 1 }, { kind: 'guard', block: 14, w: 1 } ] },
  squid:   { name: 'Ink Squid', hp: 32, art: 'squid', hue: 275,
             moves: [ { kind: 'attack', dmg: 7, w: 3 }, { kind: 'curse', w: 2 }, { kind: 'attack', dmg: 5, hits: 2, w: 2 } ] },
  jelly:   { name: 'Moon Jelly', hp: 28, art: 'jelly', hue: 320,
             moves: [ { kind: 'buff', str: 2, w: 2 }, { kind: 'attack', dmg: 6, w: 3 }, { kind: 'guard', block: 7, w: 1 } ] },
  turtle:  { name: 'Soup Turtle', hp: 52, art: 'turtle', hue: 120,
             moves: [ { kind: 'guard', block: 14, w: 2 }, { kind: 'attack', dmg: 9, w: 3 }, { kind: 'mend', heal: 10, w: 1 } ] },
  shark:   { name: 'Loan Shark', hp: 42, art: 'shark', hue: 210,
             moves: [ { kind: 'attack', dmg: 11, w: 3 }, { kind: 'steal', gold: 18, w: 2 }, { kind: 'attack', dmg: 6, hits: 2, w: 2 } ] },
  puffer:  { name: 'Puffer Critic', hp: 40, art: 'urchin', hue: 45,
             moves: [ { kind: 'guard', block: 12, w: 2 }, { kind: 'buff', str: 3, w: 1 }, { kind: 'attack', dmg: 9, w: 3 } ] },
  lobster: { name: "Lobster Maître d'", hp: 46, art: 'crab', hue: 350,
             moves: [ { kind: 'attack', dmg: 6, hits: 2, w: 3 }, { kind: 'attack', dmg: 12, w: 2 }, { kind: 'guard', block: 10, w: 1 } ] },
  monkfish:{ name: 'Monkfish Abbot', hp: 44, art: 'eel', hue: 160,
             moves: [ { kind: 'mend', heal: 12, w: 2 }, { kind: 'curse', w: 1 }, { kind: 'attack', dmg: 10, w: 3 } ] },
  banquetbeast:{ name: 'ELITE — The Banquet Beast', hp: 96, art: 'golem', hue: 350, elite: true,
             moves: [ { kind: 'summon', summon: 'kelp', w: 2 }, { kind: 'attack', dmg: 13, w: 3 },
                      { kind: 'attack', dmg: 7, hits: 2, w: 2 }, { kind: 'buff', str: 3, w: 1 } ] },
  maitre:  { name: "Maître Brine, Keeper of the Last Table", short: '🐙 Maître Brine', hp: 132, art: 'maitre', hue: 190, boss: true,
             moves: [ { kind: 'attack', dmg: 13, w: 3 }, { kind: 'attack', dmg: 7, hits: 2, w: 2 },
                      { kind: 'curse', w: 1 }, { kind: 'buff', str: 3, w: 1 }, { kind: 'guard', block: 16, w: 1 } ] },
};
export const NORMAL_POOL = ['crab', 'eel', 'kelp', 'urchin', 'waiter', 'hermit', 'angler', 'oyster', 'barnacle',
  'squid', 'jelly', 'turtle', 'shark', 'puffer', 'lobster', 'monkfish'];
export const ELITE_POOL = ['golem', 'souschef', 'banquetbeast'];
// Each act seats a different crowd: gentle regulars first, thieves and
// healers later, so the descent keeps introducing new intent problems.
export const ACT_POOLS = [
  ['crab', 'eel', 'kelp', 'squid', 'jelly'],
  ['urchin', 'waiter', 'hermit', 'angler', 'puffer', 'lobster', 'squid', 'turtle'],
  ['hermit', 'oyster', 'barnacle', 'shark', 'monkfish', 'turtle', 'lobster', 'angler'],
];
export function pickIntent(def, rng, lastKind) {
  const pool = def.moves.filter((m) => m.kind !== lastKind || def.moves.length === 1);
  const total = pool.reduce((a, m) => a + m.w, 0);
  let roll = rng.next() * total;
  for (const m of pool) { roll -= m.w; if (roll <= 0) return { ...m }; }
  return { ...pool[0] };
}
export function intentLabel(intent, str, weak) {
  if (!intent) return '';
  if (intent.kind === 'attack' || intent.kind === 'drain') {
    let dmg = intent.dmg + str;
    if (weak > 0) dmg = Math.floor(dmg * 0.75);
    const hits = intent.hits || 1;
    return hits > 1 ? `ATTACK ${dmg}×${hits}` : `ATTACK ${dmg}`;
  }
  if (intent.kind === 'guard') return `GUARD ${intent.block}`;
  if (intent.kind === 'buff') return `+${intent.str} STR`;
  if (intent.kind === 'summon') return 'SUMMON HELP';
  if (intent.kind === 'mend') return `MEND ${intent.heal}`;
  if (intent.kind === 'steal') return `STEAL ${intent.gold} 🪙`;
  return 'CURSE';
}
export const INTENT_ICON = { attack: '⚔', drain: '⚔', guard: '🛡', buff: '✦', curse: '💧',
  summon: '🔔', mend: '✚', steal: '🪙' };
