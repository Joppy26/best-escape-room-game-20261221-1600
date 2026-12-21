# The Midnight Conservatory — One Room, Three Locks, a Clue in Plain Sight

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Joppy26/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Joppy26/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

You wake at midnight locked inside a moonlit glasshouse. The whole escape
room is **one rich frame**: a marble fountain with a goldfish, a bookshelf,
a telescope, hanging lanterns, four labelled flower pots on a bench, Miso
the cat asleep on the rug — and an iron door held by **three locks**.

- **Brass key lock** — the key is buried in a bone-dry orchid pot. Find the
  watering can, fill it at the fountain, and water the orchid until it blooms.
- **Keypad lock** — a 4-digit code hidden in plain sight. The **star chart**
  on the wall names four flowers in order; each **pot tag** carries that
  flower's digit. Read the digits in chart order and type them in.
- **Colour dial lock** — pruning shears cut the ivy off a bookshelf drawer,
  the drawer hides a **glass prism**, and the prism on its stand splits the
  moonbeam into a rainbow that spells the dial's colour order.

Open all three, click the door, and walk out into dawn for a grade from
D to S based on time and hints. The keypad code and dial sequence **shuffle
every run**, so memorising one escape never solves the next.

## Modes

1. **Gentle Night** — clear objectives, free hints.
2. **Midnight** — vaguer objectives, each hint adds 30 seconds.

Press `V` on the title screen for the Frost Conservatory room variant
(frost-ferns on the glass, colder light, same locks, new shuffle).

## Controls

| Input | Action |
| --- | --- |
| Click hotspot | Examine / take / use (hover shows what it is) |
| Click inventory item, then target | Use a found tool (can, shears, key, prism) |
| `Tab` / `[` `]` + `Enter` | Cycle hotspots and activate — full keyboard play |
| `0`–`9`, `Backspace` | Type on the keypad panel |
| `H` | Hint |
| `Esc` | Close a panel |
| `R` | Restart with a fresh code and dial |
| `M` | Mute |

The HUD always shows the timer, locks remaining, the current objective and
your inventory of found items.

## Run it

No build step, no network, no libraries — plain canvas and WebAudio synthesis.

```sh
node serve.ts          # then open http://localhost:8080
```

or serve `game/` with any static file server and open `game/index.html`.

Screenshot scenes are staged deterministically with `?shot=cover|keypad|clue|win&seed=7`
(see `shots.json`).

## Screenshots

- `screenshots/1-cover.jpg` — mid-escape: whole glasshouse in one frame, prism rainbow on the wall, brass lock open, inventory of found tools, star chart and pot tags readable.
- `screenshots/2-keypad.jpg` — keypad lock close-up, two digits of the chart code entered.
- `screenshots/3-clue.jpg` — the clue in plain sight enlarged: star-chart flower order plus the four pot tags.
- `screenshots/4-win.jpg` — escaped at dawn: grade, time, hints and Miso pets.

## Layout

- `game/src/room.js` — room state and rules: hotspots, item use, the three locks, objectives, hints.
- `game/src/puzzles.js` — seeded keypad-code and colour-dial generation and checking, clue text.
- `game/src/inventory.js` — found items and their painted icons.
- `game/src/keypad.js` — keypad and colour-dial close-up panels (shared draw + hit geometry).
- `game/src/render.js` — the glasshouse painting: dome, moon, fountain, chart, bench, telescope, door, cat, HUD, inventory bar, title/win screens.
- `game/src/main.js`, `game/src/audio.js`, `game/src/shots.js`, `game/src/config.js`, `game/src/random.js` — input and loop, synthesised sound, screenshot staging, tuning, seeded shuffle.
