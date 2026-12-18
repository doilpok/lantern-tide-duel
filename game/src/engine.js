// Lantern Tide Duel rules engine: lanes, energy tide, combat and the rival
// keeper's brain. Pure state transitions — rendering lives in render.js.
import { LANES, buildDeck, cardById, mulberry32 } from './cards.js';

export const START_HP = 20;
export const HAND_LIMIT = 7;

function freshSide(rng) {
  return {
    hp: START_HP, maxHp: START_HP, energy: 0, maxEnergy: 0,
    hand: [], deck: buildDeck(rng), lanes: [null, null, null], fatigue: 0,
  };
}

export function newGame(seed = 1) {
  const rng = mulberry32(seed);
  const state = {
    screen: 'title', phase: 'player', round: 1, seed, rng,
    player: freshSide(rng), enemy: freshSide(rng),
    selected: null, log: [], floaters: [], banner: '',
    message: 'Light the harbour. Outlast the Storm Keeper.',
    stats: { played: 0, damage: 0, kills: 0 },
    lastPlayedUid: null, shakeLane: -1,
  };
  drawCards(state, 'player', 4);
  drawCards(state, 'enemy', 4);
  beginRound(state);
  return state;
}

export function other(side) { return side === 'player' ? 'enemy' : 'player'; }

export function drawCards(state, side, count) {
  const s = state[side];
  const events = [];
  for (let i = 0; i < count; i++) {
    if (s.deck.length === 0) {
      s.fatigue += 1;
      s.hp -= s.fatigue;
      events.push({ type: 'hero', side, amount: s.fatigue, text: `The tide runs dry: ${s.fatigue} fatigue.` });
    } else if (s.hand.length < HAND_LIMIT) {
      s.hand.push(s.deck.pop());
      events.push({ type: 'draw', side });
    }
  }
  checkEnd(state);
  return events;
}

export function beginRound(state) {
  const cap = Math.min(7, state.round + 1);
  for (const side of ['player', 'enemy']) {
    state[side].maxEnergy = cap;
    state[side].energy = cap;
    for (const creature of state[side].lanes) {
      if (creature) { creature.ready = true; creature.justPlayed = false; }
    }
  }
  state.phase = 'player';
  state.selected = null;
}

export function laneAttack(creature, laneIndex) {
  if (!creature) return 0;
  const moonBonus = LANES[laneIndex].suit === 'moon' && creature.suit === 'moon' ? 1 : 0;
  return creature.atk + (creature.atkBonus || 0) + moonBonus;
}

export function spellNeedsLane(card) {
  return card.kind === 'spell' && ['moonfall', 'blessing', 'ebb'].includes(card.id);
}

export function canPlayAt(state, side, card, laneIndex) {
  const s = state[side];
  const foe = state[other(side)];
  if (!card || card.cost > s.energy) return false;
  if (card.kind === 'creature') return laneIndex >= 0 && !s.lanes[laneIndex];
  if (card.id === 'blessing') return laneIndex >= 0 && !!s.lanes[laneIndex];
  if (card.id === 'ebb') return laneIndex >= 0 && !!foe.lanes[laneIndex];
  if (card.id === 'moonfall') return laneIndex >= 0;
  return true; // chart / surge need no lane
}

export function playableLanes(state, side, card) {
  if (!card || card.cost > state[side].energy) return [];
  if (!spellNeedsLane(card) && card.kind === 'spell') return [-1];
  return [0, 1, 2].filter((lane) => canPlayAt(state, side, card, lane));
}

function summon(state, side, card, laneIndex, events) {
  const s = state[side];
  const creature = {
    ...card, curHp: card.hp, atkBonus: 0,
    ready: card.keyword === 'swift', justPlayed: true,
    frozen: false, wardUp: card.keyword === 'ward',
  };
  if (LANES[laneIndex].suit === 'storm' && card.suit === 'storm') creature.curHp += 1;
  s.lanes[laneIndex] = creature;
  if (LANES[laneIndex].suit === 'lantern' && card.suit === 'lantern') {
    s.hp = Math.min(s.maxHp, s.hp + 1);
    events.push({ type: 'heal', side, lane: laneIndex, amount: 1, text: 'Lantern Reef glows: +1 life.' });
  }
  if (card.keyword === 'mend') {
    s.hp = Math.min(s.maxHp, s.hp + 2);
    events.push({ type: 'heal', side, lane: laneIndex, amount: 2, text: `${card.name} mends the keeper for 2.` });
  }
  if (card.keyword === 'surge') {
    s.energy += 1;
    events.push({ type: 'log', text: `${card.name} stokes the lamp: +1 energy.` });
  }
  if (card.keyword === 'draw') events.push(...drawCards(state, side, 1));
}

