# TIDEPOT — The Drowned Kitchen

A complete roguelike deckbuilder in the browser: you are the last chef of a
kitchen that sank a century ago, and the regulars are still hungry.

- **Ride the tide** — the tide rises and falls every turn. FLOOD cards grow
  at high tide, EBB cards grow at low tide; the bonus is printed on the card.
- **Mind the pot** — SIMMER cards go into the pot and land 1–2 turns later,
  far bigger.
- **Read intents** — every enemy shows its next move above its head.
- Descend a 9-floor branching map (battles, elites, Ember Stove, Smuggler's
  Pantry, strange currents) to Maître Brine, Keeper of the Last Table.
  24 cards, 8 utensils, 7 regulars, 1 boss. Permadeath; the deck is the run.

Play: `node serve.ts` then open http://localhost:8123 — mouse, or keys
1–9 to play cards, E to end turn, D for the deck. No network, no assets:
all art is inline SVG, all sound is synthesized WebAudio.

Source layout: `game/src/cards.js` (cards, utensils, tide rules),
`enemies.js` (intent machines), `combat.js` (battle arithmetic),
`map.js` (the descent), `art.js` (SVG creatures), `render.js` (screens),
`audio.js` (synth), `main.js` (game flow).
