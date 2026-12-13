// render.js — every screen as HTML: title, map of rooms, battle with
// hand / Steam / intents / tide gauge / simmer pot / FULL SERVICE,
// rewards, shop, rest. 54 cards, 18 utensils, 20 foes, 12 floors.
import { CARDS, UTENSILS, RARE, TIDE_CYCLE, TIDE_NAMES, cardDef, scaledFx, serviceProgress } from './cards.js';
import { INTENT_ICON, intentLabel } from './enemies.js';
import { creatureSVG, CARD_ICON, NODE_ICON } from './art.js';
import { NODE_NAMES, ACTS, FLOORS } from './map.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHTML(inst, tide, opts = {}) {
  const { def, fx, bonus } = scaledFx(inst, tide);
  let text = def.text;
  if (bonus && def.fx.dmg) text = text.replace(String(def.fx.dmg), `<b>${fx.dmg}</b>`);
  else if (fx.dmg) text = text.replace(String(def.fx.dmg), `<b>${fx.dmg}</b>`);
  if (bonus && def.fx.block) text = text.replace(String(def.fx.block), `<b>${fx.block}</b>`);
  const tag = def.tag === 'flood' ? `🌊 FLOOD +${tide}` : def.tag === 'ebb' ? `🏖 EBB +${3 - tide}`
    : def.tag === 'simmer' ? `🍲 SIMMER ${fx.simmer}`
    : def.kind.toUpperCase();
  const rot = `${opts.rot ? `transform:rotate(${opts.rot}deg) translateY(${Math.abs(opts.rot) * 2.2}px);` : ''}${opts.z ? `z-index:${opts.z};` : ''}`;
  return `<div class="card ${def.tag} ${opts.cls || ''}" style="${rot}" ${opts.attrs || ''}>
    <div class="cost">${def.kind === 'curse' ? '✕' : def.cost}</div>
    ${RARE.has(inst.id) ? '<div class="gem" title="Rare card">★</div>' : ''}
    ${bonus ? `<div class="bonus">TIDE +${bonus}</div>` : ''}
    <div class="cname">${esc(def.name)}</div>
    <div class="art">${CARD_ICON[def.icon] || '🍽️'}</div>
    <div class="tag">${tag}</div>
    <div class="ctext">${text}</div>
  </div>`;
}

export function topbarHTML(run, muted) {
  const pct = Math.max(0, (run.hp / run.maxHp) * 100);
  const utensils = run.utensils.map((u) =>
    `<span title="${esc(UTENSILS[u].name)}: ${esc(UTENSILS[u].text)}">${CARD_ICON[UTENSILS[u].icon]}</span>`).join('');
  return `<div class="topbar">
    <div class="brand">🍲 TIDEPOT</div>
    <div class="stat hpwrap"><span class="lab">CHEF HP ${run.hp}/${run.maxHp}</span>
      <div class="hpbar"><div class="hpfill" style="width:${pct}%"></div></div></div>
    <div class="stat"><span class="lab">PEARLS</span>🪙 ${run.gold}</div>
    <div class="stat"><span class="lab">FLOOR</span>${run.floor + 1} / ${FLOORS}</div>
    <div class="stat"><span class="lab">DECK</span>🂠 ${run.deck.length} cards</div>
    <div class="utensils">${utensils}</div>
    <div class="topbtn">
      <button class="chipbtn" data-action="deck">View Deck</button>
      <button class="chipbtn" data-action="mute">${muted ? '🔇 Sound' : '🔊 Sound'}</button>
    </div>
  </div>`;
}

function tideHTML(battle) {
  const tide = battle.tide;
  const next = TIDE_CYCLE[(battle.turn) % TIDE_CYCLE.length];
  const bars = [0, 1, 2, 3].map((i) =>
    `<div class="tidebar ${i <= tide ? 'on' : ''}" style="height:${12 + i * 9}px"></div>`).join('');
  return `<div class="tidewrap">
    <div class="tname">🌊 THE TIDE · LEVEL ${tide} 🌊</div>
    <div class="tidebars">${bars}</div>
    <div class="tnow">${TIDE_NAMES[tide]}</div>
    <div class="tnext">🌊 FLOOD +${tide} · 🏖 EBB +${3 - tide} · next ${TIDE_NAMES[next]}</div>
    ${serviceHTML(battle)}
  </div>`;
}

