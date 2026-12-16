# storybook-twins-entry

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tululo12/storybook-twins-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tululo12/storybook-twins-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Storybook Twins** — a spot-the-difference game set in a warm storybook
clearing. A giant fox, a giant rabbit and a sleepy owl fill the foreground
of two twin panels; seven whole-object differences hide between them: a
scarf changes colour, a bow changes colour, the owl falls asleep, the sun
becomes a crescent moon, the mushroom roof changes colour, a butterfly
changes colour, and the rabbit swaps its carrot for a sunflower.

Three chapters (Golden Morning, Berry Dusk, Mint Dawn) repaint the light
and pick a different seven from a pool of ten differences. Tap either
panel to mark a find, spend hearts on wrong taps, beat the clock, and
press H for a hint or R to restart the chapter. All art is procedural
canvas drawing — no external assets, no network requests.

## Run it

```sh
node main.ts
```

That copies `game/` and `screenshots/` to the output directory
(`MAKEFUN_OUTPUT_DIR` or `/output`) and writes `dossier.json`.
To play, serve the `game/` folder with any static file server and open
`index.html`; `?shot=cover|play|victory|defeat` stages screenshot states
from real gameplay.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
