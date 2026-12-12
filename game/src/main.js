// main.js — TIDEPOT game flow: title → map of rooms → battles where the
// tide and the simmer pot decide your hand → rewards, shop, stove, events
// → Maître Brine at the Last Table. One run, permadeath, deck grows.
import { CARDS, STARTER_DECK, REWARD_POOL, RARE, UTENSILS, TIDE_CYCLE, cardDef, serviceComplete } from './cards.js';
import { NORMAL_POOL, ELITE_POOL } from './enemies.js';
import { makeRng } from './rng.js';
import { generateMap, nodeById } from './map.js';
import { makeEnemy, applyCardFx, enemyTurn, battleWon } from './combat.js';
import { battleHTML, mapHTML, titleHTML, rewardHTML, utensilHTML, topbarHTML, cardHTML, esc } from './render.js';
import { CARD_ICON } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let uid = 1;
const inst = (id, up = false) => ({ id, up, uid: uid++ });

const G = {
  screen: 'title', run: null, battle: null, selected: null,
  offer: [], offerGold: 0, shop: null, event: null, deckOpen: false,
  restMode: null, rng: makeRng(Number(params.get('seed')) || (Date.now() % 2147483647)),
};
window.__tidepot = G;

function newRun() {
  const seed = Number(params.get('seed')) || (Date.now() % 2147483647);
  G.rng = makeRng(seed);
  G.run = {
    hp: 72, maxHp: 72, gold: 45, floor: 0, nodeId: null, seed,
    deck: STARTER_DECK.map((id) => inst(id)), utensils: [],
    map: generateMap(G.rng), kills: 0, turns: 0,
  };
  G.screen = 'map'; G.battle = null; G.selected = null;
}
function availableNodes() {
  const run = G.run;
  if (!run.nodeId) return run.map[0].map((n) => n.id);
  const here = nodeById(run.map, run.nodeId);
  return here ? here.next : [];
}
function logLine(text) { G.battle.log.unshift(text); G.battle.log = G.battle.log.slice(0, 6); }
function floater(text, x, y, color = '#ffd166', size = 34) {
  const el = document.createElement('div');
  el.className = 'floater'; el.textContent = text;
  el.style.left = `${x}px`; el.style.top = `${y}px`; el.style.color = color; el.style.fontSize = `${size}px`;
  app.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}
