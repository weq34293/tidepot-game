// combat.js — battle arithmetic: damage through Lid, Soaked and Weak,
// enemy turns, and the simmer pot ticking down. Rendering lives elsewhere;
// this file only moves numbers and reports what happened as events.
import { ENEMIES, pickIntent } from './enemies.js';
import { scaledFx } from './cards.js';
import { clamp } from './rng.js';

export function makeEnemy(id, rng, floor) {
  const def = ENEMIES[id];
  const hp = def.boss ? def.hp : Math.round(def.hp * (1 + Math.min(floor, 9) * 0.03)) + rng.int(0, 4);
  const e = { id, def, hp, maxHp: hp, block: 0, str: 0, soaked: 0, scald: 0, weak: 0, intent: null, lastKind: null };
  e.intent = pickIntent(def, rng, null);
  return e;
}
// One hit on an enemy. Returns the HP actually lost.
export function hitEnemy(e, raw) {
  let dmg = raw;
  if (e.soaked > 0) dmg = Math.floor(dmg * 1.5);
  const through = Math.max(0, dmg - e.block);
  e.block = Math.max(0, e.block - dmg);
  e.hp = Math.max(0, e.hp - through);
  return through;
}
// One hit on the chef. Returns the HP actually lost.
export function hitChef(battle, raw) {
  const through = Math.max(0, raw - battle.block);
  battle.block = Math.max(0, battle.block - raw);
  battle.hp = Math.max(0, battle.hp - through);
  return through;
}
// Apply a card's effects. targetIdx matters for single-target cards.
export function applyCardFx(battle, inst, targetIdx, events) {
  const { def, fx } = scaledFx(inst, battle.tide);
  const targets = def.target === 'all' ? battle.enemies.filter((e) => e.hp > 0)
    : def.target === 'enemy' ? [battle.enemies[targetIdx]].filter((e) => e && e.hp > 0) : [];
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (const e of targets) {
      for (let h = 0; h < hits; h++) {
        if (e.hp <= 0) break;
        let raw = fx.dmg + battle.seasoned;
        if (!battle.firstAttackUsed && battle.utensils.includes('skillet')) { raw += 4; }
        const lost = hitEnemy(e, raw);
        events.push({ type: 'enemyHit', enemy: e, amount: lost, blocked: lost === 0 });
      }
    }
    battle.firstAttackUsed = true;
  }
  for (const e of targets) {
    if (fx.soaked) { e.soaked += fx.soaked; events.push({ type: 'status', enemy: e, text: `💧 Soaked ${e.soaked}` }); }
    if (fx.scald) { e.scald += fx.scald; events.push({ type: 'status', enemy: e, text: `🔥 Scald ${e.scald}` }); }
    if (fx.weak) { e.weak += fx.weak; events.push({ type: 'status', enemy: e, text: `🕸 Weak ${e.weak}` }); }
  }
  if (fx.block) { battle.block += fx.block; events.push({ type: 'chefBlock', amount: fx.block }); }
  if (fx.heal) {
    const healed = Math.min(battle.maxHp - battle.hp, fx.heal);
    battle.hp += healed; events.push({ type: 'chefHeal', amount: healed });
  }
  if (fx.seasoned) { battle.seasoned += fx.seasoned; events.push({ type: 'chefStatus', text: `🌶 Seasoned ${battle.seasoned}` }); }
  if (fx.blockPerTurn) { battle.blockPerTurn += fx.blockPerTurn; events.push({ type: 'chefStatus', text: `🧊 Icebox ${battle.blockPerTurn}` }); }
  if (fx.steam) { battle.steam += fx.steam; events.push({ type: 'chefStatus', text: `💨 +${fx.steam} Steam` }); }
  if (fx.pearls) { battle.pearls = (battle.pearls || 0) + fx.pearls; events.push({ type: 'chefStatus', text: `🪙 +${fx.pearls} pearls` }); }
  if (fx.draw) events.push({ type: 'draw', amount: fx.draw });
  return events;
}
// Every living enemy acts on its shown intent. Returns events.
export function enemyTurn(battle, rng, events) {
  for (const e of battle.enemies) {
    if (e.hp <= 0) continue;
    if (e.scald > 0) {
      const lost = hitEnemy(e, e.scald);
      events.push({ type: 'enemyHit', enemy: e, amount: lost, scald: true });
      e.scald = Math.max(0, e.scald - 1);
      if (e.hp <= 0) { events.push({ type: 'enemyDown', enemy: e }); continue; }
    }
    const it = e.intent;
    e.lastKind = it.kind;
    if (it.kind === 'attack' || it.kind === 'drain') {
      const hits = it.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = it.dmg + e.str;
        if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
        const lost = hitChef(battle, dmg);
        events.push({ type: 'chefHit', amount: lost, from: e });
        if (battle.hp <= 0) break;
      }
      if (it.kind === 'drain' && battle.hp > 0) {
        e.hp = clamp(e.hp + it.heal, 0, e.maxHp);
        events.push({ type: 'status', enemy: e, text: `+${it.heal} HP` });
      }
    } else if (it.kind === 'guard') {
      e.block += it.block;
      events.push({ type: 'status', enemy: e, text: `🛡 ${e.block}` });
    } else if (it.kind === 'buff') {
      e.str += it.str;
      events.push({ type: 'status', enemy: e, text: `✦ +${it.str} STR` });
    } else if (it.kind === 'curse') {
      battle.discard.push({ id: 'napkin', uid: `nap${Math.floor(rng.next() * 1e9)}` });
      events.push({ type: 'curse', enemy: e });
    }
    if (e.soaked > 0) e.soaked--;
    if (e.weak > 0) e.weak--;
    e.block = e.intent.kind === 'guard' ? e.block : 0;
    e.intent = pickIntent(e.def, rng, e.lastKind);
    if (battle.hp <= 0) break;
  }
  return events;
}
export const battleWon = (battle) => battle.enemies.every((e) => e.hp <= 0);
