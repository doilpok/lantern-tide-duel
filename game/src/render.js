// Rendering: builds the harbour board as HTML from engine state.
// One render function per region so the outline reads like the screen.
import { LANES, RARITY, SUITS, cardById } from './cards.js';
import { cardArt, cardBackArt, keeperAvatar, lighthouseScene } from './art.js';
import { laneAttack, playableLanes } from './engine.js';

function energyCrystals(side) {
  let html = '';
  for (let i = 0; i < Math.max(side.maxEnergy, 1); i++) {
    html += `<span class="crystal ${i < side.energy ? 'lit' : 'spent'}"></span>`;
  }
  return `<span class="crystals" title="Energy">${html}</span><span class="energy-num">${side.energy}/${side.maxEnergy}</span>`;
}

function keeperPanel(state, side, name, title) {
  const s = state[side];
  const low = s.hp <= 6 ? ' low' : '';
  return `<div class="keeper ${side}">
    <div class="avatar">${keeperAvatar(side)}</div>
    <div class="keeper-meta">
      <div class="keeper-name">${name}</div>
      <div class="keeper-title">${title}</div>
      <div class="keeper-row">${energyCrystals(s)}<span class="deck-count">Deck ${s.deck.length}</span></div>
    </div>
    <div class="hp-badge${low}"><span class="heart">♥</span>${Math.max(0, s.hp)}</div>
  </div>`;
}

function keywordChip(creature) {
  if (creature.frozen) return '<span class="chip frozen">Frozen</span>';
  if (creature.wardUp) return '<span class="chip ward">Ward</span>';
  if (creature.justPlayed && !creature.ready) return '<span class="chip resting">Resting</span>';
  if (creature.ready) return '<span class="chip ready">Ready</span>';
  return '';
}

export function creatureCard(creature, side, laneIndex) {
  const suit = SUITS[creature.suit];
  const rarity = RARITY[creature.rarity];
  const hurt = creature.curHp < creature.hp ? ' hurt' : '';
  return `<div class="creature ${side}" style="--edge:${rarity.edge};--suit:${suit.color}">
    <div class="creature-art">${cardArt(creature)}</div>
    <div class="creature-name"><span class="suit-glyph">${suit.glyph}</span>${creature.name}</div>
    <div class="stat atk" title="Attack"><small>ATK</small> ${laneAttack(creature, laneIndex)}</div>
    <div class="stat hp${hurt}" title="Health">♥ ${creature.curHp}</div>
    ${keywordChip(creature)}
  </div>`;
}

function emptySlot(side, laneIndex, targetable) {
  return `<div class="empty-slot ${side} ${targetable ? 'targetable' : ''}">
    <span>${targetable ? 'Play here' : side === 'enemy' ? 'Open water' : 'Empty lane'}</span></div>`;
}

function laneColumn(state, laneIndex, targetLanes) {
  const lane = LANES[laneIndex];
  const suit = SUITS[lane.suit];
  const targetable = targetLanes.includes(laneIndex);
  const enemy = state.enemy.lanes[laneIndex];
  const player = state.player.lanes[laneIndex];
  const shaking = state.shakeLane === laneIndex ? ' shake' : '';
  const focused = targetable && state.focusLane === laneIndex ? ' focused' : '';
  return `<section class="lane ${targetable ? 'targetable' : ''}${focused}${shaking}" data-action="lane" data-lane="${laneIndex}"
      style="--suit:${suit.color}" aria-label="${lane.name}">
    <header><span class="lane-glyph">${suit.glyph}</span><div>
      <div class="lane-name">${lane.name}</div><div class="lane-hint">${lane.hint}</div></div></header>
    <div class="slot enemy-slot">${enemy ? creatureCard(enemy, 'enemy', laneIndex) : emptySlot('enemy', laneIndex, false)}</div>
    <div class="lane-divider"><span>VS</span></div>
    <div class="slot player-slot">${player ? creatureCard(player, 'player', laneIndex) : emptySlot('player', laneIndex, targetable)}</div>
  </section>`;
}

export function handCard(card, index, state) {
  const suit = SUITS[card.suit];
  const rarity = RARITY[card.rarity];
  const affordable = card.cost <= state.player.energy && state.phase === 'player';
  const selected = state.selected === index;
  const stats = card.kind === 'creature'
    ? `<div class="stat atk"><small>ATK</small> ${card.atk}</div><div class="stat hp">♥ ${card.hp}</div>`
    : '<div class="spell-tag">SPELL</div>';
  return `<button class="card ${affordable ? 'affordable' : 'dim'} ${selected ? 'selected' : ''}"
      data-action="card" data-index="${index}" style="--edge:${rarity.edge};--suit:${suit.color};--deep:${suit.deep}"
      aria-label="${card.name}, cost ${card.cost}">
    <span class="cost">${card.cost}</span>
    <span class="card-suit">${suit.glyph} ${suit.label}</span>
    <span class="card-name">${card.name}</span>
    <span class="card-art">${cardArt(card)}</span>
    <span class="card-text">${card.text}</span>
    <span class="card-key">${index + 1}</span>
    ${stats}
  </button>`;
}

function enemyHand(state) {
  const backs = state.enemy.hand.map(() => `<div class="card-back">${cardBackArt()}</div>`).join('');
  return `<div class="enemy-hand" aria-label="Opponent hand, ${state.enemy.hand.length} cards">${backs}</div>`;
}

function floaters(state) {
  const laneX = [18, 50, 82];
  return state.floaters.map((f) => {
    let x = 50; let y = 40;
    if (f.lane >= 0) { x = laneX[f.lane]; y = f.side === 'enemy' ? 26 : 52; }
    else if (f.side === 'enemy') { x = 12; y = 10; }
    else if (f.side === 'player') { x = 12; y = 84; }
    return `<div class="floater ${f.kind}" style="left:${x}%;top:${y}%">${f.text}</div>`;
  }).join('');
}

