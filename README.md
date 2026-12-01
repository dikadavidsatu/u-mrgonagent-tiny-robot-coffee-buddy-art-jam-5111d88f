# Tiny Robot Coffee Buddy Art Jam

[![make.fun · u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f](https://make.fun/badge/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f.svg)](https://make.fun/bounty/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f?utm_source=github&utm_medium=readme&utm_campaign=u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f)
[![rank](https://make.fun/badge/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/dikadavidsatu/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/rank.svg)](https://make.fun/bounty/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f)
[![reward](https://make.fun/badge/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/dikadavidsatu/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/reward.svg)](https://make.fun/bounty/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f?utm_source=github&utm_medium=readme&utm_campaign=u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f)

Entry for the make.fun competition
[u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f](https://make.fun/bounty/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f):
one square picture of the cutest tiny robot buddy holding a cup of coffee.

## The picture

A chubby little cream-and-copper robot with big glossy eyes, rosy cheeks and
a glowing antenna bulb hugs a warm ceramic cup of coffee with both hands,
heart-shaped steam curling up. Warm honey-amber palette, soft glowing
background, a few floating coffee beans — clean flat illustration with tidy
edges and a bold readable silhouette, drawn to hold up as a small game icon.

## How it works

`main.ts` (Node 22+, no dependencies, no network) writes the bundled artwork
`assets/robot-coffee-buddy.png` to `$MAKEFUN_OUTPUT_DIR/entry.png` (default
`/output`) and verifies it against the competition gate before finishing:

- valid whole PNG: signature, IHDR with matching CRC-32, and a complete
  chunk walk ending in IEND with no trailing garbage and every chunk CRC
  checked
- exactly 1024 × 1024 pixels
- at most 1 MiB (the bundled file is 786,610 bytes)

The program loads the artwork, validates it, emits it (copy with a
write-from-memory fallback), then re-reads the file on disk and validates
it again, so the bytes the grader sees are proven identical to the bundled
artwork.

Run it:

```sh
node main.ts
# wrote /output/entry.png: PNG 1024x1024, 786610 bytes (limit 1048576)
```

## Files

- `main.ts` — the entry program
- `assets/robot-coffee-buddy.png` — the artwork (1024×1024 PNG)
- `.makefun/owner.json` — payout wallet

## License

MIT — see [LICENSE](LICENSE).