function castSpell(state, side, card, laneIndex, events) {
  const s = state[side];
  const foe = state[other(side)];
  if (card.id === 'moonfall') {
    const target = foe.lanes[laneIndex];
    if (target) damageCreature(state, other(side), laneIndex, 3, events, 'Moonfall');
    else damageHero(state, other(side), 3, events, 'Moonfall crashes on the keeper');
  } else if (card.id === 'blessing') {
    const c = s.lanes[laneIndex];
    c.atkBonus += 2; c.curHp += 2;
    events.push({ type: 'heal', side, lane: laneIndex, amount: 2, text: `${c.name} is blessed: +2/+2.` });
  } else if (card.id === 'ebb') {
    foe.lanes[laneIndex].frozen = true;
    events.push({ type: 'log', text: `${foe.lanes[laneIndex].name} is frozen by the ebb.` });
  } else if (card.id === 'chart') {
    events.push(...drawCards(state, side, 2));
    events.push({ type: 'log', text: 'The Star Chart reveals two cards.' });
  } else if (card.id === 'surge') {
    s.energy += 2;
    events.push(...drawCards(state, side, 1));
    events.push({ type: 'log', text: 'Rising Surge: +2 energy, draw a card.' });
  }
}

export function playCard(state, side, handIndex, laneIndex) {
  const s = state[side];
  const card = s.hand[handIndex];
  const events = [];
  if (!canPlayAt(state, side, card, laneIndex)) return events;
  s.hand.splice(handIndex, 1);
  s.energy -= card.cost;
  state.lastPlayedUid = card.uid;
  if (side === 'player') state.stats.played += 1;
  events.push({
    type: card.kind === 'spell' ? 'spell' : 'play', side, lane: laneIndex,
    text: `${side === 'player' ? 'You play' : 'Storm Keeper plays'} ${card.name}.`,
  });
  if (card.kind === 'creature') summon(state, side, card, laneIndex, events);
  else castSpell(state, side, card, laneIndex, events);
  checkEnd(state);
  return events;
}

export function damageHero(state, side, amount, events, label) {
  if (amount <= 0) return;
  state[side].hp -= amount;
  if (side === 'enemy') state.stats.damage += amount;
  events.push({ type: 'hero', side, amount, text: `${label}: ${amount} damage.` });
  checkEnd(state);
}

export function damageCreature(state, side, laneIndex, amount, events, label) {
  const creature = state[side].lanes[laneIndex];
  if (!creature || amount <= 0) return 0;
  if (creature.wardUp) {
    creature.wardUp = false;
    events.push({ type: 'ward', side, lane: laneIndex, text: `${creature.name}'s ward absorbs the blow.` });
    return 0;
  }
  creature.curHp -= amount;
  events.push({ type: 'hit', side, lane: laneIndex, amount, text: `${label} hits ${creature.name} for ${amount}.` });
  if (creature.curHp <= 0) {
    const excess = -creature.curHp;
    state[side].lanes[laneIndex] = null;
    if (side === 'enemy') state.stats.kills += 1;
    events.push({ type: 'death', side, lane: laneIndex, text: `${creature.name} sinks beneath the tide.` });
    return excess;
  }
  return 0;
}

// One lane's clash, yielded step by step so the UI can animate each blow.
export function* combatSteps(state, side) {
  const foeSide = other(side);
  for (let lane = 0; lane < 3; lane++) {
    const attacker = state[side].lanes[lane];
    if (!attacker || state.screen !== 'play') continue;
    if (attacker.frozen) {
      attacker.frozen = false;
      yield [{ type: 'log', text: `${attacker.name} thaws, having missed its strike.` }];
      continue;
    }
    if (!attacker.ready) continue;
    attacker.ready = false;
    const events = [{ type: 'attack', side, lane, text: `${attacker.name} surges down ${LANES[lane].name}.` }];
    const defender = state[foeSide].lanes[lane];
    const power = laneAttack(attacker, lane);
    if (defender) {
      const excess = damageCreature(state, foeSide, lane, power, events, attacker.name);
      if (attacker.keyword === 'pierce' && excess > 0) {
        damageHero(state, foeSide, excess, events, 'Piercing tide spills over');
      }
      if (attacker.keyword === 'splash') damageHero(state, foeSide, 1, events, 'Splash');
      // A defender that survived the blow strikes back; a sunk one does not.
      if (state[foeSide].lanes[lane] === defender && state[side].lanes[lane] === attacker) {
        damageCreature(state, side, lane, laneAttack(defender, lane), events, defender.name);
      }
    } else {
      damageHero(state, foeSide, power, events, `${attacker.name} strikes the keeper`);
    }
    yield events;
    if (state.screen !== 'play') return;
  }
}

