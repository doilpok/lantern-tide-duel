// Lantern Tide Duel entry point: input (mouse + keyboard), turn choreography
// with animated clashes, screenshot modes and the render loop.
import { aiTurnSteps, combatSteps, finishRound, makeShotState, newGame, playCard, playableLanes } from './engine.js';
import { renderGame } from './render.js';
import { isMuted, setMuted, sfx } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');

let state = shot ? makeShotState(shot, seed) : newGame(seed);
state.focusLane = 1;
let floaterId = 0;

function render() {
  app.innerHTML = renderGame(state, isMuted());
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function pushFloater(text, kind, side, lane) {
  const id = ++floaterId;
  state.floaters.push({ id, text, kind, side, lane });
  setTimeout(() => {
    state.floaters = state.floaters.filter((f) => f.id !== id);
    render();
  }, 1150);
}

function applyEvents(events) {
  for (const event of events) {
    if (event.text) {
      state.log.push(event.text);
      state.message = event.text;
    }
    if (event.type === 'hit') { pushFloater(`-${event.amount}`, 'damage', event.side, event.lane); state.shakeLane = event.lane; sfx.hit(); }
    if (event.type === 'hero') { pushFloater(`-${event.amount} ♥`, 'hero-damage', event.side, -1); sfx.heroHit(); }
    if (event.type === 'heal') { pushFloater(`+${event.amount}`, 'heal', event.side, event.lane ?? -1); sfx.heal(); }
    if (event.type === 'death') { pushFloater('SUNK', 'death', event.side, event.lane); }
    if (event.type === 'ward') { pushFloater('WARD', 'ward', event.side, event.lane); }
    if (event.type === 'play') sfx.play();
    if (event.type === 'spell') sfx.spell();
    if (event.type === 'draw' && event.side === 'player') sfx.draw();
  }
  state.log = state.log.slice(-24);
  render();
  setTimeout(() => { state.shakeLane = -1; }, 450);
}

async function showBanner(text, ms = 750) {
  state.banner = text;
  render();
  await wait(ms);
  state.banner = '';
  render();
}

function selectedCard() {
  return state.selected != null ? state.player.hand[state.selected] : null;
}

function describeSelection(card) {
  const lanes = playableLanes(state, 'player', card);
  if (card.cost > state.player.energy) return `${card.name} costs ${card.cost} — you have ${state.player.energy} energy.`;
  if (lanes.length === 0) return `${card.name} has nowhere to go right now.`;
  if (lanes.includes(-1)) return `${card.name}: press Enter or click it again to cast.`;
  state.focusLane = lanes[0];
  return `${card.name} chosen — click a glowing lane (or ←/→ then Enter).`;
}

function selectCard(index) {
  if (state.screen !== 'play' || state.phase !== 'player') return;
  const card = state.player.hand[index];
  if (!card) return;
  if (state.selected === index) {
    const lanes = playableLanes(state, 'player', card);
    if (lanes.includes(-1)) { playSelected(-1); return; }
    state.selected = null;
    state.message = 'Card put back. Choose another, or end the turn.';
    render();
    return;
  }
  state.selected = index;
  state.message = describeSelection(card);
  if (card.cost > state.player.energy) sfx.denied(); else sfx.select();
  render();
}

function playSelected(lane) {
  const card = selectedCard();
  if (!card || state.phase !== 'player') return;
  const lanes = playableLanes(state, 'player', card);
  if (!lanes.includes(lane)) {
    state.message = describeSelection(card);
    sfx.denied();
    render();
    return;
  }
  const events = playCard(state, 'player', state.selected, lane);
  state.selected = null;
  if (state.screen === 'play') {
    state.message = 'Played. Play more cards, or end the turn to strike.';
  }
  applyEvents(events);
  announceEnd();
}

function announceEnd() {
  if (state.screen === 'win') sfx.win();
  if (state.screen === 'lose') sfx.lose();
}

async function runSteps(steps, pause) {
  for (const events of steps) {
    applyEvents(events);
    await wait(pause);
    if (state.screen !== 'play') return;
  }
}

async function endTurn() {
  if (state.screen !== 'play' || state.phase !== 'player') return;
  state.selected = null;
  state.phase = 'busy';
  sfx.turn();
  await showBanner('✦ YOUR LANES STRIKE ✦', 650);
  await runSteps(combatSteps(state, 'player'), 700);
  if (state.screen !== 'play') { announceEnd(); render(); return; }
  await showBanner('☾ STORM KEEPER ANSWERS ☾', 650);
  await runSteps(aiTurnSteps(state), 650);
  if (state.screen !== 'play') { announceEnd(); render(); return; }
  applyEvents(finishRound(state));
  await showBanner(`ROUND ${state.round} — TIDE RISES`, 650);
  state.message = `Round ${state.round}: ${state.player.energy} energy. Play your cards, then end the turn to strike.`;
  render();
}

function startGame() {
  state = newGame(Math.floor(Math.random() * 1e9));
  state.screen = 'play';
  state.focusLane = 1;
  state.message = 'Round 1: play a card into a lane, then end the turn to strike.';
  sfx.turn();
  render();
  showBanner('ROUND 1 — LIGHT THE LANTERNS', 800);
}

app.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'start' || action === 'restart') startGame();
  else if (action === 'mute') { setMuted(!isMuted()); render(); }
  else if (action === 'card') selectCard(Number(target.dataset.index));
  else if (action === 'lane' && selectedCard()) playSelected(Number(target.dataset.lane));
  else if (action === 'end') endTurn();
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { setMuted(!isMuted()); render(); return; }
  if (key === 'r') { startGame(); return; }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) { event.preventDefault(); startGame(); return; }
  if (state.screen !== 'play' || state.phase !== 'player') return;
  if (/^[1-7]$/.test(key)) selectCard(Number(key) - 1);
  else if (key === 'arrowleft' || key === 'a') { state.focusLane = Math.max(0, state.focusLane - 1); render(); }
  else if (key === 'arrowright' || key === 'd') { state.focusLane = Math.min(2, state.focusLane + 1); render(); }
  else if (key === 'enter') {
    const card = selectedCard();
    if (!card) endTurn();
    else {
      const lanes = playableLanes(state, 'player', card);
      playSelected(lanes.includes(-1) ? -1 : state.focusLane);
    }
  } else if (key === ' ') { event.preventDefault(); endTurn(); }
  else if (key === 'escape') { state.selected = null; render(); }
});

// Scale the fixed 1280x720 stage to fit smaller desktop windows.
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720, 1);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

// A small handle for automated play-testing in a headless browser.
window.lanternTide = {
  get state() { return state; },
  startGame, selectCard, playSelected, endTurn,
};

render();
