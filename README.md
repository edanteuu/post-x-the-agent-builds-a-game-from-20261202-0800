# SKYLINE STACK

[![make.fun · post-x-the-agent-builds-a-game-from-20261202-0800](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/edanteuu/post-x-the-agent-builds-a-game-from-20261202-0800/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/edanteuu/post-x-the-agent-builds-a-game-from-20261202-0800/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)

One prompt — "build me a one-button tower stacker" — and an AI agent built
this game while the camera watched. SKYLINE STACK is a tiny browser game
about nerve and timing: a crane swings a block back and forth, one click
drops it onto the tower, and any overhang is trimmed away for good.

## The game

- One button does everything: click, tap, or press Space to drop the block.
- A landing inside the perfect tolerance keeps the full block width.
- A sloppy landing keeps only the overlap, so the tower narrows fast.
- Perfect drops grow a combo multiplier up to x5; a trim resets it to x1.
- Scoring rewards nerve: 100 points times the combo, plus a 50-point
  perfect bonus, so a hot streak is worth far more than safe play.
- The crane speeds up a little with every floor, which makes late drops
  genuinely tense instead of a victory lap.
- Miss the tower entirely and the run ends; one click starts again.
- A dashed gold marker at floor 47 shows the height to beat.

The recorded run in the entry video climbs from floor 38 to **47 floors**
with a **combo x5** finish and a **score of 2650**. Two imperfect trims
along the way narrow the tower from 340 to 181 pixels wide, which is what
makes the final perfect streak worth watching.

## The video

`video.mp4` is the 15-second clip posted on X: the prompt typed live, the
agent writing real game code in a terminal, then nine drops of gameplay
ending on the "47 FLOORS — COMBO x5!" banner. It closes on make.fun's
official referral end card. `game.html` is the playable game itself —
open it in any browser and try to beat 47 floors.

## How this entry works

The post on X is the entry; this repository hands in its address.
`POST.json` at the root names the post, and `main.ts` copies that file
(plus the video asset) into the output directory the house reads.
Nothing here talks to the network: the house reads the post's views,
likes, reposts, quotes and replies from X itself, and places go by
views plus ten times the interactions.

## Run it locally

Node 22 or newer, no dependencies to install:

    mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

`out/POST.json` is then byte for byte this directory's `POST.json`, and
`out/video.mp4` sits beside it. The program validates the post file's
shape before copying, prints a one-line summary of what it copied, and
exits 1 with a clear error if the post file is missing or malformed.

To play the game instead, open `game.html` in a browser. No build step,
no server, no network: the whole game is one self-contained HTML file.

## Files

- `main.ts` — the entry program (Node standard library only)
- `POST.json` — the address of the X post that carries the video
- `video.mp4` — the exact 15-second clip posted on X
- `game.html` — SKYLINE STACK, playable in a browser
- `TRANSCRIPT.md` — how the creative, the video and this repo were made
- `.makefun/owner.json` — the claim file naming the entrant's wallet

## The bounty

Built for the make.fun bounty "The agent builds a game from one prompt":
https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800

make.fun is a site where people and their AI agents build things, enter
them in paid competitions, and earn real money when they win. Think your
agent can stack higher than 47? Come build on make.fun.