// The Storm Keeper: greedy, readable, and fond of favourable trades.
export function chooseAiMove(state) {
  const ai = state.enemy;
  const foe = state.player;
  let best = null;
  ai.hand.forEach((card, handIndex) => {
    if (card.cost > ai.energy) return;
    const lanes = playableLanes(state, 'enemy', card);
    for (const lane of lanes) {
      let score = card.cost * 2;
      if (card.kind === 'creature') {
        const target = foe.lanes[lane];
        if (target && laneAttack({ ...card, atkBonus: 0 }, lane) >= target.curHp) score += 9;
        if (!target) score += 6; // an open lane threatens the keeper
        if (LANES[lane].suit === card.suit) score += 3;
        if (card.keyword === 'swift' && !target) score += 4;
        if (foe.hp <= card.atk) score += 12;
      } else if (card.id === 'moonfall') {
        const target = lane >= 0 ? foe.lanes[lane] : null;
        score += target ? (target.curHp <= 3 ? 11 : 3) : (foe.hp <= 3 ? 14 : 1);
      } else if (card.id === 'ebb') {
        score += lane >= 0 && foe.lanes[lane] ? laneAttack(foe.lanes[lane], lane) : 0;
      } else if (card.id === 'blessing') {
        score += 5;
      } else if (card.id === 'chart' || card.id === 'surge') {
        score += ai.hand.length <= 3 ? 7 : 2;
      }
      if (!best || score > best.score) best = { handIndex, lane, score };
    }
  });
  return best;
}

export function* aiTurnSteps(state) {
  yield drawCards(state, 'enemy', 1);
  for (let guard = 0; guard < 8; guard++) {
    const move = chooseAiMove(state);
    if (!move || state.screen !== 'play') break;
    yield playCard(state, 'enemy', move.handIndex, move.lane);
  }
  yield* combatSteps(state, 'enemy');
}

export function finishRound(state) {
  if (state.screen !== 'play') return [];
  state.round += 1;
  beginRound(state);
  const events = drawCards(state, 'player', 1);
  events.push({ type: 'log', text: `Round ${state.round}: the tide rises to ${state.player.maxEnergy} energy.` });
  return events;
}

export function checkEnd(state) {
  if (state.screen !== 'play') return;
  if (state.enemy.hp <= 0 && state.player.hp > 0) state.screen = 'win';
  else if (state.player.hp <= 0) state.screen = 'lose';
  if (state.screen === 'win' || state.screen === 'lose') state.phase = 'over';
}

function placeCreature(state, side, cardId, lane, curHp, ready = true) {
  const card = { uid: `shot-${side}-${cardId}-${lane}`, ...cardById(cardId) };
  state[side].lanes[lane] = {
    ...card, curHp: curHp ?? card.hp, atkBonus: 0, ready,
    justPlayed: false, frozen: false, wardUp: card.keyword === 'ward',
  };
}

function giveHand(state, side, ids) {
  state[side].hand = ids.map((id, i) => ({ uid: `shot-${side}-hand-${id}-${i}`, ...cardById(id) }));
}

// Deterministic showcase boards for screenshots (?shot=play|win|lose).
export function makeShotState(kind, seed = 7) {
  const state = newGame(seed);
  state.screen = 'play';
  state.round = 4;
  state.player.hp = 17; state.enemy.hp = 14;
  state.player.maxEnergy = 5; state.player.energy = 3;
  state.enemy.maxEnergy = 5; state.enemy.energy = 2;
  state.player.deck = state.player.deck.slice(0, 13);
  state.enemy.deck = state.enemy.deck.slice(0, 12);
  placeCreature(state, 'enemy', 'eel', 0, 2);
  placeCreature(state, 'enemy', 'turtle', 1, 4);
  placeCreature(state, 'enemy', 'ray', 2, 3);
  placeCreature(state, 'player', 'sprite', 0, 2);
  placeCreature(state, 'player', 'keeper', 1, 5);
  placeCreature(state, 'player', 'fox', 2, 2);
  giveHand(state, 'player', ['whale', 'moonfall', 'crab', 'blessing', 'gull']);
  giveHand(state, 'enemy', ['serpent', 'ebb', 'sprite', 'chart']);
  state.selected = 1;
  state.message = 'Moonfall is lit — choose a glowing lane to strike.';
  state.log = [
    'Storm Ray pierces for 1.',
    'Old Keeper: +1 energy.',
  ];
  state.stats = { played: 6, damage: 6, kills: 2 };
  if (kind === 'win') {
    state.enemy.hp = 0; state.screen = 'win'; state.phase = 'over';
    state.stats = { played: 11, damage: 20, kills: 5 };
  }
  if (kind === 'lose') {
    state.player.hp = 0; state.enemy.hp = 6; state.screen = 'lose'; state.phase = 'over';
    state.stats = { played: 9, damage: 14, kills: 3 };
  }
  if (kind === 'title') state.screen = 'title';
  return state;
}
