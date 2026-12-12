// map.js — the descent: twelve floors in three acts (the Flooded Pantry,
// the Dining Hall, the Last Table). Paths branch and merge; the road
// ahead (and the boss at the end of it) is always visible.
export const FLOORS = 12;
export const ACTS = [
  { name: 'ACT I · THE FLOODED PANTRY', floors: [0, 3] },
  { name: 'ACT II · THE DINING HALL', floors: [4, 7] },
  { name: 'ACT III · THE LAST TABLE', floors: [8, 11] },
];
export const actOf = (floor) => ACTS.findIndex((a) => floor >= a.floors[0] && floor <= a.floors[1]);
export function generateMap(rng) {
  const rows = [];
  for (let f = 0; f < FLOORS; f++) {
    const count = f === FLOORS - 1 ? 1 : f === 0 ? 3 : rng.int(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      let type = 'battle';
      if (f === FLOORS - 1) type = 'boss';
      else if (f === FLOORS - 2) type = i === 0 ? 'rest' : rng.pick(['rest', 'shop', 'elite']);
      else if (f === 4 || f === 8) type = rng.pick(['elite', 'battle', 'event', 'shop']);
      else if (f > 0) {
        const roll = rng.next();
        type = roll < 0.52 ? 'battle' : roll < 0.64 ? 'event' : roll < 0.76 ? 'shop'
          : roll < 0.88 ? 'rest' : 'elite';
      }
      row.push({ id: `f${f}n${i}`, floor: f, col: i, cols: count, type, next: [], done: false });
    }
    rows.push(row);
  }
  for (let f = 0; f < FLOORS - 1; f++) {
    const cur = rows[f]; const nxt = rows[f + 1];
    cur.forEach((node, i) => {
      const center = nxt.length === 1 ? 0 : Math.round((i / Math.max(1, cur.length - 1)) * (nxt.length - 1));
      const targets = new Set([center]);
      if (rng.chance(0.55)) targets.add(Math.max(0, center - 1));
      if (rng.chance(0.55)) targets.add(Math.min(nxt.length - 1, center + 1));
      node.next = [...targets].sort((a, b) => a - b).map((j) => nxt[j].id);
    });
    // guarantee every node above is reachable from somewhere below
    const reached = new Set(cur.flatMap((n) => n.next));
    nxt.forEach((node, j) => {
      if (!reached.has(node.id)) {
        const from = cur[Math.min(cur.length - 1, Math.round((j / Math.max(1, nxt.length - 1)) * (cur.length - 1)))];
        from.next = [...new Set([...from.next, node.id])];
      }
    });
  }
  return rows;
}
export function nodeById(rows, id) {
  for (const row of rows) for (const n of row) if (n.id === id) return n;
  return null;
}
export const NODE_NAMES = {
  battle: 'Hungry Regulars', elite: 'ELITE — Head Cook', rest: 'Ember Stove',
  shop: "Smuggler's Pantry", event: 'Strange Currents', boss: 'THE LAST TABLE',
};
