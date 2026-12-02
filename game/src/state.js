// The rules of WORDSPARK, kept apart from the screen so the game can be driven
// by a player, by the autopilot, or by a test with no DOM at all.
import { BY_LETTER, isWord } from './words.js';
import { mulberry32, pick } from './rng.js';

export const ROUND_SECONDS = 90;
export const SPARK_EVERY = 3;
export const GOLDEN_EVERY = 5;
export const MIN_WORD = 3;
export const MAX_SKIPS = 3;

// Spark letters are common ones, so a chain never dead-ends on a rare letter.
export const SPARK_LETTERS = ['a', 'e', 'i', 'o', 'r', 's', 't', 'l', 'n', 'c', 'd', 'p', 'm', 'b', 'g', 'h', 'f', 'u', 'w', 'y', 'k', 'v'];
// Opening words: easy, spark-friendly, and they end on a letter with many followers.
export const OPENERS = ['ember', 'stone', 'river', 'candle', 'planet', 'garden', 'rocket', 'silver', 'travel', 'window'];

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const REJECT_UNKNOWN = 'not in the wordbook';
export const REJECT_START = 'must start with';
export const REJECT_SPARK = 'must hold the spark';
export const REJECT_USED = 'already chained';
export const REJECT_SHORT = 'too short';

export function createGame(randomSeed) {
  const random = mulberry32(randomSeed);
  const opener = pick(random, OPENERS);
  return {
    screen: SCREEN_TITLE,
    random,
    chain: [opener],
    used: new Set([opener]),
    score: 0,
    streak: 0,
    accepted: 0,
    spark: pick(random, SPARK_LETTERS),
    sparkCount: 0,
    skips: MAX_SKIPS,
    goldenArmed: false,
    goldenUsed: 0,
    timeLeft: ROUND_SECONDS,
    longest: opener,
    feedback: '',
    feedbackKind: '',
    best: 0,
  };
}

// The word the next entry must start with: the last letter of the chain's tail.
export function needLetter(game) {
  return game.chain[game.chain.length - 1].slice(-1);
}

// Why a word cannot be chained, or '' when it can.
export function rejectReason(game, word) {
  const clean = word.toLowerCase();
  if (clean.length < MIN_WORD) return REJECT_SHORT;
  if (!isWord(clean)) return REJECT_UNKNOWN;
  if (game.used.has(clean)) return REJECT_USED;
  if (clean[0] !== needLetter(game)) return `${REJECT_START} ${needLetter(game).toUpperCase()}`;
  if (!clean.includes(game.spark)) return `${REJECT_SPARK} ${game.spark.toUpperCase()}`;
  return '';
}

export function pointsFor(game, word) {
  const base = word.length * 10;
  const streakBoost = 1 + Math.min(game.streak, 10) * 0.1;
  const golden = game.goldenArmed && word.length >= 6 ? 3 : 1;
  return Math.round(base * streakBoost * golden);
}

// Chain `word` onto the game. Returns { ok, points, reason }.
export function acceptWord(game, rawWord) {
  const word = rawWord.trim().toLowerCase();
  const reason = rejectReason(game, word);
  if (reason) {
    game.streak = 0;
    game.feedback = `"${word.toUpperCase()}" — ${reason}.`;
    game.feedbackKind = 'bad';
    return { ok: false, points: 0, reason };
  }
  const points = pointsFor(game, word);
  const wasGolden = game.goldenArmed && word.length >= 6;
  game.goldenArmed = false;
  game.chain.push(word);
  game.used.add(word);
  game.score += points;
  game.streak += 1;
  game.accepted += 1;
  game.sparkCount += 1;
  if (word.length > game.longest.length) game.longest = word;
  if (wasGolden) game.goldenUsed += 1;
  if (game.accepted % GOLDEN_EVERY === 0) game.goldenArmed = true;
  if (game.sparkCount >= SPARK_EVERY) {
    game.sparkCount = 0;
    let next = game.spark;
    while (next === game.spark) next = pick(game.random, SPARK_LETTERS);
    game.spark = next;
  }
  game.feedback = `+${points} — "${word.toUpperCase()}" chained!${wasGolden ? ' GOLDEN ×3!' : ''}`;
  game.feedbackKind = 'good';
  return { ok: true, points, reason: '' };
}

// One tick of the clock. Returns true when the round just ended.
export function tick(game, seconds) {
  if (game.screen !== SCREEN_PLAY) return false;
  game.timeLeft = Math.max(0, game.timeLeft - seconds);
  if (game.timeLeft <= 0) {
    game.screen = SCREEN_OVER;
    if (game.score > game.best) game.best = game.score;
    return true;
  }
  return false;
}

export function startRound(game) {
  game.screen = SCREEN_PLAY;
  game.timeLeft = ROUND_SECONDS;
  game.feedback = `Chain from "${game.chain[0].toUpperCase()}". Catch the spark!`;
  game.feedbackKind = 'info';
}

// A word the autopilot can chain next, or null when the chain is stuck.
export function nextChainWord(game) {
  const need = needLetter(game);
  const pool = (BY_LETTER.get(need) || []).filter(
    (word) => !game.used.has(word) && word.includes(game.spark),
  );
  if (pool.length === 0) return null;
  return pick(game.random, pool);
}

// Swap the spark letter for a fresh one. A chain can dead-end (no word starts
// with the needed letter and holds the spark), so the player gets 3 swaps a round.
export function reshuffleSpark(game) {
  if (game.skips <= 0) {
    game.feedback = 'No spark swaps left — chain a word or wait out the clock.';
    game.feedbackKind = 'bad';
    return false;
  }
  game.skips -= 1;
  game.sparkCount = 0;
  let next = game.spark;
  while (next === game.spark) next = pick(game.random, SPARK_LETTERS);
  game.spark = next;
  game.feedback = `Spark swapped to ${game.spark.toUpperCase()} — ${game.skips} swap${game.skips === 1 ? '' : 's'} left.`;
  game.feedbackKind = 'info';
  return true;
}
