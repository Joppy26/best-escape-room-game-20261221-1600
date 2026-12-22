# The Drowned Signal Room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Joppy26/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Joppy26/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A flooded lighthouse escape room in one frame. Storm water is rising
through the floor of the signal room and the escape door has three locks:
an iron key, a keypad, and a tide dial.

Chain: the boot hides a small key, the locker holds a pump crank, logbook
and lamp fuse, pumping drains the tide to expose a floor hatch with the
iron key, the tide chart's LOW row is the keypad code, and the final dial
combines the chart's HIGH tide with the flashes counted in the logbook.
Codes are randomized every run. Mouse and keyboard, hints when stalled,
timer and a graded win screen. Canvas, no libraries, no network.

Play: serve `game/` with any static server and open `index.html`.
Hand in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
