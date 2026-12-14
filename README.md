# EMBERLINE

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/jianyunyi/best-fishing-game-20261213-1200-entry/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/jianyunyi/best-fishing-game-20261213-1200-entry/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**One boat. Eight fish. One day to earn your way home.**

You are the lantern-keeper’s kid, borrowing a rowboat on Glassmere Lake. Cast at dawn, learn the fish, and earn the 120-coin dock fee before the lanterns come on. A little fishing game about paying attention: a trembling float, a shadow beneath a branch, the moment to give a powerful fish some line.

The lake is a painted cross-section. Everything above and beneath its surface—hills, fish, water, tackle and paper—is drawn in Canvas 2D. The sky travels from peach dawn through teal afternoon to amber and violet. No images, external fonts, libraries, downloads or accounts are required.

## How to play

Choose **Cast off** or press Enter. Hold Space or the pointer to charge a cast, then release. Set the lure’s depth and watch the approaching fish. Small rings mean taps; a passing shadow means a predator is circling. Shy fish want stillness. Greedy fish like a twitch. Hook when the float dives and **STRIKE** appears.

During a fight, hold to reel and release to ease the strain. Reel through the calmer moments and yield during surges. Sustained red tension breaks the line. Bring the fish close enough to land, then keep it for coins or release it for luck. The journal records both choices. Coins are credited immediately as the dock’s catch valuation, so shopping spends the same balance you need for the fee.

| Control | Action |
| --- | --- |
| Hold / release mouse or Space | Charge / cast; during a fight, reel / give line |
| Click or Space at STRIKE | Set the hook |
| Tap mouse or Space while waiting | Twitch the lure |
| A / D or ← / → | Move to the neighboring spot |
| 1–4 | Choose a spot directly |
| W / S or ↑ / ↓ | Raise / lower target lure depth |
| Tab or L | Open / close the ledger and tackle shop |
| ↑ / ↓, Enter in the shop | Select / buy or equip tackle |
| Enter after landing | Keep the fish |
| X after landing | Release for luck |
| P or Esc | Pause / resume; Esc closes a panel |
| H | Field guide and controls |
| M | Mute / unmute |
| R | Start another day with a fresh seed |

## The lake and its inhabitants

- **Legendary encounter.** Fish deep at golden hour for Old Mother. Her gold banner and pulsing tension gauge signal a long fight. Give line through each surge.
- **Rain showers.** Watch for diagonal streaks and rising shadows. Bites take 20% less time, and tension rises and falls 25% faster on a wet line.
- **Catch streaks.** The flame counts consecutive landings. Each after the first adds 10% of base value, up to a 50% bonus. A release keeps the streak but returns the coins. Losing a fish or abandoning a cast resets the streak.
- **Records.** Match or beat the best weight for a species that day to earn an illustrated record card. The journal tracks released fish too.

| Spot | Fish and strategy |
| --- | --- |
| Reed Shallows | Ember Minnow, Reed Perch and Moon Carp. Quick dawn bites; light tackle and a shallow fly. |
| Fallen Cedar | Reed Perch, Glass Pike, Sunspot Trout and Cedar Catfish. Watch for circling predators and twitch for trout. |
| The Deep Hole | Moon Carp and Cedar Catfish. The rare, immense Old Mother Sturgeon wakes during golden hour. |
| Lantern Dock | Moon Carp and Sunspot Trout, then glowing Lantern Eel at dusk. A lantern improves evening bites. |

All eight species have individual body shapes, fins, colors, patterns, behavior, weight ranges and prices. Large specimens earn trophy marks. Dawn favors surface feeders; midday favors deeper fish; golden hour speeds bites and brings rare fish. Calm, breeze and light rain change the water, with drift in breeze and faster bites in rain.

Three rods change cast range, three lines change strain tolerance, and three lures change sinking speed and the fish they attract. Buy the Keeper’s Lantern for evening fishing. The ledger includes a species collection, personal weight records, every kept or released catch, earnings, purchases and the remaining dock fee. Dusk grades the day by earnings and variety.

## Run and verify

Use **Node 22.18 or newer**. No installation or build step:

```sh
node serve.ts
# Open http://localhost:8080
node --test tests/
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` beside itself into the output directory, then uses the unchanged make.fun vendor to write the canonical dossier. Its caps match this bounty. Identical inputs produce identical dossier bytes.

From `entry/`, run `node ../shots.mjs` to capture the four deterministic frames in `shots.json`. The `cover`, `rain`, `trophy` and `dusk` modes stage frozen scenes with the live renderer and simulation. Use `?shot=ledger&seed=7319` to inspect the journal separately. Normal play is never frozen. `node ../smoke.mjs` exercises the browser fishing loop and rejects page errors and external requests.

## Technical notes

The simulation is split by responsibility: configuration, seeded random generation, habitat and clock, fish behavior, casting, fighting, economy, and the day’s phase machine. Rendering is split into sky, underwater world and interface. Particles, procedural WebAudio and browser input each have their own module. The canvas uses a 1280×720 logical view and adapts to device pixel ratio and window size. Browser storage for the best day is optional and guarded.

`window.__emberline` exposes a serializable `snapshot()`, `forceBite()`, deterministic `step(seconds, controls)`, and input helpers for smoke testing. No server state, network service or production dependency is used. Ambient sound begins after a gesture. Fish sizes, catches and encounters are seeded; screenshot animation time is fixed.

Original code and art by Yunyi Jian. MIT licensed; see [LICENSE](LICENSE).
