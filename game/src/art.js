// art.js — every creature is hand-drawn inline SVG (no image files):
// a brass-helmeted chef-diver against 20 hungry regulars of the deep
// (crab, eel, kelp, urchin, waiter, hermit, golem, squid, jelly,
// turtle, shark and the octopus Maître Brine).
const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r + 2.5}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="#14202b"/>`;
export function creatureSVG(art, hue) {
  const body = `hsl(${hue} 62% 52%)`, dark = `hsl(${hue} 58% 34%)`, lite = `hsl(${hue} 80% 72%)`;
  const wrap = (inner) => `<svg viewBox="0 0 200 170" class="creature" aria-hidden="true">${inner}</svg>`;
  switch (art) {
    case 'chef': return wrap(`
      <ellipse cx="100" cy="152" rx="52" ry="10" fill="#000" opacity=".28"/>
      <path d="M62 150 q-4-52 38-58 q42 6 38 58 z" fill="#f4ead2"/>
      <path d="M62 150 q-4-52 38-58 q42 6 38 58 l-10 0 q2-40-28-46 q-30 6-28 46z" fill="#e2d3ac"/>
      <rect x="86" y="104" width="28" height="34" rx="5" fill="#c8452c"/>
      <circle cx="100" cy="62" r="40" fill="#c9973f"/><circle cx="100" cy="62" r="40" fill="none" stroke="#8a6220" stroke-width="5"/>
      <circle cx="100" cy="64" r="27" fill="#9fd8e8"/><circle cx="100" cy="64" r="27" fill="none" stroke="#6b4d16" stroke-width="4"/>
      ${eye(90, 60, 3.4)}${eye(110, 60, 3.4)}
      <path d="M90 76 q10 7 20 0" stroke="#14202b" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <circle cx="66" cy="44" r="6" fill="#8a6220"/><circle cx="134" cy="44" r="6" fill="#8a6220"/>
      <path d="M100 22 v-12 M88 14 h24" stroke="#8a6220" stroke-width="5" stroke-linecap="round"/>
      <path d="M138 108 q26-8 30-34" stroke="#f4ead2" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M168 74 l14-22 M182 52 l-4 16 M182 52 l-16 2" stroke="#dfe9ee" stroke-width="5" stroke-linecap="round"/>
      <path d="M62 112 q-24 4-30 24" stroke="#f4ead2" stroke-width="13" fill="none" stroke-linecap="round"/>
      <ellipse cx="30" cy="140" rx="17" ry="6" fill="#7d8b93"/><path d="M16 140 a14 10 0 0 1 28 0z" fill="#aebbc2"/>
      <path d="M74 34 a40 40 0 0 1 26-12" stroke="#ffe9a8" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>
      <circle cx="64" cy="84" r="4" fill="#8a6220"/><circle cx="136" cy="84" r="4" fill="#8a6220"/>
      <path d="M82 100 q18 10 36 0 l-4 12 q-14 7-28 0z" fill="#c8452c"/>
      <rect x="70" y="140" width="60" height="8" rx="4" fill="#8a6220"/>
      <rect x="90" y="120" width="20" height="16" rx="3" fill="#e2d3ac" stroke="#b39b62" stroke-width="2.5"/>
      <circle cx="80" cy="70" r="5" fill="#ffb199" opacity=".8"/><circle cx="120" cy="70" r="5" fill="#ffb199" opacity=".8"/>`);
    case 'crab': return wrap(`
      <ellipse cx="100" cy="150" rx="62" ry="10" fill="#000" opacity=".28"/>
      ${[-1, 1].map((s) => `<path d="M${100 + s * 44} 118 q${s * 34} 6 ${s * 40} 26 M${100 + s * 40} 100 q${s * 38} -4 ${s * 46} 14" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <circle cx="${100 + s * 66}" cy="66" r="21" fill="${body}"/><path d="M${100 + s * 66} 46 l${s * 12} -14 l${s * 2} 18z" fill="${lite}"/>`).join('')}
      <ellipse cx="100" cy="106" rx="56" ry="38" fill="${body}"/>
      <path d="M52 96 q48-26 96 0 q-48 14-96 0z" fill="${lite}" opacity=".8"/>
      <path d="M84 74 v-16 M116 74 v-16" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>
      ${eye(84, 52, 5)}${eye(116, 52, 5)}
      <path d="M78 122 q22 12 44 0" stroke="#14202b" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${[70, 88, 106, 124].map((x) => `<path d="M${x} 132 l4 9 l4-9z" fill="#fff"/>`).join('')}
      <circle cx="72" cy="92" r="6" fill="${lite}" opacity=".8"/><circle cx="128" cy="92" r="6" fill="${lite}" opacity=".8"/>
      <circle cx="100" cy="84" r="5" fill="#ffd166"/>`);
    case 'eel': return wrap(`
      <ellipse cx="100" cy="152" rx="58" ry="9" fill="#000" opacity=".28"/>
      <path d="M28 140 q40-70 84-58 q44 12 34-40" stroke="${body}" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M28 140 q40-70 84-58 q44 12 34-40" stroke="${lite}" stroke-width="10" fill="none" stroke-linecap="round" opacity=".65"/>
      <circle cx="146" cy="40" r="24" fill="${body}"/>
      <path d="M146 16 v-12" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="146" cy="2" r="1" fill="none"/><circle cx="146" cy="8" r="8" fill="#ffe27a"/><circle cx="146" cy="8" r="14" fill="#ffe27a" opacity=".3"/>
      ${eye(140, 36, 4.4)}
      <path d="M156 52 q10 4 14-4" stroke="#14202b" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      ${[158, 166].map((x) => `<path d="M${x} 54 l3 8 l3-8z" fill="#fff"/>`).join('')}
      <path d="M64 108 q-16 14-30 10 q10-16 30-10z" fill="${dark}"/>`);
    case 'kelp': return wrap(`
      <ellipse cx="100" cy="152" rx="46" ry="9" fill="#000" opacity=".28"/>
      ${[-34, -16, 0, 16, 34].map((dx, i) => `<path d="M${100 + dx} 150 q${i % 2 ? 18 : -18} -50 ${dx * 0.4} -${86 + (i % 3) * 14}" stroke="${i % 2 ? body : dark}" stroke-width="15" fill="none" stroke-linecap="round"/>`).join('')}
      <circle cx="100" cy="76" r="27" fill="${lite}"/>
      ${eye(90, 72, 4.4)}${eye(110, 72, 4.4)}
      <ellipse cx="100" cy="90" rx="8" ry="10" fill="#14202b"/>
      <circle cx="76" cy="52" r="7" fill="#ffd166"/><circle cx="126" cy="44" r="6" fill="#ffd166"/><circle cx="100" cy="38" r="5" fill="#ffd166"/>`);
    case 'urchin': return wrap(`
      <ellipse cx="100" cy="150" rx="54" ry="9" fill="#000" opacity=".28"/>
      ${Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; const x = 100 + Math.cos(a) * 74, y = 92 + Math.sin(a) * 62; return `<path d="M100 92 L${x.toFixed(0)} ${y.toFixed(0)}" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>`; }).join('')}
      <circle cx="100" cy="92" r="42" fill="${body}"/>
      <circle cx="100" cy="92" r="42" fill="none" stroke="${lite}" stroke-width="3" stroke-dasharray="4 7"/>
      ${eye(86, 84, 5)}${eye(114, 84, 5)}
      <path d="M84 108 q16-10 32 0" stroke="#14202b" stroke-width="4.4" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="60" r="7" fill="#e8e3d5"/><path d="M94 54 l12 12 M106 54 l-12 12" stroke="#8a6220" stroke-width="3"/>`);
    case 'waiter': return wrap(`
      <ellipse cx="100" cy="152" rx="48" ry="9" fill="#000" opacity=".28"/>
      <path d="M64 150 q0-58 36-62 q36 4 36 62z" fill="#22303d"/>
      <path d="M88 92 l12 26 l12-26 l-12-6z" fill="#f4ead2"/>
      <path d="M92 96 l8 6 l8-6 l-8 12z" fill="#c8452c"/>
      <circle cx="100" cy="58" r="30" fill="#b9d6c9"/>
      <path d="M70 52 q30-30 60 0 l0-8 q-30-24-60 0z" fill="#14202b"/>
      ${eye(89, 58, 4)}${eye(111, 58, 4)}
      <path d="M88 76 q12 6 24 0" stroke="#14202b" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M134 104 q30-4 38-26" stroke="#22303d" stroke-width="12" fill="none" stroke-linecap="round"/>
      <ellipse cx="172" cy="74" rx="24" ry="5" fill="#c7d3da"/><path d="M154 74 a18 14 0 0 1 36 0z" fill="#e6eef2"/>
      <circle cx="172" cy="58" r="4" fill="#8a6220"/>
      <circle cx="84" cy="118" r="3.4" fill="#ffd166"/><circle cx="116" cy="118" r="3.4" fill="#ffd166"/>
      <path d="M84 132 h32" stroke="#ffd166" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="78" cy="68" r="5" fill="#8fc9b8" opacity=".8"/><circle cx="122" cy="68" r="5" fill="#8fc9b8" opacity=".8"/>
      <path d="M158 66 a18 14 0 0 1 12-8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`);
    case 'hermit': return wrap(`
      <ellipse cx="100" cy="150" rx="58" ry="9" fill="#000" opacity=".28"/>
      <path d="M40 142 a62 56 0 0 1 104-44 a44 40 0 0 1-30 62z" fill="${body}"/>
      <path d="M62 132 a42 38 0 0 1 66-30 a28 26 0 0 1-18 42" fill="none" stroke="${dark}" stroke-width="8"/>
      <path d="M84 124 a22 20 0 0 1 34-16" fill="none" stroke="${lite}" stroke-width="7"/>
      <circle cx="140" cy="118" r="19" fill="#f2c9a4"/>
      <path d="M132 102 v-14 M150 102 v-14" stroke="#c98a5a" stroke-width="5" stroke-linecap="round"/>
      ${eye(132, 84, 4)}${eye(150, 84, 4)}
      <path d="M130 126 q10 6 20 0" stroke="#14202b" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <circle cx="166" cy="140" r="13" fill="${body}"/><path d="M166 128 l10-10 l2 14z" fill="${lite}"/>
      <circle cx="76" cy="70" r="9" fill="#fff"/><circle cx="76" cy="70" r="9" fill="none" stroke="#d9c9a8" stroke-width="2"/>
      <path d="M48 118 q30-34 74-40 M58 134 q34-26 66-28" stroke="${lite}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".75"/>
      <circle cx="73" cy="67" r="3" fill="#fff"/><circle cx="104" cy="96" r="5" fill="${lite}" opacity=".8"/>
      <circle cx="128" cy="128" r="6" fill="#ffb199" opacity=".75"/>`);
    case 'golem': return wrap(`
      <ellipse cx="100" cy="154" rx="60" ry="9" fill="#000" opacity=".3"/>
      <path d="M48 150 v-64 a52 44 0 0 1 104 0 v64z" fill="#8d99a3"/>
      <path d="M48 96 h104 M48 122 h104" stroke="#5d6a73" stroke-width="6"/>
      <ellipse cx="100" cy="52" rx="54" ry="13" fill="#6d7a83"/>
      <rect x="88" y="30" width="24" height="12" rx="5" fill="#c8452c"/>
      <path d="M100 30 q-4-16 8-22" stroke="#dfe9ee" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>
      ${eye(80, 82, 5.4)}${eye(120, 82, 5.4)}
      <rect x="76" y="106" width="48" height="16" rx="6" fill="#3c474f"/>
      ${[84, 96, 108].map((x) => `<path d="M${x} 106 v16" stroke="#dfe9ee" stroke-width="4"/>`).join('')}
      <circle cx="100" cy="140" r="9" fill="#ffd166"/><circle cx="100" cy="140" r="9" fill="none" stroke="#8a6220" stroke-width="3"/>
      <path d="M48 108 q-26 10-24 34 M152 108 q26 10 24 34" stroke="#6d7a83" stroke-width="15" fill="none" stroke-linecap="round"/>`);
    case 'squid': return wrap(`
      <ellipse cx="100" cy="154" rx="54" ry="9" fill="#000" opacity=".28"/>
      ${[-44, -26, -8, 10, 28, 46].map((dx, i) => `<path d="M${100 + dx} 104 q${dx * 0.5} 26 ${dx + (i % 2 ? 12 : -12)} 46" stroke="${i % 2 ? body : dark}" stroke-width="11" fill="none" stroke-linecap="round"/>`).join('')}
      <path d="M52 108 q-4-72 48-92 q52 20 48 92 q-48 14-96 0z" fill="${body}"/>
      <path d="M100 16 q10 40 4 84 M78 30 q-6 36-2 70 M124 30 q6 36 2 70" stroke="${lite}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>
      ${eye(80, 88, 6)}${eye(120, 88, 6)}
      <ellipse cx="100" cy="108" rx="9" ry="6" fill="#14202b"/>
      <circle cx="66" cy="58" r="6" fill="${lite}"/><circle cx="136" cy="50" r="7" fill="${lite}"/><circle cx="104" cy="38" r="5" fill="#ffd166"/>
      <circle cx="72" cy="100" r="5" fill="#ffb199" opacity=".8"/><circle cx="128" cy="100" r="5" fill="#ffb199" opacity=".8"/>`);
    case 'jelly': return wrap(`
      <ellipse cx="100" cy="154" rx="50" ry="9" fill="#000" opacity=".24"/>
      ${[-36, -18, 0, 18, 36].map((dx, i) => `<path d="M${100 + dx} 92 q${i % 2 ? 14 : -14} 24 0 44 q${i % 2 ? -10 : 10} 14 ${dx * 0.2} 18" stroke="${lite}" stroke-width="8" fill="none" stroke-linecap="round" opacity=".9"/>`).join('')}
      <path d="M38 96 a62 58 0 0 1 124 0 q-16 12-31 0 q-15 12-31 0 q-16 12-31 0 q-15 12-31 0z" fill="${body}" opacity=".92"/>
      <path d="M58 62 a46 40 0 0 1 34-24" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/>
      ${eye(84, 70, 4.6)}${eye(116, 70, 4.6)}
      <path d="M88 86 q12 8 24 0" stroke="#14202b" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <circle cx="64" cy="48" r="6" fill="#ffe27a"/><circle cx="132" cy="42" r="7" fill="#ffe27a"/><circle cx="104" cy="34" r="5" fill="#fff"/>
      <circle cx="72" cy="80" r="5" fill="#ffb199" opacity=".85"/><circle cx="128" cy="80" r="5" fill="#ffb199" opacity=".85"/>`);
    case 'turtle': return wrap(`
      <ellipse cx="100" cy="152" rx="64" ry="10" fill="#000" opacity=".28"/>
      <path d="M30 138 q-16 4-22 14 M170 138 q16 4 22 14" stroke="${dark}" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M28 140 a74 62 0 0 1 144 0z" fill="${body}"/>
      <path d="M28 140 a74 62 0 0 1 144 0" fill="none" stroke="${dark}" stroke-width="7"/>
      <path d="M64 96 l20-18 l24 8 l4 26 l-22 14 l-24-10z M118 84 l22 16 l-6 24 l-22-4z M52 122 l16-14 l18 8 l-8 18z" fill="none" stroke="${dark}" stroke-width="5" stroke-linejoin="round" opacity=".85"/>
      <circle cx="100" cy="104" r="9" fill="#ffd166"/>
      <circle cx="176" cy="112" r="17" fill="${lite}"/>
      ${eye(182, 108, 3.8)}
      <path d="M184 120 q6 4 10-1" stroke="#14202b" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M44 108 q56-34 112-6" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".5"/>`);
    case 'shark': return wrap(`
      <ellipse cx="100" cy="152" rx="66" ry="9" fill="#000" opacity=".28"/>
      <path d="M22 96 q-14-34 6-52 q4 26 22 38z" fill="${dark}"/>
      <path d="M24 98 q52-44 118-30 q34 8 40 30 q-8 26-46 34 q-64 12-112-34z" fill="${body}"/>
      <path d="M44 116 q62 26 118-6 q-20 24-60 24 q-40 0-58-18z" fill="#eef6f8"/>
      <path d="M92 66 q10-30 34-38 q-2 24-12 40z" fill="${dark}"/>
      <path d="M84 128 q-6 20-24 26 q2-18 12-30z" fill="${dark}"/>
      ${eye(150, 88, 4.6)}
      <path d="M128 112 q26 10 48-2" stroke="#14202b" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${[134, 146, 158, 170].map((x) => `<path d="M${x} 114 l4 10 l5-9z" fill="#fff" stroke="#c9d6dc" stroke-width="1"/>`).join('')}
      <path d="M118 78 q-6 18 0 36 M106 76 q-6 20 0 38" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="162" cy="72" r="6" fill="#ffd166"/><circle cx="162" cy="72" r="6" fill="none" stroke="#8a6220" stroke-width="2.4"/>
      <path d="M52 84 q40-18 78-12" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".55"/>`);
    default: return wrap(`
      <ellipse cx="100" cy="154" rx="66" ry="10" fill="#000" opacity=".3"/>
      ${[-52, -30, 30, 52].map((dx) => `<path d="M${100 + dx} 116 q${dx} 22 ${dx * 1.25} 36" stroke="${dark}" stroke-width="15" fill="none" stroke-linecap="round"/>`).join('')}
      <path d="M52 128 q-6-76 48-82 q54 6 48 82 q-48 16-96 0z" fill="${body}"/>
      <path d="M62 84 q38-24 76 0 q-38 12-76 0z" fill="${lite}" opacity=".75"/>
      <path d="M72 40 q28-22 56 0 l-4 14 q-24-12-48 0z" fill="#f7f2e2"/>
      <rect x="70" y="46" width="60" height="9" rx="4" fill="#e2d3ac"/>
      ${eye(82, 80, 5.4)}${eye(118, 80, 5.4)}
      <path d="M78 106 q22 14 44 0" stroke="#14202b" stroke-width="4.6" fill="none" stroke-linecap="round"/>
      ${[88, 102, 116].map((x) => `<path d="M${x} 112 l4 9 l4-9z" fill="#fff"/>`).join('')}
      <path d="M146 96 q30-6 34-32" stroke="${body}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <ellipse cx="182" cy="60" rx="17" ry="4.4" fill="#c7d3da"/><path d="M168 60 a14 11 0 0 1 28 0z" fill="#e6eef2"/>
      <path d="M54 96 q-28 2-36-20" stroke="${body}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M18 76 l-8-20 M10 56 l12 8" stroke="#dfe9ee" stroke-width="5" stroke-linecap="round"/>
      <circle cx="100" cy="128" r="7" fill="#ffd166"/>
      <circle cx="66" cy="66" r="6" fill="${lite}" opacity=".85"/><circle cx="134" cy="66" r="6" fill="${lite}" opacity=".85"/>
      <circle cx="100" cy="58" r="5" fill="${lite}" opacity=".85"/>
      ${[-64, -40, 40, 64].map((dx) => `<circle cx="${100 + dx}" cy="140" r="4.4" fill="#dff6ff" opacity=".85"/>`).join('')}
      <path d="M88 122 l12 8 l12-8 l0 14 l-12-7 l-12 7z" fill="#c8452c"/>
      <path d="M72 68 q10-6 20-1 M108 67 q10-5 20 1" stroke="#14202b" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  }
}
export const CARD_ICON = {
  knife: '🔪', lid: '🛡️', spoon: '🥄', splash: '💦', harpoon: '🔱', wave: '🌊', blade: '🗡️',
  salt: '🧂', coral: '🪸', pot: '🍲', braise: '🥘', broth: '🍵', bucket: '🪣', net: '🕸️',
  oil: '🔥', vent: '💨', mise: '🧅', fork: '🍴', anchor: '⚓', ice: '🧊', spice: '🌶️',
  lock: '🌊', cleaver: '🔪', recipe: '📜', napkin: '🧻', ladle: '🥄', skillet: '🍳',
  kettle: '🫖', ring: '🛟', chart: '🗺️', stone: '🪨', moon: '🌙', crown: '👑',
  gate: '🚪', drain: '🕳️', trap: '🪤', rip: '🌀', course: '🍽️', banquet: '🎉',
  pressure: '♨️', leftovers: '🥡', thorns: '🦔', towel: '🧺', dice: '🎲',
  bell: '🔔', tongs: '🥢', colander: '🥣', mitt: '🧤', key: '🗝️',
};
export const NODE_ICON = { battle: '⚔️', elite: '👑', rest: '🔥', shop: '🪙', event: '❓', boss: '🐙', start: '⚓' };
