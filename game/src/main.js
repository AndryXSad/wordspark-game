// WORDSPARK boot: build the game, wire the screen, run the clock, stage screenshots.
import { createGame, tick } from './state.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'wordspark-best';

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Private mode or no storage: the best score just does not persist.
  }
}

function seedFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed'));
  return Number.isInteger(seed) && seed > 0 ? seed : 20261203;
}

let game = createGame(seedFromQuery());
game.best = loadBest();

// A fresh round reuses the same game object, so the input handlers bound to it
// keep working: every field is replaced, the best score is carried over.
function resetGame() {
  const best = game.best;
  const fresh = createGame((Math.random() * 0xffffffff) >>> 0);
  for (const key of Object.keys(fresh)) game[key] = fresh[key];
  game.best = best;
}

bindInput(game, render, resetGame);

// A staged screenshot (?shot=...) shows a real game state and never runs the clock.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, game);
  render(game);
} else {
  render(game);
  window.setInterval(() => {
    if (tick(game, 0.25)) saveBest(game.score);
    render(game);
  }, 250);
}
