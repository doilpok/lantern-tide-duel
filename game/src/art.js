// Original SVG artwork, drawn in code: every card face, the lighthouse and
// the two keepers. No images are loaded; the sea is gradients and paths.
import { SUITS } from './cards.js';

const STARS = [[18, 16], [52, 30], [88, 12], [126, 26], [164, 14], [186, 38], [34, 48], [150, 52]]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#ffffff" opacity="0.85"/>`).join('');

function waves(y, color, opacity) {
  return `<path d="M0 ${y} Q 25 ${y - 9} 50 ${y} T 100 ${y} T 150 ${y} T 200 ${y} V140 H0 Z" fill="${color}" opacity="${opacity}"/>`;
}

function moon(cx, cy, r, fill = '#f6ecd2') {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/><circle cx="${cx + r * 0.55}" cy="${cy - r * 0.3}" r="${r * 0.82}" fill="rgba(10,16,48,0.55)"/>`;
}

function lantern(x, y, s, glow = '#ffc857') {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <circle r="17" fill="${glow}" opacity="0.28"/><circle r="10" fill="${glow}" opacity="0.35"/>
    <rect x="-7" y="-11" width="14" height="22" rx="6" fill="#ffdf9e" stroke="#8a5a12" stroke-width="2"/>
    <path d="M-7 -4 H7 M-7 4 H7" stroke="#c98a2b" stroke-width="2"/>
    <circle r="3.4" fill="#fff7dd"/></g>`;
}