// FULL SERVICE tracker: one FLOOD + one EBB + one SIMMER in a turn.
function serviceHTML(battle) {
  const chips = serviceProgress(battle.tagsPlayed || []).map(({ tag, done }) =>
    `<span class="svc ${tag} ${done ? 'done' : ''}">${done ? '✓' : '○'} ${tag.toUpperCase()}</span>`).join('');
  const label = battle.serviceDone ? '★ FULL SERVICE! +1 Steam · draw 1 · Soaked'
    : 'FULL SERVICE = FLOOD + EBB + SIMMER in one turn';
  return `<div class="service ${battle.serviceDone ? 'fired' : ''}"><div class="svclab">${label}</div><div>${chips}</div></div>`;
}

function potHTML(battle) {
  const chips = battle.pot.length
    ? battle.pot.map((p) => `<div class="potchip">🍲 ${esc(cardDef(p.inst).name)} · lands in ${p.timer}</div>`).join('')
    : '<div class="potempty">empty — play a SIMMER card</div>';
  return `<div class="potwrap">
    <div class="pot"><div class="soup"></div></div>
    <div class="potlabel">THE SIMMER POT</div>
    <div class="potcards">${chips}</div>
  </div>`;
}

function enemyHTML(e, idx, targetable) {
  if (e.hp <= 0) return `<div class="fighter" style="opacity:.25;filter:grayscale(1)">
    ${creatureSVG(e.def.art, e.def.hue)}<div class="fname">${esc(e.def.name)} — served!</div></div>`;
  const it = e.intent;
  const badges = [
    e.block ? `<span class="badge lid">🛡 Lid ${e.block}</span>` : '',
    e.str ? `<span class="badge hot">✦ +${e.str} STR</span>` : '',
    e.soaked ? `<span class="badge">💧 Soaked ${e.soaked}</span>` : '',
    e.scald ? `<span class="badge hot">🔥 Scald ${e.scald}</span>` : '',
    e.weak ? `<span class="badge">🕸 Weak ${e.weak}</span>` : '',
  ].join('');
  return `<div class="fighter ${e.def.boss ? 'boss' : ''} ${targetable ? 'targetable' : ''} ${e.shake ? 'shake' : ''}"
      data-action="enemy" data-idx="${idx}">
    <div class="intent ${it.kind}">${INTENT_ICON[it.kind]} ${intentLabel(it, e.str, e.weak)}</div>
    ${creatureSVG(e.def.art, e.def.hue)}
    <div class="fname">${esc(e.def.short || e.def.name)}</div>
    <div class="fhp"><div class="fhpfill" style="width:${(e.hp / e.maxHp) * 100}%"></div>
      <span>❤ ${e.hp} / ${e.maxHp}</span></div>
    <div class="badges">${badges}</div>
  </div>`;
}

export function battleHTML(run, battle, selected) {
  const hand = battle.hand.map((inst, i) => {
    const def = cardDef(inst);
    const playable = def.cost <= battle.steam && def.kind !== 'curse' && !battle.busy;
    const rot = (i - (battle.hand.length - 1) / 2) * 2.1;
    return cardHTML(inst, battle.tide, {
      rot, z: i + 1, cls: `${playable ? 'playable' : 'unplayable'} ${selected === i ? 'selected' : ''}`,
      attrs: `data-action="card" data-idx="${i}" title="Press ${i + 1}"`,
    });
  }).join('');
  const chefBadges = [
    battle.block ? `<span class="badge lid">🛡 Lid ${battle.block}</span>` : '',
    battle.seasoned ? `<span class="badge hot">🌶 Seasoned +${battle.seasoned}</span>` : '',
    battle.blockPerTurn ? `<span class="badge">🧊 Icebox ${battle.blockPerTurn}/turn</span>` : '',
  ].join('');
  const selDef = selected != null ? cardDef(battle.hand[selected]) : null;
  const hint = selDef && selDef.target === 'enemy'
    ? `🎯 Click an enemy — ${esc(selDef.name)}`
    : battle.busy ? '🍽️ The regulars are dining…' : '▶ Play a card · E = end turn';
  return `<div class="battlefield ${battle.isBoss ? 'bossfight' : battle.isElite ? 'elitefight' : '' }">
    ${tideHTML(battle)}
    <div class="chef-zone">
      <div class="fighter ${battle.chefShake ? 'shake' : ''}">
        ${creatureSVG('chef', 40)}
        <div class="fname">You — Chef of the Deep</div>
        <div class="fhp"><div class="fhpfill" style="width:${(battle.hp / battle.maxHp) * 100}%"></div>
          <span>❤ ${battle.hp} / ${battle.maxHp}</span></div>
        <div class="badges">${chefBadges}</div>
      </div>
    </div>
    ${potHTML(battle)}
    <div class="enemy-zone">${battle.enemies.map((e, i) => enemyHTML(e, i, !!(selDef && selDef.target === 'enemy'))).join('')}</div>
    <div class="hint">${hint}</div>
    <div class="handbar">
      <div class="steamorb"><div class="n">${battle.steam}</div><div class="l">💨 STEAM</div></div>
      <div class="piles">
        <div class="pile"><div class="n">${battle.draw.length}</div><div class="l">DRAW 🂠</div></div>
        <div class="pile"><div class="n">${battle.discard.length}</div><div class="l">DISCARD</div></div>
      </div>
      <div class="hand ${battle.hand.length > 5 ? 'crowded' : ''}">${hand}</div>
      <div class="turnlab">Turn ${battle.turn}<br>${battle.isBoss ? '🐙 BOSS' : battle.isElite ? '👑 ELITE' : '⚔️ Battle'}</div>
      <button class="bigbtn endturn" data-action="endturn" ${battle.busy ? 'disabled' : ''}>END TURN ▸</button>
    </div>
  </div>`;
}

