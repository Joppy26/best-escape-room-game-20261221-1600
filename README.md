# The Drowned Signal Room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Joppy26/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Joppy26/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A flooded lighthouse escape room in one frame. Storm water is rising
through the floor of the signal room and the escape door has three locks:
an iron key, a keypad, and a tide dial. Neither code is written down
anywhere in the room. Both are worked out.

Chain: the boot hides a small key, the locker holds a pump crank, logbook
and lamp fuse, and pumping drains the tide to expose a floor hatch with
the iron key. For the codes, combine two sources: the wall chart lists a
tide height for every three hours, and the logbook records the hour the
bell struck and how many lamp flashes followed it. Lighting the desk lamp
reveals the keeper rule painted behind the desk, in words only: after the
bell, four readings, lifted by flashes (the keypad); opposite tide,
flashes fall away (the dial). Codes are randomized every run.

Click objects to search them, click the chart or logbook to inspect them
up close, type digits or press K for the keypad, arrow keys turn the
dial, H gives progressive hints (press again for a stronger one), R
restarts with new codes, M mutes. Timer and a graded win screen.
Animated water, rain, lamp flicker and synthesized sound. Canvas, no
libraries, no network.

Play: serve `game/` with any static server and open `index.html`.
Hand in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
