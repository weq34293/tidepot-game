// enemies.js — the hungry regulars of the drowned kitchen.
// Each enemy is a small intent machine: its next move is always shown
// above its head (sword = hit you, shield = guard, swirl = buff,
// drip = curse your deck), so every turn is a planning problem.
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
  golem:   { name: 'Pressure-Cooker Golem', hp: 78, art: 'golem', hue: 24, elite: true,
             moves: [ { kind: 'attack', dmg: 12, w: 3 }, { kind: 'attack', dmg: 6, hits: 2, w: 2 }, { kind: 'buff', str: 3, w: 1 }, { kind: 'guard', block: 14, w: 1 } ] },
  maitre:  { name: "Maître Brine, Keeper of the Last Table", hp: 118, art: 'maitre', hue: 190, boss: true,
             moves: [ { kind: 'attack', dmg: 13, w: 3 }, { kind: 'attack', dmg: 7, hits: 2, w: 2 },
                      { kind: 'curse', w: 1 }, { kind: 'buff', str: 3, w: 1 }, { kind: 'guard', block: 16, w: 1 } ] },
};
export const NORMAL_POOL = ['crab', 'eel', 'kelp', 'urchin', 'waiter', 'hermit'];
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
    return hits > 1 ? `${dmg}×${hits}` : `${dmg}`;
  }
  if (intent.kind === 'guard') return `${intent.block}`;
  if (intent.kind === 'buff') return `+${intent.str} STR`;
  return 'CURSE';
}
export const INTENT_ICON = { attack: '⚔', drain: '⚔', guard: '🛡', buff: '✦', curse: '💧' };