const enemyX = (i) => 1280 - 250 - (G.battle.enemies.length - 1 - i) * 244;
function showEvents(events) {
  for (const ev of events) {
    if (ev.type === 'enemyHit') {
      const i = G.battle.enemies.indexOf(ev.enemy);
      ev.enemy.shake = true; setTimeout(() => { ev.enemy.shake = false; }, 400);
      floater(ev.blocked ? '🛡 blocked' : `-${ev.amount}`, enemyX(i) + 60, 300, ev.scald ? '#ff9d6b' : '#ffd166', ev.amount >= 14 ? 46 : 34);
      if (ev.enemy.hp <= 0) { logLine(`${ev.enemy.def.name} is served! 🍽️`); G.run.kills++; }
    } else if (ev.type === 'chefHit') {
      G.battle.chefShake = true; setTimeout(() => { G.battle.chefShake = false; }, 400);
      floater(ev.amount ? `-${ev.amount}` : '🛡 blocked', 150, 300, '#ff8a7a', 36);
      if (ev.amount) sfx.hurt(); else sfx.block();
    } else if (ev.type === 'chefBlock') floater(`🛡 +${ev.amount} Lid`, 130, 330, '#9fd8e8', 27);
    else if (ev.type === 'chefHeal') floater(`❤ +${ev.amount}`, 150, 320, '#8fe3b0', 30);
    else if (ev.type === 'chefStatus') floater(ev.text, 120, 350, '#ffe9a8', 25);
    else if (ev.type === 'status') {
      const i = G.battle.enemies.indexOf(ev.enemy);
      floater(ev.text, enemyX(i) + 30, 340, '#bfeaff', 24);
    } else if (ev.type === 'curse') { logLine('💧 A Soggy Napkin lands in your discard!'); floater('💧 CURSED', 140, 320, '#8fe3b0', 28); }
    else if (ev.type === 'draw') drawCards(ev.amount);
  }
  G.run.hp = G.battle.hp;
}
function drawCards(n) {
  const b = G.battle;
  for (let i = 0; i < n; i++) {
    if (!b.draw.length) {
      if (!b.discard.length) return;
      b.draw = G.rng.shuffle(b.discard); b.discard = [];
      logLine('♻️ Discard shuffled back into the deck.');
    }
    if (b.hand.length < 10) b.hand.push(b.draw.pop());
  }
}
function startBattle(node) {
  const run = G.run; const rng = G.rng;
  let ids;
  if (node.type === 'boss') ids = ['maitre'];
  else if (node.type === 'elite') ids = run.floor >= 7 ? [rng.pick(ELITE_POOL), 'kelp'] : [rng.pick(ELITE_POOL)];
  else {
    const two = run.floor >= 2 && rng.chance(0.28 + run.floor * 0.045);
    ids = two ? [rng.pick(NORMAL_POOL), rng.pick(NORMAL_POOL)] : [rng.pick(NORMAL_POOL)];
    if (run.floor === 0) ids = [rng.pick(['crab', 'eel', 'kelp'])];
  }
  const enemies = ids.map((id) => makeEnemy(id, rng, run.floor));
  if (run.utensils.includes('saltcellar')) enemies.forEach((e) => { e.soaked += 1; });
  G.battle = {
    enemies, hp: run.hp, maxHp: run.maxHp, block: 0,
    seasoned: run.utensils.includes('brinejar') ? 1 : 0, blockPerTurn: 0,
    draw: rng.shuffle(run.deck.map((c) => ({ ...c }))), hand: [], discard: [], pot: [],
    steam: 3, turn: 1, tide: TIDE_CYCLE[0], busy: false, firstAttackUsed: false,
    tagsPlayed: [], serviceDone: false, pearls: 0,
    utensils: run.utensils, isElite: node.type === 'elite', isBoss: node.type === 'boss',
    log: [node.type === 'boss' ? '🐙 Maître Brine rises from the Last Table!'
      : `${enemies.map((e) => e.def.name).join(' & ')} want dinner. You are dinner.`],
    chefShake: false,
  };
  beginTurn(true);
  G.screen = 'battle'; G.selected = null;
  sfx.bell();
}
function beginTurn(first = false) {
  const b = G.battle;
  b.tagsPlayed = []; b.serviceDone = false;
  b.tide = TIDE_CYCLE[(b.turn - 1) % TIDE_CYCLE.length];
  b.steam = 3 + (first && b.utensils.includes('ladle') ? 1 : 0);
  b.block = b.blockPerTurn;
  // the pot lands before you draw: yesterday's plan, served
  const landing = [];
  b.pot = b.pot.filter((p) => { p.timer--; if (p.timer <= 0) { landing.push(p); return false; } return true; });
  for (const p of landing) {
    let target = p.targetIdx;
    if (!b.enemies[target] || b.enemies[target].hp <= 0) target = b.enemies.findIndex((e) => e.hp > 0);
    logLine(`🍲 ${cardDef(p.inst).name} lands from the pot!`);
    showEvents(applyCardFx(b, p.inst, target, []));
    sfx.simmer();
  }
  drawCards(5 + (b.tide === 3 && b.utensils.includes('chart') ? 1 : 0)
    + (first && b.utensils.includes('lantern') ? 1 : 0));
  if (checkBattleEnd()) return;
  logLine(`— Turn ${b.turn}: tide level ${b.tide} —`);
}
function checkBattleEnd() {
  const b = G.battle;
  if (b.hp <= 0) { G.run.hp = 0; G.screen = 'end'; sfx.lose(); render(); return true; }
  if (battleWon(b)) {
    G.run.hp = b.hp;
    if (b.pearls) G.run.gold += b.pearls;
    if (b.utensils.includes('spoon')) G.run.hp = Math.min(G.run.maxHp, G.run.hp + 3);
    const node = nodeById(G.run.map, G.run.nodeId);
    if (node.type === 'boss') { G.screen = 'end'; sfx.win(); render(); return true; }
    G.offerGold = b.isElite ? G.rng.int(38, 55) : G.rng.int(14, 26) + G.run.floor * 2;
    G.run.gold += G.offerGold;
    G.offer = rollOffer();
    G.screen = b.isElite ? 'utensil' : 'reward';
    if (b.isElite) G.utensilOffer = rollUtensils();
    sfx.coin(); render(); return true;
  }
  return false;
}
function rollOffer() {
  const picks = new Set();
  while (picks.size < 3) {
    const id = G.rng.pick(REWARD_POOL);
    if (RARE.has(id) && !G.rng.chance(0.4)) continue;
    picks.add(id);
  }
  return [...picks].map((id) => inst(id));
}
function rollUtensils() {
  const left = Object.keys(UTENSILS).filter((u) => !G.run.utensils.includes(u));
  return G.rng.shuffle(left).slice(0, 3);
}
function playCard(idx, targetIdx = null) {
  const b = G.battle;
  if (!b || b.busy) return;
  const card = b.hand[idx];
  if (!card) return;
  const def = cardDef(card);
  if (def.kind === 'curse' || def.cost > b.steam) return;
  if (def.target === 'enemy' && targetIdx == null) {
    if (b.enemies.filter((e) => e.hp > 0).length === 1) targetIdx = b.enemies.findIndex((e) => e.hp > 0);
    else { G.selected = G.selected === idx ? null : idx; render(); return; }
  }
  b.steam -= def.cost;
  b.hand.splice(idx, 1);
  G.selected = null;
  sfx.card();
  if (def.tag === 'simmer') {
    let timer = def.fx.simmer;
    if (b.utensils.includes('kettle')) timer = Math.max(1, timer - 1);
    b.pot.push({ inst: card, timer, targetIdx: targetIdx ?? 0 });
    logLine(`🍲 ${def.name} goes into the pot (lands in ${timer}).`);
    sfx.simmer();
  } else {
    const events = applyCardFx(b, card, targetIdx ?? 0, []);
    if (def.kind === 'attack') sfx.hit();
    showEvents(events);
    if (def.exhaust) logLine(`${def.name} is exhausted.`);
    else b.discard.push(card);
  }
  // FULL SERVICE: FLOOD + EBB + SIMMER in one turn fires the whole kitchen.
  if (!b.tagsPlayed.includes(def.tag)) b.tagsPlayed.push(def.tag);
  if (!b.serviceDone && serviceComplete(b.tagsPlayed)) {
    b.serviceDone = true;
    b.steam += 1;
    for (const e of b.enemies) if (e.hp > 0) e.soaked += 1;
    if (b.utensils.includes('menu')) { b.pearls += 12; }
    logLine('★ FULL SERVICE! +1 Steam, draw 1, every enemy Soaked.');
    floater('★ FULL SERVICE!', 470, 250, '#ffd166', 42);
    drawCards(1);
    sfx.bell();
  }
  if (!checkBattleEnd()) render();
}
function endTurn() {
  const b = G.battle;
  if (!b || b.busy) return;
  b.busy = true; G.selected = null;
  b.discard.push(...b.hand); b.hand = [];
  G.run.turns++;
  render();
  setTimeout(() => {
    const events = enemyTurn(b, G.rng, []);
    showEvents(events);
    render();
    setTimeout(() => {
      b.busy = false;
      if (b.hp > 0) { b.turn++; beginTurn(); sfx.turn(); }
      if (!checkBattleEnd()) render();
    }, 620);
  }, 420);
}
function enterNode(id) {
  const run = G.run;
  if (!availableNodes().includes(id)) return;
  const node = nodeById(run.map, id);
  run.nodeId = id; run.floor = node.floor; node.done = true;
  const best = Number(localStorage.getItem('tidepot-best') || 0);
  if (node.floor + 1 > best) localStorage.setItem('tidepot-best', String(node.floor + 1));
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startBattle(node);
  else if (node.type === 'shop') { makeShop(); G.screen = 'shop'; }
  else if (node.type === 'rest') { G.restMode = null; G.screen = 'rest'; }
  else { makeEvent(); G.screen = 'event'; }
  render();
}
function makeShop() {
  const cards = rollOffer().map((c) => ({ card: c, price: RARE.has(c.id) ? 95 : G.rng.int(45, 75), sold: false }));
  const utensil = rollUtensils()[0];
  G.shop = { cards, utensil, utensilPrice: 130, utensilSold: false, removed: false };
}
const EVENTS = [
  { title: '❓ A sealed crate drifts by', body: 'Something inside is humming a sea shanty. It smells of saffron and old coins.',
    choices: [
      { label: '<b>Open it</b> — gain 55 🪙, but a Soggy Napkin joins your deck', run: () => { G.run.gold += 55; G.run.deck.push(inst('napkin')); } },
      { label: '<b>Trade it unopened</b> — heal 14 HP', run: () => { G.run.hp = Math.min(G.run.maxHp, G.run.hp + 14); } },
    ] },
  { title: '❓ The ghost of a sous-chef', body: '“I seasoned everything twice,” she whispers. “That was the mistake. Or was it the secret?”',
    choices: [
      { label: '<b>Learn her secret</b> — add Spice Rack to your deck', run: () => G.run.deck.push(inst('spice')) },
      { label: '<b>Sharpen your knives</b> — upgrade a random card', run: () => upgradeRandom() },
    ] },
  { title: '❓ A whirlpool pantry', body: 'Jars orbit the drain: pickled storms, bottled moonlight, one very confident pickle.',
    choices: [
      { label: '<b>Dive in</b> — lose 8 HP, gain a rare card', run: () => { G.run.hp = Math.max(1, G.run.hp - 8); G.run.deck.push(inst(G.rng.pick([...RARE]))); } },
      { label: '<b>Fishing from the edge</b> — gain 40 🪙', run: () => { G.run.gold += 40; } },
    ] },
  { title: '❓ An ancient menu', body: 'Every dish is crossed out except one, circled three times: “THE TIDE, SERVED WARM.”',
    choices: [
      { label: '<b>Cook it</b> — add Flood Surge+ to your deck', run: () => G.run.deck.push(inst('surge', true)) },
      { label: '<b>Eat the menu</b> — +10 max HP', run: () => { G.run.maxHp += 10; G.run.hp += 10; } },
    ] },
  { title: '❓ A table set for no one', body: 'Twelve plates, twelve names, one chair still warm. The tide is holding its breath.',
    choices: [
      { label: '<b>Sit and eat</b> — heal 18 HP, a Soggy Napkin joins your deck', run: () => { G.run.hp = Math.min(G.run.maxHp, G.run.hp + 18); G.run.deck.push(inst('napkin')); } },
      { label: '<b>Clear the table</b> — gain 70 🪙', run: () => { G.run.gold += 70; } },
    ] },
  { title: '❓ The tide chart room', body: 'Every wall is a calendar of floods. Someone has circled today, three times, in red.',
    choices: [
      { label: '<b>Study the chart</b> — add Whirlpool to your deck', run: () => G.run.deck.push(inst('whirlpool')) },
      { label: '<b>Take the brass compass</b> — upgrade 2 random cards', run: () => { upgradeRandom(); upgradeRandom(); } },
    ] },
];
function makeEvent() { G.event = G.rng.pick(EVENTS); }
function upgradeRandom() {
  const plain = G.run.deck.filter((c) => !c.up && CARDS[c.id].up);
  if (plain.length) G.rng.pick(plain).up = true;
}
function gainUtensil(u) {
  G.run.utensils.push(u);
  if (u === 'ring') { G.run.maxHp += 14; G.run.hp = Math.min(G.run.maxHp, G.run.hp + 14); }
  if (u === 'apron') { G.run.maxHp += 10; G.run.hp = Math.min(G.run.maxHp, G.run.hp + 10); }
  if (u === 'whetstone') upgradeRandom();
}
function deckOverlayHTML() {
  const cards = G.run.deck.map((c) => cardHTML(c, 2)).join('');
  return `<div class="overlay"><div class="screentitle">🂠 Your Deck — ${G.run.deck.length} cards</div>
    <div class="deckgrid">${cards}</div>
    <button class="bigbtn" data-action="closedeck">BACK</button></div>`;
}
function shopHTML() {
  const s = G.shop;
  return `<div class="center-col">
    <div class="screentitle">🪙 Smuggler's Pantry</div>
    <div class="screensub">You have 🪙 ${G.run.gold} pearls · deck of ${G.run.deck.length}</div>
    <div class="shoprow">${s.cards.map((it, i) => `<div>${it.sold
      ? '<div class="card" style="align-items:center;justify-content:center;font-size:22px;font-weight:900">SOLD</div>'
      : cardHTML(it.card, 2, { attrs: `data-action="buycard" data-idx="${i}"` })}
      <div class="price ${G.run.gold < it.price ? 'cant' : ''}">🪙 ${it.price}</div></div>`).join('')}
      <div><button class="choice" style="width:200px;height:238px;text-align:center" data-action="buyutensil" ${s.utensilSold ? 'disabled' : ''}>
        <div style="font-size:50px">${CARD_ICON[UTENSILS[s.utensil].icon]}</div>
        <b>${esc(UTENSILS[s.utensil].name)}</b><br><span style="font-size:14px">${esc(UTENSILS[s.utensil].text)}</span></button>
      <div class="price ${G.run.gold < s.utensilPrice ? 'cant' : ''}">🪙 ${s.utensilPrice}</div></div>
    </div>
    <div style="display:flex;gap:16px">
      <button class="ghostbtn" data-action="removemode" ${s.removed || G.run.gold < 60 ? 'disabled' : ''}>
        🗑️ Remove a card — 🪙 60</button>
      <button class="bigbtn" data-action="tomap">LEAVE ▸</button>
    </div></div>`;
}
function restHTML() {
  if (G.restMode === 'upgrade') {
    const cards = G.run.deck.map((c, i) => cardHTML(c, 2, {
      cls: c.up || !CARDS[c.id].up ? 'unplayable' : 'playable',
      attrs: `data-action="upgradecard" data-idx="${i}"`,
    })).join('');
    return `<div class="center-col"><div class="screentitle">🔨 Sharpen at the Stove</div>
      <div class="screensub">Choose a card to upgrade forever</div>
      <div class="deckgrid">${cards}</div></div>`;
  }
  const heal = Math.round(G.run.maxHp * 0.3);
  return `<div class="center-col">
    <div style="font-size:76px">🔥🍲</div>
    <div class="screentitle">Ember Stove</div>
    <div class="screensub">A dry corner, a warm pot, a moment to breathe. HP ${G.run.hp}/${G.run.maxHp}</div>
    <button class="choice" data-action="restheal">🍵 <b>Rest &amp; sip broth</b> — heal ${heal} HP</button>
    <button class="choice" data-action="restupgrade">🔨 <b>Sharpen your tools</b> — upgrade 1 card</button>
  </div>`;
}
function eventHTML() {
  return `<div class="center-col">
    <div class="screentitle">${esc(G.event.title)}</div>
    <p style="max-width:640px;text-align:center;font-size:19px;line-height:1.55">${esc(G.event.body)}</p>
    ${G.event.choices.map((c, i) => `<button class="choice" data-action="eventchoice" data-idx="${i}">${c.label}</button>`).join('')}
  </div>`;
}
function endHTML() {
  const won = G.run.hp > 0;
  return `<div class="center-col" style="inset:0">
    <div style="font-size:84px">${won ? '🏆🍽️🐙' : '🌊🍲💀'}</div>
    <div class="screentitle" style="font-size:54px">${won ? 'THE LAST TABLE IS SERVED!' : 'THE TIDE TAKES THE CHEF'}</div>
    <p style="max-width:680px;text-align:center;font-size:19px;line-height:1.6">
      ${won ? 'Maître Brine tastes the final course, pauses… and applauds with all eight arms. The drowned kitchen can finally close.'
            : `You reached floor ${G.run.floor + 1} of 12. The regulars send their compliments to the chef.`}</p>
    <div class="panel" style="font-size:18px;line-height:1.8;text-align:center">
      🍽️ Enemies served: <b>${G.run.kills}</b> · 🂠 Final deck: <b>${G.run.deck.length} cards</b> ·
      🥄 Utensils: <b>${G.run.utensils.length}</b> · ⏱️ Turns: <b>${G.run.turns}</b> · 🪙 Pearls: <b>${G.run.gold}</b></div>
    <button class="bigbtn" data-action="start">↻ &nbsp;DIVE AGAIN</button>
  </div>`;
}
function render() {
  let html = '';
  if (G.screen === 'title') html = titleHTML(localStorage.getItem('tidepot-best'));
  else if (G.screen === 'end') html = endHTML();
  else {
    html = topbarHTML(G.run, isMuted());
    if (G.screen === 'map') html += mapHTML(G.run, availableNodes());
    else if (G.screen === 'battle') html += battleHTML(G.run, G.battle, G.selected);
    else if (G.screen === 'reward') html += rewardHTML(G.run, G.offer, G.offerGold);
    else if (G.screen === 'utensil') html += utensilHTML(G.run, G.utensilOffer);
    else if (G.screen === 'shop') html += G.shop.removeMode ? removeHTML() : shopHTML();
    else if (G.screen === 'rest') html += restHTML();
    else if (G.screen === 'event') html += eventHTML();
    if (G.deckOpen) html += deckOverlayHTML();
  }
  app.innerHTML = html;
}
function removeHTML() {
  const cards = G.run.deck.map((c, i) => cardHTML(c, 2, {
    cls: 'playable', attrs: `data-action="removecard" data-idx="${i}"`,
  })).join('');
  return `<div class="center-col"><div class="screentitle">🗑️ Remove a Card — 🪙 60</div>
    <div class="deckgrid">${cards}</div>
    <button class="ghostbtn" data-action="cancelremove">Cancel</button></div>`;
}
app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action; const idx = Number(el.dataset.idx);
  if (a === 'start') { newRun(); sfx.bell(); }
  else if (a === 'node') { enterNode(el.dataset.id); return; }
  else if (a === 'card') { playCard(idx); return; }
  else if (a === 'enemy') { if (G.selected != null) playCard(G.selected, idx); return; }
  else if (a === 'endturn') { endTurn(); return; }
  else if (a === 'reward') { G.run.deck.push(G.offer[idx]); G.screen = 'map'; sfx.coin(); }
  else if (a === 'skipreward') G.screen = 'map';
  else if (a === 'utensil') { gainUtensil(G.utensilOffer[idx]); G.screen = 'reward'; }
  else if (a === 'buycard') {
    const it = G.shop.cards[idx];
    if (!it.sold && G.run.gold >= it.price) { G.run.gold -= it.price; it.sold = true; G.run.deck.push(it.card); sfx.coin(); }
  } else if (a === 'buyutensil') {
    if (!G.shop.utensilSold && G.run.gold >= G.shop.utensilPrice) {
      G.run.gold -= G.shop.utensilPrice; G.shop.utensilSold = true; gainUtensil(G.shop.utensil); sfx.coin();
    }
  } else if (a === 'removemode') G.shop.removeMode = true;
  else if (a === 'cancelremove') G.shop.removeMode = false;
  else if (a === 'removecard') {
    if (G.run.gold >= 60) { G.run.gold -= 60; G.run.deck.splice(idx, 1); G.shop.removed = true; G.shop.removeMode = false; }
  } else if (a === 'tomap') G.screen = 'map';
  else if (a === 'restheal') { G.run.hp = Math.min(G.run.maxHp, G.run.hp + Math.round(G.run.maxHp * 0.3)); G.screen = 'map'; }
  else if (a === 'restupgrade') G.restMode = 'upgrade';
  else if (a === 'upgradecard') {
    const c = G.run.deck[idx];
    if (!c.up && CARDS[c.id].up) { c.up = true; G.restMode = null; G.screen = 'map'; }
  } else if (a === 'eventchoice') { G.event.choices[idx].run(); G.screen = 'map'; sfx.coin(); }
  else if (a === 'deck') G.deckOpen = true;
  else if (a === 'closedeck') G.deckOpen = false;
  else if (a === 'mute') setMuted(!isMuted());
  render();
});
document.addEventListener('keydown', (ev) => {
  if (G.screen === 'battle' && !G.deckOpen) {
    const n = Number(ev.key);
    if (n >= 1 && n <= 9) playCard(n - 1);
    else if (ev.key.toLowerCase() === 'e') endTurn();
    else if (ev.key === 'Escape') { G.selected = null; render(); }
  }
  if (ev.key.toLowerCase() === 'd' && G.run && G.screen !== 'end' && G.screen !== 'title') {
    G.deckOpen = !G.deckOpen; render();
  }
  if (ev.key === 'Enter' && (G.screen === 'title' || G.screen === 'end')) { newRun(); render(); }
});
// ---- ambient sea: gradient depths, light rays, rising bubbles ----
const sea = document.getElementById('sea').getContext('2d');
const bubbles = Array.from({ length: 70 }, () => ({
  x: Math.random() * 1280, y: Math.random() * 800, r: 1.5 + Math.random() * 4.5, v: 0.25 + Math.random() * 0.8,
}));
function drawSea(t) {
  const g = sea.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#0d4258'); g.addColorStop(0.45, '#08304a'); g.addColorStop(1, '#041a2a');
  sea.fillStyle = g; sea.fillRect(0, 0, 1280, 800);
  sea.save(); sea.globalAlpha = 0.1; sea.fillStyle = '#bfeaff';
  for (let i = 0; i < 5; i++) {
    const x = 140 + i * 260 + Math.sin(t / 2600 + i) * 34;
    sea.beginPath(); sea.moveTo(x, 0); sea.lineTo(x + 74, 0); sea.lineTo(x + 190, 800); sea.lineTo(x + 40, 800); sea.fill();
  }
  sea.restore();
  // the drowned kitchen itself: arched windows, hanging pans, set tables
  sea.save();
  sea.fillStyle = '#0a3a52';
  for (let i = 0; i < 4; i++) {
    const x = 120 + i * 320;
    sea.beginPath();
    sea.moveTo(x, 430); sea.lineTo(x, 190); sea.arc(x + 75, 190, 75, Math.PI, 0); sea.lineTo(x + 150, 430);
    sea.closePath(); sea.fill();
    sea.strokeStyle = '#c9973f55'; sea.lineWidth = 5; sea.stroke();
    sea.strokeStyle = '#082f47'; sea.lineWidth = 7;
    sea.beginPath(); sea.moveTo(x + 75, 118); sea.lineTo(x + 75, 430);
    sea.moveTo(x, 300); sea.lineTo(x + 150, 300); sea.stroke();
  }
  sea.strokeStyle = '#041e2e'; sea.lineWidth = 4;
  for (const [x, len, r] of [[300, 66, 30], [392, 92, 24], [888, 74, 28], [980, 100, 22], [640, 58, 26]]) {
    sea.beginPath(); sea.moveTo(x, 52); sea.lineTo(x, 52 + len); sea.stroke();
    sea.fillStyle = '#041e2e';
    sea.beginPath(); sea.arc(x, 52 + len + r, r, 0, 7); sea.fill();
    sea.fillStyle = '#c9973f33';
    sea.beginPath(); sea.arc(x, 52 + len + r, r - 7, 0, 7); sea.fill();
  }
  // chequered kitchen floor, long drowned
  for (let row = 0; row < 4; row++) {
    const y = 668 + row * 36; const h = 36;
    for (let col = 0; col < 16; col++) {
      sea.fillStyle = (row + col) % 2 ? '#07293e' : '#0a364e';
      sea.fillRect(col * 86 - row * 22, y, 84, h - 3);
    }
  }
  sea.fillStyle = '#041e2ecc';
  for (const x of [196, 1046]) { // set tables with cloches, waiting a century
    sea.fillRect(x - 74, 606, 148, 14);
    sea.fillRect(x - 8, 620, 16, 66);
    sea.beginPath(); sea.arc(x, 606, 40, Math.PI, 0); sea.fill();
    sea.beginPath(); sea.arc(x, 560, 7, 0, 7); sea.fill();
  }
  sea.strokeStyle = '#14532d99'; sea.lineWidth = 9; sea.lineCap = 'round';
  for (const [x, hgt] of [[36, 210], [70, 150], [1218, 230], [1250, 160], [470, 90], [820, 80]]) {
    sea.beginPath(); sea.moveTo(x, 800);
    sea.quadraticCurveTo(x + 26, 800 - hgt * 0.55, x - 8, 800 - hgt); sea.stroke();
  }
  sea.fillStyle = '#b03a1e88';
  for (const [x, y, r] of [[110, 756, 17], [138, 770, 12], [1150, 760, 15], [1122, 774, 11]]) {
    sea.beginPath(); sea.arc(x, y, r, 0, 7); sea.fill();
  }
  sea.restore();
  sea.fillStyle = '#06263699';
  sea.beginPath(); sea.ellipse(180, 818, 420, 90, 0, 0, 7); sea.ellipse(1120, 826, 460, 100, 0, 0, 7); sea.fill();
  sea.strokeStyle = '#ffffff55'; sea.lineWidth = 1.4;
  for (const b of bubbles) {
    b.y -= b.v; b.x += Math.sin(t / 700 + b.r * 9) * 0.25;
    if (b.y < -8) { b.y = 808; b.x = Math.random() * 1280; }
    sea.beginPath(); sea.arc(b.x, b.y, b.r, 0, 7); sea.stroke();
  }
  requestAnimationFrame(drawSea);
}
requestAnimationFrame(drawSea);
function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 800);
  document.getElementById('stage').style.transform = `scale(${s})`;
}
addEventListener('resize', fitStage); fitStage();