function titleOverlay() {
  const showcase = ['whale', 'phoenix', 'keeper'].map((id, i) => {
    const card = cardById(id);
    const suit = SUITS[card.suit];
    return `<div class="show-card tilt-${i}" style="--edge:${RARITY[card.rarity].edge};--suit:${suit.color}">
      <span class="cost">${card.cost}</span><span class="card-name">${card.name}</span>
      <span class="card-art">${cardArt(card)}</span>
      <span class="card-text">${card.text}</span>
      <span class="stat atk"><small>ATK</small> ${card.atk}</span><span class="stat hp">♥ ${card.hp}</span></div>`;
  }).join('');
  return `<div class="overlay title-overlay">
    <div class="title-scene">${lighthouseScene()}</div>
    <div class="title-panel">
      <div class="title-kicker">☾ A DUEL OF KEEPERS ON THE NIGHT TIDE ≋</div>
      <h1>Lantern Tide<br/>Duel</h1>
      <p class="title-sub">Play creatures and tide-spells into three moonlit lanes.
        When you end your turn they surge forward — sink the Storm Keeper's
        <b>20 life</b> before yours goes dark.</p>
      <div class="title-chips">
        <span>♥ 20 life each</span><span>◆ Energy rises every round</span>
        <span>≋ 3 lanes clash</span><span>✦ 18 original cards</span>
      </div>
      <button class="big-button" data-action="start">Light the Lantern — Play</button>
      <div class="title-controls">Mouse or keys <b>1–7</b> pick a card · <b>Enter</b> play / end turn ·
        <b>Space</b> end turn · <b>R</b> restart · <b>M</b> mute</div>
    </div>
    <div class="showcase">${showcase}</div>
  </div>`;
}

function endOverlay(state) {
  const won = state.screen === 'win';
  const sparks = Array.from({ length: 26 }, (_, i) =>
    `<span class="spark" style="left:${(i * 37) % 100}%;animation-delay:${(i % 9) * 0.22}s"></span>`).join('');
  return `<div class="overlay end-overlay ${won ? 'won' : 'lost'}">
    ${won ? sparks : ''}
    <div class="end-panel">
      <div class="end-glyph">${won ? '✦' : '☾'}</div>
      <h1>${won ? 'Victory — the harbour stays lit' : 'Defeat — the tide takes the light'}</h1>
      <p>${won
        ? 'The Storm Keeper\'s lantern sputters out. Every lane runs calm and gold.'
        : 'Your lamp gutters in the spray. The Storm Keeper keeps the dark — this time.'}</p>
      <div class="end-stats">
        <span>Rounds<b>${state.round}</b></span>
        <span>Cards played<b>${state.stats.played}</b></span>
        <span>Damage dealt<b>${state.stats.damage}</b></span>
        <span>Creatures sunk<b>${state.stats.kills}</b></span>
        <span>Your life<b>${Math.max(0, state.player.hp)} ♥</b></span>
        <span>Rival life<b>${Math.max(0, state.enemy.hp)} ♥</b></span>
      </div>
      <button class="big-button" data-action="restart">Play Again (R)</button>
    </div>
  </div>`;
}

export function renderGame(state, muted) {
  const selectedCard = state.selected != null ? state.player.hand[state.selected] : null;
  const targetLanes = selectedCard && state.phase === 'player'
    ? playableLanes(state, 'player', selectedCard).filter((l) => l >= 0) : [];
  const logLines = state.log.slice(-3).map((line) => `<div>${line}</div>`).join('');
  const hand = state.player.hand.map((card, i) => handCard(card, i, state)).join('');
  const banner = state.banner ? `<div class="banner">${state.banner}</div>` : '';
  return `
  <div class="sea-bg"></div>
  <header class="top-bar">
    ${keeperPanel(state, 'enemy', 'Storm Keeper', 'Rival of the dark water')}
    ${enemyHand(state)}
    <div class="round-box">
      <div class="round-label">ROUND ${state.round}</div>
      <div class="turn-label">${state.phase === 'player' ? 'Your turn' : state.phase === 'over' ? 'Duel over' : 'Storm Keeper…'}</div>
    </div>
    <div class="top-buttons">
      <button class="icon-button" data-action="mute" title="Mute (M)">${muted ? '🔇' : '🔊'}</button>
      <button class="icon-button" data-action="restart" title="Restart (R)">↻</button>
    </div>
  </header>
  <main class="lanes">${[0, 1, 2].map((i) => laneColumn(state, i, targetLanes)).join('')}</main>
  <div class="message-strip"><span class="message">${state.message}</span>
    <span class="log-mini">${logLines}</span></div>
  <footer class="bottom-bar">
    ${keeperPanel(state, 'player', 'Lantern Keeper', 'You — guardian of the light')}
    <div class="hand">${hand || '<div class="hand-empty">Your hand is empty — end the turn to draw.</div>'}</div>
    <div class="turn-panel">
      <button class="end-turn" data-action="end" ${state.phase !== 'player' ? 'disabled' : ''}>
        End Turn ✦<small>your lanes strike</small></button>
      <div class="hint-keys">1–7 select · Enter play<br/>Space end · R restart · M mute</div>
    </div>
  </footer>
  ${banner}
  <div class="floaters">${floaters(state)}</div>
  ${state.screen === 'title' ? titleOverlay() : ''}
  ${state.screen === 'win' || state.screen === 'lose' ? endOverlay(state) : ''}`;
}
