[![u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/AndryXSad/wordspark-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/AndryXSad/wordspark-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# WORDSPARK — chain words, catch the spark

A 90-second word-chain game you play in a desktop browser, offline, with keyboard
and mouse. No install, no network. Open `game/index.html` (or serve `game/` with any
static server) and play.

## The twist

Every word you type must do **two** things at once:

1. **Chain it** — start with the last letter of the word before it.
   `EMBER → RIVER → ROCKET → …`
2. **Catch the spark** — contain the big gold spark letter, which changes every
   3 chained words, so the same chain can never be played twice the same way.

On top of that, every 5th chained word arms a **GOLDEN WORD**: your next word of
6+ letters scores ×3. Streaks raise your multiplier; long words pay more; repeats
and words outside the wordbook are refused with a reason on screen. Stuck with no
word that fits? Spend one of your 3 spark swaps for a fresh spark letter.

## How to play

- Type a word, press **Enter** (or click "Chain it") to chain it onto the chain.
- The HUD shows the clock, your score, the spark letter, and the letter your next
  word must start with. The chain panel shows every word you chained.
- 90 seconds, one chain, no repeats. When time runs out you see your score, words
  chained, longest word, and the full chain — then play again.

## Files

- `game/index.html` + `game/styles.css` — the page and its look.
- `game/src/words.js` — the wordbook (common English words, 3–8 letters).
- `game/src/state.js` — the rules: chaining, the spark, scoring, the golden word.
- `game/src/render.js` — the three screens (title, play, game over).
- `game/src/input.js` — keyboard and mouse.
- `game/src/shots.js` — the screenshot scenes: the real rules played forward by an autopilot.
- `game/src/rng.js` — seeded random numbers, so screenshot scenes are repeatable.
- `game/src/main.js` — boot, clock, best score.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and
  writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — 3 screenshots of the real game (title, a chain in progress, game over).

Built for make.fun's "Build a Word Game People Want to Play" bounty.
