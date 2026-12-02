// Keyboard and mouse: type the word, Enter chains it, buttons start and replay.
import { acceptWord, reshuffleSpark, startRound } from './state.js';

export function bindInput(game, render, resetGame) {
  const input = document.getElementById('word-input');
  const form = document.getElementById('word-form');

  function submit() {
    const value = input.value;
    if (!value.trim()) return;
    acceptWord(game, value);
    input.value = '';
    input.focus();
    render(game);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submit();
  });

  document.getElementById('start-button').addEventListener('click', () => {
    startRound(game);
    render(game);
    input.focus();
  });

  document.getElementById('skip-button').addEventListener('click', () => {
    reshuffleSpark(game);
    render(game);
    input.focus();
  });

  document.getElementById('again-button').addEventListener('click', () => {
    resetGame();
    render(game);
    input.focus();
  });

  document.getElementById('how-button').addEventListener('click', () => {
    document.getElementById('howto').classList.toggle('hidden');
  });

  // Keep the input focused while playing, so typing just works.
  document.addEventListener('keydown', (event) => {
    if (game.screen === 'play' && document.activeElement !== input && event.key.length === 1) {
      input.focus();
    }
  });
}