export function mapHTML(run, available) {
  const W = 1280; const top = 140; const rowH = 48;
  const pos = (n) => ({
    x: W / 2 + (n.col - (n.cols - 1) / 2) * 172,
    y: top + (FLOORS - 1 - n.floor) * rowH,
  });
  const actBands = ACTS.map((act, i) => {
    const yTop = top + (FLOORS - 1 - act.floors[1]) * rowH - 30;
    const yBot = top + (FLOORS - 1 - act.floors[0]) * rowH + 30;
    return `<div class="actband act${i}" style="top:${yTop}px;height:${yBot - yTop}px">
      <span>${act.name}</span></div>`;
  }).join('');
  let edges = '';
  for (const row of run.map) for (const n of row) for (const nid of n.next) {
    const target = run.map.flat().find((m) => m.id === nid);
    const a = pos(n); const b = pos(target);
    const live = available.includes(nid) && n.id === run.nodeId;
    edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
      stroke="${live ? '#ffd166' : '#5aa7c9'}" stroke-width="${live ? 6 : 3.5}"
      ${live ? '' : 'stroke-dasharray="2 9"'} stroke-linecap="round" opacity="${live ? 1 : 0.75}"/>`;
  }
  const nodes = run.map.flat().map((n) => {
    const p = pos(n);
    const cls = ['mapnode', n.type, n.done ? 'done' : '', n.id === run.nodeId ? 'here' : '',
      available.includes(n.id) ? 'avail' : ''].join(' ');
    const label = n.type === 'boss' ? '🐙 THE LAST TABLE' : NODE_NAMES[n.type];
    return `<div class="${cls}" style="left:${p.x}px;top:${p.y}px" data-action="node" data-id="${n.id}"
        title="${label}">${NODE_ICON[n.type]}</div>
      ${available.includes(n.id)
        ? `<div class="nodelab" style="left:${p.x}px;top:${p.y + 34}px">${label}</div>`
        : n.type === 'boss' ? `<div class="nodelab" style="left:${p.x + 128}px;top:${p.y - 28}px;font-size:16px;color:#ffb199">${label}</div>` : ''}`;
  }).join('');
  const tags = { flood: 0, ebb: 0, simmer: 0, plain: 0 };
  for (const inst of run.deck) tags[cardDef(inst).tag]++;
  return `<div class="mapwrap">
    ${actBands}
    <svg width="1280" height="748" style="position:absolute;inset:0">${edges}</svg>
    <div class="maphead"><h2>🗺️ The Descent to the Last Table — 12 floors, 3 acts</h2>
      <p>Pick a glowing room. Every road ends at Maître Brine, Keeper of the Last Table 🐙</p></div>
    ${nodes}
    <div class="maplegend"><h3>ROOMS</h3>
      ⚔️ Battle<br>👑 Elite — utensil!<br>🔥 Ember Stove<br>🪙 Pantry (shop)<br>❓ Strange Currents<br>🐙 Boss — the end</div>
    <div class="deckpeek"><h3>YOUR DECK · ${run.deck.length} CARDS</h3>
      <div class="contentstrip">54 cards · 18 utensils<br>20 foes · 9 events</div>
      <div class="mixline" style="color:#7fe0ff">🌊 FLOOD × ${tags.flood}</div>
      <div class="mixline" style="color:#ffcf99">🏖 EBB × ${tags.ebb}</div>
      <div class="mixline" style="color:#ffb199">🍲 SIMMER × ${tags.simmer}</div>
      <div style="margin-top:6px">Play all three in one turn:<br><b style="color:#ffd166">★ FULL SERVICE</b></div>
      ${run.utensils.length ? `<div style="margin-top:8px">🥄 ${run.utensils.map((u) => esc(UTENSILS[u].name)).join(' · ')}</div>` : ''}</div>
  </div>`;
}

export function titleHTML(best) {
  return `<div class="center-col" style="inset:0">
    <div style="font-size:64px">🍲 🌊 🐙</div>
    <h1 class="title">TIDEPOT</h1>
    <div class="subtitle">The Drowned Kitchen · a roguelike deckbuilder</div>
    <p style="max-width:760px;text-align:center;font-size:18.5px;line-height:1.55">
      You are the last chef of a kitchen that sank a century ago. The regulars are
      still hungry. Descend 12 floors through 3 acts, build your deck from
      <b>54 cards</b>, wield <b>18 utensils</b>, face <b>20 foes</b>, and serve
      <b style="color:#ffd166">Maître Brine</b> his final course.</p>
    <div class="howto">
      <div class="box"><h3>🌊 Ride the tide</h3>The tide rises and falls every turn.
        <b>FLOOD</b> cards grow at high tide, <b>EBB</b> cards grow at low tide.
        The bonus is printed on the card — plan around the gauge.</div>
      <div class="box"><h3>🍲 Mind the pot</h3><b>SIMMER</b> cards go into the pot and land
        1–2 turns later, far bigger. Play FLOOD + EBB + SIMMER in one turn for
        <b>FULL SERVICE</b>: +1 Steam, draw 1, every enemy Soaked.</div>
      <div class="box"><h3>⚔️ Read intents</h3>Every enemy shows its next move.
        Block the big hit, soak them for +50% damage, and never waste Steam.</div>
    </div>
    <button class="bigbtn" data-action="start">▶ &nbsp;DIVE &amp; COOK</button>
    <div class="keys">Mouse or keys 1–9 to play cards · E end turn · M map · D deck
      ${best ? ` · Best descent: floor ${best}` : ''}</div>
  </div>`;
}

export function rewardHTML(run, offer, gold) {
  const tags = { flood: 0, ebb: 0, simmer: 0 };
  for (const inst of run.deck) if (tags[cardDef(inst).tag] != null) tags[cardDef(inst).tag]++;
  const utensils = run.utensils.length
    ? run.utensils.map((u) => `${CARD_ICON[UTENSILS[u].icon]} ${esc(UTENSILS[u].name)}`).join(' · ')
    : 'no utensils yet — elites drop them';
  return `<div class="center-col">
    <div class="screentitle">🍽️ Course Served!</div>
    <div class="screensub">+${gold} 🪙 pearls · Choose 1 card for your deck (${run.deck.length} cards) — or skip</div>
    <div class="rewardrow">${offer.map((inst, i) =>
      cardHTML(inst, 2, { attrs: `data-action="reward" data-idx="${i}"` })).join('')}</div>
    <button class="ghostbtn" data-action="skipreward">Skip — keep the deck lean</button>
    <div class="deckmix">
      <div class="contentstrip">54 cards · 18 utensils · 20 foes · 9 events</div>
      <b>YOUR DECK MIX</b> &nbsp; 🌊 FLOOD ${tags.flood} &nbsp;·&nbsp; 🏖 EBB ${tags.ebb} &nbsp;·&nbsp; 🍲 SIMMER ${tags.simmer}
      &nbsp;—&nbsp; play all three in one turn for <b style="color:#ffd166">FULL SERVICE</b><br>
      <span>🥄 Utensils: ${utensils}</span>
    </div>
  </div>`;
}

export function utensilHTML(run, offer) {
  return `<div class="center-col">
    <div class="screentitle">👑 Elite Defeated!</div>
    <div class="screensub">The Head Cook drops a utensil. Choose one:</div>
    <div class="rewardrow">${offer.map((u, i) => `
      <button class="choice" style="width:300px;text-align:center" data-action="utensil" data-idx="${i}">
        <div style="font-size:54px">${CARD_ICON[UTENSILS[u].icon]}</div>
        <b style="font-size:21px">${esc(UTENSILS[u].name)}</b><br>${esc(UTENSILS[u].text)}</button>`).join('')}</div>
  </div>`;
}
