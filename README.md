# TIDEPOT — The Drowned Kitchen

A complete roguelike deckbuilder in the browser: you are the last chef of a
kitchen that sank a century ago, and the regulars are still hungry.
**54 cards, 18 utensils, 20 foes, 9 events, 12 floors in 3 acts, 1 boss.**
Permadeath; the deck is the run.

## The three hooks (all readable on the battle screen)

- **Ride the tide** — the tide rises and falls every turn (0–3). FLOOD cards
  grow at high tide, EBB cards grow at low tide; the bonus is printed on the
  card face, live, and the tide gauge shows now and next. Some cards move
  the tide itself (Moonrise raises it, Drain the Room lowers it), repricing
  the rest of your turn.
- **Mind the pot** — SIMMER cards go into the pot and land 1–2 turns later,
  far bigger: Rolling Boil, Slow Braise, Grand Banquet, Pressure Cook
  (kills refund Steam), Leftovers. The pot and its countdown chips sit in
  the middle of the battlefield.
- **FULL SERVICE** — play a FLOOD, an EBB and a SIMMER card in one turn and
  the kitchen fires on all burners: +1 Steam, draw 1, every enemy Soaked.
  The tracker under the tide gauge shows your progress.

## Content

- **54 cards** (starter 10, reward pool 50, 13 rares with a gold ★ gem):
  finishers that punish hurt foes (King Tide, Low-Water Lunge), Brine Rend
  (damage per Soaked, then clear it), Lid Slam (damage = your Lid),
  Floodgate (+damage per card in the pot), Mudflat Trap (spread statuses),
  All-In Stew (spend all Steam), Urchin Apron (thorns), Clean Towel (purge
  a curse), Echo Recipe (conjure a card), Spring Tide (Steam next turn),
  plus Soaked (+50% damage taken), Scald, Weak, Seasoned and Lid block.
- **18 utensils** (relics from elites, the shop and events): Tide Bell,
  Iron Tongs, Pickle Fork, Golden Colander, Ember Mitt, Captain's Key,
  Copper Kettle, Gilded Menu and more — each rewires a rule.
- **20 foes**: 16 regulars in three act pools (Brine Crab, Ink Squid, Moon
  Jelly, Soup Turtle, Loan Shark who steals pearls, Monkfish Abbot who
  mends allies, Lobster Maître d'…), 3 elites (Pressure-Cooker Golem, The
  Sous-Chef, The Banquet Beast who summons help) and the boss, Maître
  Brine, Keeper of the Last Table. Every enemy shows its intent — attack,
  guard, buff, curse, summon, mend or steal — above its head.
- **12 floors, 3 acts** (Flooded Pantry, Dining Hall, Last Table):
  branching map of battles, elites, Ember Stove (heal or upgrade),
  Smuggler's Pantry (buy cards/utensils, remove a card), 9 strange-current
  events, and the boss. Post-battle three-card draft with a deck-mix
  readout; elite utensil draft; win/lose settlement with run stats.

Play: `node serve.ts` then open http://localhost:8123 — mouse, or keys
1–9 to play cards, E to end turn, D for the deck. No network, no assets:
all art is hand-drawn inline SVG, all sound is synthesized WebAudio.

Source layout: `game/src/cards.js` (54 cards, 18 utensils, tide rules,
FULL SERVICE), `enemies.js` (20 intent machines, act pools),
`combat.js` (battle arithmetic: finishers, rend, thorns, summons, theft),
`map.js` (12 floors, 3 acts), `art.js` (SVG creatures), `render.js`
(screens), `audio.js` (synth), `main.js` (game flow, 9 events, shop).
