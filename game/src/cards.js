// Card catalogue for Lantern Tide Duel: four suits, creatures and tide-spells.
// Every name, creature and rule here is original to this game.

export const SUITS = {
  moon:    { label: 'Moon',    glyph: '☾', color: '#b79cff', deep: '#3b2a6e' },
  tide:    { label: 'Tide',    glyph: '≋', color: '#4fd8e8', deep: '#0d4a5e' },
  lantern: { label: 'Lantern', glyph: '✦', color: '#ffc857', deep: '#6e4510' },
  storm:   { label: 'Storm',   glyph: 'ϟ', color: '#ff8fa3', deep: '#6e2438' },
};

export const RARITY = {
  common:    { label: 'Common',    edge: '#9fb4c8' },
  rare:      { label: 'Rare',      edge: '#4fd8e8' },
  epic:      { label: 'Epic',      edge: '#b79cff' },
  legendary: { label: 'Legendary', edge: '#ffc857' },
};

// kind: 'creature' sits in a lane; 'spell' is aimed at a lane and resolves.
// keyword: swift attacks at once · ward blocks first hit · splash pings the
// enemy keeper · pierce spills excess damage · mend heals on play ·
// surge refunds energy · draw draws a card on play.
export const CARD_POOL = [
  { id: 'gull',     name: 'Harbour Gull',     suit: 'tide',    rarity: 'common',    kind: 'creature', cost: 1, atk: 2, hp: 1, keyword: 'swift',  art: 'gull',     text: 'Swift — strikes the turn it lands.' },
  { id: 'crab',     name: 'Lantern Crab',     suit: 'lantern', rarity: 'common',    kind: 'creature', cost: 1, atk: 1, hp: 3, keyword: 'ward',    art: 'crab',     text: 'Ward — shrugs off the first hit.' },
  { id: 'sprite',   name: 'Moon Sprite',      suit: 'moon',    rarity: 'common',    kind: 'creature', cost: 2, atk: 2, hp: 2, keyword: 'draw',    art: 'sprite',   text: 'On play: draw a card.' },
  { id: 'eel',      name: 'Glass Eel',        suit: 'storm',   rarity: 'common',    kind: 'creature', cost: 2, atk: 3, hp: 2, keyword: 'splash',  art: 'eel',      text: 'Splash — its blows ping the enemy keeper for 1.' },
  { id: 'turtle',   name: 'Breakwater Turtle',suit: 'tide',    rarity: 'rare',      kind: 'creature', cost: 3, atk: 2, hp: 5, keyword: 'ward',    art: 'turtle',   text: 'Ward — shrugs off the first hit.' },
  { id: 'fox',      name: 'Ember Fox',        suit: 'lantern', rarity: 'rare',      kind: 'creature', cost: 3, atk: 4, hp: 2, keyword: 'swift',   art: 'fox',      text: 'Swift — strikes the turn it lands.' },
  { id: 'singer',   name: 'Tide Singer',      suit: 'moon',    rarity: 'rare',      kind: 'creature', cost: 3, atk: 2, hp: 4, keyword: 'mend',    art: 'singer',   text: 'On play: heal your keeper for 2.' },
  { id: 'ray',      name: 'Storm Ray',        suit: 'storm',   rarity: 'rare',      kind: 'creature', cost: 4, atk: 4, hp: 4, keyword: 'pierce',  art: 'ray',      text: 'Pierce — excess damage spills to the keeper.' },
  { id: 'keeper',   name: 'Old Keeper',       suit: 'lantern', rarity: 'epic',      kind: 'creature', cost: 4, atk: 3, hp: 6, keyword: 'surge',   art: 'keeper',   text: 'On play: gain 1 energy this turn.' },
  { id: 'whale',    name: 'Moon Whale',       suit: 'moon',    rarity: 'epic',      kind: 'creature', cost: 5, atk: 5, hp: 6, keyword: 'splash',  art: 'whale',    text: 'Splash — its blows ping the enemy keeper for 1.' },
  { id: 'serpent',  name: 'Reef Serpent',     suit: 'tide',    rarity: 'epic',      kind: 'creature', cost: 5, atk: 6, hp: 4, keyword: 'pierce',  art: 'serpent',  text: 'Pierce — excess damage spills to the keeper.' },
  { id: 'phoenix',  name: 'Dawn Lantern Bird',suit: 'lantern', rarity: 'legendary', kind: 'creature', cost: 6, atk: 6, hp: 6, keyword: 'swift',   art: 'phoenix',  text: 'Swift — strikes the turn it lands.' },
  { id: 'leviathan',name: 'Tide Leviathan',   suit: 'storm',   rarity: 'legendary', kind: 'creature', cost: 7, atk: 8, hp: 8, keyword: 'pierce',  art: 'leviathan',text: 'Pierce — excess damage spills to the keeper.' },
  { id: 'moonfall', name: 'Moonfall',         suit: 'moon',    rarity: 'rare',      kind: 'spell',    cost: 3, art: 'moonfall', text: 'Deal 3 damage in a lane — creature first, else the keeper.' },
  { id: 'blessing', name: 'Lantern Blessing', suit: 'lantern', rarity: 'common',    kind: 'spell',    cost: 2, art: 'blessing', text: 'Your creature in a lane gets +2/+2.' },
  { id: 'ebb',      name: 'Ebbing Curse',     suit: 'tide',    rarity: 'rare',      kind: 'spell',    cost: 2, art: 'ebb',      text: 'Freeze an enemy creature: it skips its attack.' },
  { id: 'chart',    name: 'Star Chart',       suit: 'moon',    rarity: 'common',    kind: 'spell',    cost: 2, art: 'chart',    text: 'Draw 2 cards.' },
  { id: 'surge',    name: 'Rising Surge',     suit: 'storm',   rarity: 'epic',      kind: 'spell',    cost: 1, art: 'surge',    text: 'Gain 2 energy this turn and draw a card.' },
];

export const LANES = [
  { id: 'channel', name: 'Moonlit Channel', hint: 'Moon cards +1 ATK here', suit: 'moon' },
  { id: 'reef',    name: 'Lantern Reef',    hint: 'Lantern cards heal 1 here', suit: 'lantern' },
  { id: 'gate',    name: 'Storm Gate',      hint: 'Storm cards +1 HP here', suit: 'storm' },
];

export function cardById(id) {
  return CARD_POOL.find((c) => c.id === id);
}

// A 24-card deck: two copies of the cheap and mid cards, one of the giants.
export function buildDeck(rng) {
  const recipe = [
    'gull', 'gull', 'crab', 'crab', 'sprite', 'sprite', 'eel', 'eel',
    'turtle', 'turtle', 'fox', 'fox', 'singer', 'ray', 'ray', 'keeper',
    'whale', 'serpent', 'phoenix', 'leviathan',
    'moonfall', 'blessing', 'ebb', 'chart',
  ];
  const deck = recipe.map((id, i) => ({ uid: `${id}-${i}`, ...cardById(id) }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Deterministic PRNG so ?seed= screenshots and tests are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