const MOTIFS = {
  gull: () => `<path d="M35 62 Q70 30 100 58 Q130 30 168 60 Q132 52 104 74 Q72 52 35 62Z" fill="#f4f8ff"/>
    <ellipse cx="100" cy="82" rx="26" ry="13" fill="#ffffff"/><circle cx="124" cy="74" r="10" fill="#ffffff"/>
    <path d="M132 74 L150 79 L132 84Z" fill="#ffb03a"/><circle cx="127" cy="72" r="2.4" fill="#12203a"/>`,
  crab: () => `<ellipse cx="100" cy="92" rx="42" ry="26" fill="#e86a4e"/>
    <circle cx="52" cy="66" r="17" fill="#f07d5c"/><circle cx="148" cy="66" r="17" fill="#f07d5c"/>
    <path d="M62 112 L40 128 M82 116 L70 132 M138 112 L160 128 M118 116 L130 132" stroke="#c94f35" stroke-width="7" stroke-linecap="round"/>
    <circle cx="86" cy="84" r="5" fill="#1b1030"/><circle cx="114" cy="84" r="5" fill="#1b1030"/>${lantern(100, 52, 0.85)}`,
  sprite: () => `${moon(150, 36, 22)}<circle cx="96" cy="66" r="17" fill="#e9ddff"/>
    <path d="M78 62 Q40 38 30 66 Q58 78 78 76Z M114 62 Q152 38 162 66 Q134 78 114 76Z" fill="#b79cff" opacity="0.85"/>
    <path d="M84 82 Q96 118 108 82 L102 122 L96 104 L90 122Z" fill="#7c5cd6"/>
    <circle cx="90" cy="64" r="2.6" fill="#241445"/><circle cx="102" cy="64" r="2.6" fill="#241445"/>`,
  eel: () => `<path d="M22 104 Q62 58 96 88 T178 52" fill="none" stroke="#53e0c2" stroke-width="17" stroke-linecap="round"/>
    <path d="M22 104 Q62 58 96 88 T178 52" fill="none" stroke="#b8fff0" stroke-width="5" stroke-linecap="round" stroke-dasharray="3 14"/>
    <circle cx="172" cy="54" r="4" fill="#0b2b33"/><path d="M60 66 L46 44 M104 84 L98 58" stroke="#ffd166" stroke-width="5" stroke-linecap="round"/>`,
  turtle: () => `<ellipse cx="100" cy="92" rx="56" ry="34" fill="#2e8b6e"/>
    <path d="M58 92 Q100 56 142 92 Q100 118 58 92Z" fill="#57b98d"/>
    <path d="M78 74 L100 64 L122 74 L114 98 L86 98Z" fill="none" stroke="#1d5c46" stroke-width="4"/>
    <circle cx="162" cy="88" r="14" fill="#7fd1a8"/><circle cx="167" cy="84" r="2.6" fill="#0d2b20"/>
    <path d="M52 112 L34 126 M148 112 L166 126" stroke="#2e8b6e" stroke-width="10" stroke-linecap="round"/>`,
  fox: () => `<path d="M58 34 L84 66 L116 66 L142 34 L138 96 Q100 132 62 96Z" fill="#f08a3c"/>
    <path d="M62 96 Q100 132 138 96 Q124 122 100 124 Q76 122 62 96Z" fill="#fff1de"/>
    <path d="M58 34 L76 40 L66 62Z M142 34 L124 40 L134 62Z" fill="#7a3c14"/>
    <circle cx="82" cy="84" r="4" fill="#2a1408"/><circle cx="118" cy="84" r="4" fill="#2a1408"/>
    <path d="M94 104 Q100 100 106 104 Q100 112 94 104Z" fill="#2a1408"/>${lantern(100, 44, 0.6)}`,
  singer: () => `${moon(42, 34, 18)}<circle cx="104" cy="52" r="15" fill="#ffd9c2"/>
    <path d="M88 44 Q104 22 122 44 Q126 76 112 88 L96 88 Q82 74 88 44Z" fill="#3a6ea8"/>
    <path d="M92 84 Q104 74 116 84 L128 128 Q104 138 80 128Z" fill="#4fd8e8"/>
    <path d="M128 66 q10 -8 18 0 M134 54 q12 -10 22 0" fill="none" stroke="#ffe9a8" stroke-width="4" stroke-linecap="round"/>`,
  ray: () => `<path d="M100 34 Q168 62 186 96 Q140 88 116 104 L104 132 L92 104 Q58 90 14 96 Q34 60 100 34Z" fill="#5b7fd6"/>
    <path d="M100 48 Q140 68 158 88 Q124 82 104 96 Q82 82 44 88 Q62 66 100 48Z" fill="#8fb0f2"/>
    <circle cx="88" cy="72" r="3.4" fill="#0e1c3f"/><circle cx="112" cy="72" r="3.4" fill="#0e1c3f"/>
    <path d="M100 104 Q98 126 84 136" fill="none" stroke="#5b7fd6" stroke-width="5" stroke-linecap="round"/>`,
  keeper: () => `<path d="M86 132 L94 52 H112 L120 132Z" fill="#f2e8d5"/>
    <path d="M90 104 H116 L118 122 H88Z M93 70 H113 L114 86 H92Z" fill="#d64550"/>
    <rect x="90" y="36" width="26" height="18" rx="3" fill="#2b3550"/>${lantern(103, 45, 0.75)}
    <path d="M116 45 L186 24 L186 66Z" fill="#ffe9a8" opacity="0.4"/>
    <circle cx="66" cy="108" r="11" fill="#ffd9c2"/><path d="M54 132 Q66 114 78 132Z" fill="#31517d"/>`,
  whale: () => `${moon(164, 32, 19)}<path d="M18 92 Q60 46 128 58 Q168 66 182 44 L186 82 Q150 116 84 114 Q36 112 18 92Z" fill="#6d8fe0"/>
    <path d="M30 100 Q90 122 160 92 Q120 118 70 114 Q42 110 30 100Z" fill="#c9d8ff"/>
    <circle cx="52" cy="84" r="4" fill="#101c3d"/><path d="M96 58 q4 -18 18 -24 M108 60 q10 -14 24 -16" fill="none" stroke="#bfefff" stroke-width="5" stroke-linecap="round"/>`,
  serpent: () => `<path d="M16 116 Q58 74 92 104 T150 62" fill="none" stroke="#2fbfa5" stroke-width="20" stroke-linecap="round"/>
    <path d="M150 62 L182 40 L176 78 Q162 84 150 62Z" fill="#37d6b8"/>
    <circle cx="168" cy="56" r="4" fill="#062a24"/><path d="M182 40 L196 34 M180 48 L194 48" stroke="#ff8fa3" stroke-width="4" stroke-linecap="round"/>
    <path d="M48 92 L38 66 M96 102 L92 74" stroke="#ffd166" stroke-width="6" stroke-linecap="round"/>`,
  phoenix: () => `<path d="M100 118 Q84 78 100 44 Q116 78 100 118Z" fill="#ffb03a"/>
    <path d="M92 84 Q44 60 26 20 Q66 30 94 62Z M108 84 Q156 60 174 20 Q134 30 106 62Z" fill="#f2762e"/>
    <path d="M92 96 Q60 112 44 136 Q76 128 96 112Z M108 96 Q140 112 156 136 Q124 128 104 112Z" fill="#d64550"/>
    <circle cx="100" cy="40" r="13" fill="#ffd166"/><path d="M111 40 L130 46 L111 52Z" fill="#8a5a12"/>
    <circle cx="104" cy="37" r="2.6" fill="#331a05"/>`,
  leviathan: () => `<path d="M8 108 Q44 52 104 58 Q158 62 188 30 L192 84 Q150 122 78 120 Q30 118 8 108Z" fill="#46589e"/>
    <path d="M56 62 L72 34 L88 60 M104 60 L122 30 L136 58" fill="#8fb0f2"/>
    <circle cx="46" cy="88" r="5" fill="#ffe9a8"/><path d="M22 102 Q44 112 70 106" fill="none" stroke="#dfe9ff" stroke-width="5" stroke-linecap="round"/>
    <path d="M36 108 l6 10 l6 -10 M56 112 l6 10 l6 -10" fill="#ffffff"/>`,
  moonfall: () => `${moon(100, 58, 34)}<path d="M52 96 L38 126 M84 104 L74 132 M118 104 L112 132 M148 94 L158 124" stroke="#b79cff" stroke-width="6" stroke-linecap="round"/>`,
  blessing: () => `${lantern(100, 66, 1.9)}<path d="M34 116 Q100 92 166 116" fill="none" stroke="#ffc857" stroke-width="5" stroke-linecap="round"/>`,
  ebb: () => `<path d="M20 54 Q60 30 100 54 T180 54 M20 88 Q60 64 100 88 T180 88" fill="none" stroke="#9be9f5" stroke-width="9" stroke-linecap="round"/>
    <path d="M100 18 V44 M86 32 L100 46 L114 32" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>`,
  chart: () => `${STARS}<path d="M36 104 L78 62 L118 84 L162 34" fill="none" stroke="#ffe9a8" stroke-width="4" stroke-dasharray="7 6"/>
    <circle cx="36" cy="104" r="6" fill="#ffe9a8"/><circle cx="162" cy="34" r="8" fill="#fff7dd"/>${moon(52, 36, 15)}`,
  surge: () => `<path d="M16 112 Q56 52 108 66 Q156 78 184 40 Q186 92 132 112 Q64 134 16 112Z" fill="#2e9fd8"/>
    <path d="M40 100 Q92 66 150 76" fill="none" stroke="#c9f4ff" stroke-width="8" stroke-linecap="round"/>
    <path d="M104 16 L84 52 H102 L88 84 L126 44 H106 L120 16Z" fill="#ffd166"/>`,
};

