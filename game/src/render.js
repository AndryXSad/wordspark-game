// Everything the player sees: the three screens, the chain, the spark and the clock.
// Render reads the game state and rewrites only the parts that changed.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, needLetter } from './state.js';

function el(id) {
  return document.getElementById(id);
}

function show(id, visible) {
  el(id).classList.toggle('hidden', !visible);
}

function chainHtml(game) {
  return game.chain
    .map((word, index) => {
      const arrow = index === 0 ? '' : '<span class="chain-arrow">→</span>';
      return `${arrow}<li class="chain-word${index === game.chain.length - 1 ? ' tail' : ''}">${word.toUpperCase()}</li>`;
    })
    .join('');
}

function renderTitle(game) {
  show('screen-title', true);
  show('screen-play', false);
  show('screen-over', false);
  el('best-title').textContent = game.best > 0 ? `Best score: ${game.best}` : 'Your first chain starts here.';
  el('opener-preview').textContent = game.chain[0].toUpperCase();
}

function renderPlay(game) {
  show('screen-title', false);
  show('screen-play', true);
  show('screen-over', false);
  const seconds = Math.ceil(game.timeLeft);
  el('clock').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  el('clock').classList.toggle('low', game.timeLeft <= 15);
  el('timebar').style.width = `${(game.timeLeft / 90) * 100}%`;
  el('score').textContent = game.score;
  el('streak').textContent = `×${(1 + Math.min(game.streak, 10) * 0.1).toFixed(1)} streak ${game.streak}`;
  el('spark-letter').textContent = game.spark.toUpperCase();
  el('need-letter').textContent = needLetter(game).toUpperCase();
  el('chain').innerHTML = chainHtml(game);
  el('words-count').textContent = `${game.accepted} chained`;
  el('golden').classList.toggle('hidden', !game.goldenArmed);
  el('skip-button').textContent = `↻ New spark (${game.skips} left)`;
  el('skip-button').disabled = game.skips <= 0;
  el('word-input').placeholder = `a word starting with ${needLetter(game).toUpperCase()}…`;
  el('feedback').textContent = game.feedback;
  el('feedback').className = `feedback ${game.feedbackKind}`;
}

function renderOver(game) {
  show('screen-title', false);
  show('screen-play', false);
  show('screen-over', true);
  el('final-score').textContent = game.score;
  el('final-words').textContent = game.accepted;
  el('final-longest').textContent = game.longest.toUpperCase();
  el('final-chain').textContent = game.chain.map((w) => w.toUpperCase()).join(' → ');
  el('final-best').textContent = game.best > 0 ? `Best on this browser: ${game.best}` : '';
  el('final-note').textContent =
    game.score >= game.best && game.score > 0 ? 'New best! The spark likes you.' : 'Chain longer, catch the spark, beat your best.';
}

export function render(game) {
  if (game.screen === SCREEN_TITLE) renderTitle(game);
  else if (game.screen === SCREEN_PLAY) renderPlay(game);
  else if (game.screen === SCREEN_OVER) renderOver(game);
  document.title = `WORDSPARK — ${game.score} pts`;
}