// ---- screenshot demo states: real game states, seeded, for the dossier ----
function demoState(kind) {
  newRun();
  const run = G.run;
  run.deck = ['fillet', 'lid', 'taste', 'splash', 'surge', 'boil', 'ebbblade', 'saltcrust',
    'mise', 'hotoil', 'chum', 'coral', 'skewer', 'recipe', 'whirlpool', 'chowder'].map((id) => inst(id));
  run.utensils = ['ladle', 'saltcellar', 'menu'];
  run.gold = 118;
  if (kind === 'map') {
    run.floor = 5; run.hp = 54;
    const here = run.map[5].reduce((a, n) => (n.next.length > a.next.length ? n : a), run.map[5][0]);
    here.done = true; run.nodeId = here.id;
    for (let f = 0; f < 5; f++) run.map[f][0].done = true;
    G.screen = 'map'; render(); return;
  }
  if (kind === 'reward') {
    run.floor = 4; run.hp = 58; G.offerGold = 24;
    G.offer = [inst('stockpot'), inst('whirlpool'), inst('spice')];
    G.screen = 'reward'; render(); return;
  }
  const node = kind === 'boss'
    ? { type: 'boss', floor: 11 } : { type: 'battle', floor: 5 };
  run.floor = node.floor; run.hp = kind === 'boss' ? 47 : 61;
  if (kind === 'boss') { run.utensils = ['ladle', 'kettle', 'skillet', 'spoon', 'menu']; run.deck.push(inst('anchor'), inst('braise', true)); }
  startBattle(node);
  const b = G.battle;
  if (kind === 'battle') {
    b.enemies = [makeEnemy('hermit', G.rng, 5), makeEnemy('waiter', G.rng, 5)];
    b.enemies[0].intent = { kind: 'attack', dmg: 10 };
    b.enemies[1].intent = { kind: 'attack', dmg: 8 };
  }
  b.turn = 3; b.tide = 3; b.steam = 4; b.block = 8; b.seasoned = 2;
  b.tagsPlayed = ['flood', 'ebb', 'simmer']; b.serviceDone = true;
  b.hand = (kind === 'boss'
    ? [inst('surge'), inst('ebbblade'), inst('coral'), inst('hotoil'), inst('mise')]
    : [inst('surge'), inst('ebbblade'), inst('boil'), inst('splash'), inst('saltcrust')]);
  b.draw = run.deck.slice(0, 7).map((c) => ({ ...c }));
  b.discard = [inst('lid'), inst('taste')];
  b.pot = [{ inst: inst(kind === 'boss' ? 'braise' : 'boil'), timer: 1, targetIdx: 0 }];
  if (kind !== 'boss') {
    b.enemies[0].hp = Math.round(b.enemies[0].maxHp * 0.62);
    b.enemies[0].soaked = 2; b.enemies[0].scald = 4;
    if (b.enemies[1]) { b.enemies[1].block = 8; b.enemies[1].weak = 1; }
  } else {
    b.enemies[0].hp = 96; b.enemies[0].soaked = 2; b.enemies[0].str = 3;
    b.enemies[0].intent = { kind: 'buff', str: 3 };
  }
  b.log = kind === 'boss'
    ? ['★ FULL SERVICE! +1 Steam, draw 1, all Soaked.', '🍲 Slow Braise lands from the pot next turn!', '— Turn 3: HIGH TIDE, FLOOD cards +3 —']
    : ['★ FULL SERVICE! +1 Steam, draw 1, all Soaked.', '🍲 Rolling Boil lands from the pot next turn!', '— Turn 3: HIGH TIDE, FLOOD cards +3 —'];
  G.screen = 'battle'; render();
  setTimeout(() => {
    floater('-17', enemyX(0) + 66, 302, '#ffd166', 46);
    floater('💧 Soaked 2', enemyX(0) + 26, 340, '#bfeaff', 24);
    if (kind === 'boss') floater('🍲 BRAISE INCOMING', 520, 360, '#ff9d6b', 30);
  }, 260);
}
const shot = params.get('shot');
if (shot) demoState(shot); else render();