export function cardArt(card) {
  const suit = SUITS[card.suit];
  const motif = (MOTIFS[card.art] || MOTIFS.whale)();
  return `<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sky-${card.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${suit.deep}"/><stop offset="0.62" stop-color="#14224d"/>
      <stop offset="1" stop-color="#0a3a52"/></linearGradient></defs>
    <rect width="200" height="140" fill="url(#sky-${card.id})"/>${STARS}
    ${waves(112, '#0e5a74', 0.75)}${motif}${waves(128, '#08344a', 0.9)}</svg>`;
}

export function keeperAvatar(side) {
  if (side === 'player') {
    return `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#173a63"/>
      <circle cx="40" cy="34" r="15" fill="#ffd9c2"/><path d="M24 30 Q40 12 56 30 L52 20 Q40 12 28 20Z" fill="#2b3550"/>
      <path d="M18 74 Q40 52 62 74Z" fill="#1f6f8b"/>${lantern(58, 52, 0.55)}</svg>`;
  }
  return `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#3d1d4e"/>
    <circle cx="40" cy="34" r="15" fill="#d9c8ff"/><path d="M22 34 Q40 8 58 34 Q50 22 40 24 Q30 22 22 34Z" fill="#241445"/>
    <path d="M18 74 Q40 52 62 74Z" fill="#5b2a72"/>${moon(60, 20, 9)}</svg>`;
}

export function lighthouseScene() {
  return `<svg viewBox="0 0 520 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b1030"/><stop offset="0.55" stop-color="#173a63"/>
      <stop offset="1" stop-color="#0a4a5e"/></linearGradient></defs>
    <rect width="520" height="360" fill="url(#night)"/>${STARS}
    <circle cx="438" cy="62" r="38" fill="#f6ecd2"/><circle cx="458" cy="48" r="33" fill="#101638"/>
    <path d="M238 96 L470 40 L470 150Z" fill="#ffe9a8" opacity="0.22"/>
    <path d="M222 330 L240 110 H272 L292 330Z" fill="#f2e8d5"/>
    <path d="M232 250 H282 L286 292 H228Z M238 168 H276 L279 206 H235Z" fill="#d64550"/>
    <rect x="232" y="82" width="50" height="34" rx="5" fill="#2b3550"/>${lantern(257, 99, 1.15)}
    <path d="M226 82 L257 58 L288 82Z" fill="#1b2440"/>
    <path d="M120 330 Q180 292 250 322 T420 326 L520 360 H0 L60 330Z" fill="#12283f"/>
    <path d="M0 322 Q70 300 140 322 T280 322 T420 322 T520 322 V360 H0Z" fill="#0e5a74" opacity="0.85"/>
    ${lantern(120, 282, 0.9)}${lantern(392, 292, 0.75)}${lantern(452, 262, 0.55)}
    <path d="M70 120 Q110 92 150 118 Q190 92 226 116" fill="none" stroke="#c9d8ff" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
  </svg>`;
}

export function cardBackArt() {
  return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="100" height="140" fill="#1b2a5e"/>
    <circle cx="50" cy="58" r="27" fill="none" stroke="#ffc857" stroke-width="3"/>
    ${moon(50, 56, 17)}<path d="M14 108 Q32 94 50 108 T86 108 M14 122 Q32 108 50 122 T86 122"
      fill="none" stroke="#4fd8e8" stroke-width="4" stroke-linecap="round"/></svg>`;
}
