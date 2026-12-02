// Screenshot scenes (?shot=start|play|end&seed=N): the real rules played forward by an
// autopilot that chains real words from the wordbook, so each frame is what a short
// game really looks like, and the same seed always gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, acceptWord, nextChainWord, reshuffleSpark, startRound } from './state.js';

const PLAY_WORDS = 6;
const END_WORDS = 14;

/** Drive `game` to the named scene and return the screen to show. */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'end') {
    game.screen = SCREEN_TITLE;
    return SCREEN_TITLE;
  }
  startRound(game);
  game.screen = SCREEN_PLAY;
  const target = name === 'end' ? END_WORDS : PLAY_WORDS;
  for (let index = 0; index < target; index += 1) {
    let word = nextChainWord(game);
    if (!word && game.skips > 0) {
      reshuffleSpark(game);
      word = nextChainWord(game);
    }
    if (!word) break;
    acceptWord(game, word);
  }
  if (name === 'end') {
    game.timeLeft = 0;
    game.screen = SCREEN_OVER;
    if (game.score > game.best) game.best = game.score;
    return SCREEN_OVER;
  }
  game.timeLeft = 47;
  game.feedback = 'Autopilot chained 6 words — your turn, type the next one!';
  game.feedbackKind = 'info';
  return SCREEN_PLAY;
}
