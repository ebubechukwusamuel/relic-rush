# Relic Rush

Relic Rush is an original 3D endless-runner browser game built with React, Three.js and Vite. It takes inspiration from the broad lane-running and adventure genre, while using its own title, characters, world, traps and visual identity. It does not use Subway Surfers or Temple Run characters, maps, logos or extracted assets.

## Current game systems

- Eight original playable heroes: Aya, Tariq, Amara, Kato, Nia, Duma, Zuri and Idris
- Hero selection, relic-cost unlocks, and locally saved hero progress
- Three-lane running, smooth lane changes, jumping and sliding
- Five obstacle types: stone pillars, timber barriers, overhead beams, floor gaps and spike traps
- Three power-ups: one-hit shield, relic magnet and double relics
- Branch-route gates with different relic rewards
- Three rotating environment treatments: temple ruins, overgrown passages and cliff bridges
- Collectible relic trails and bonus relics
- Increasing run speed, score, distance and personal best tracking
- Career missions with one-time relic rewards
- Synthesized sound effects with an in-game sound toggle
- Keyboard, touch swipe and on-screen mobile controls
- Local persistence for wallet balance, unlocked heroes, selected hero, missions, sound preference and best score

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move left/right | A / D or arrow keys | Swipe or left/right buttons |
| Jump | W / Up / Space | Swipe up or Jump button |
| Slide | S / Down | Swipe down or Slide button |
| Pause | Escape | Pause icon |

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

The production output is generated in `dist/`. The project is configured for Vercel using the Vite framework preset and the default build command.

## Technical notes

- Progress is stored in the browser with `localStorage`; it is currently device/browser-local, not synced between devices.
- The game uses procedural Three.js geometry and materials for its characters, obstacles and environments. No external 3D asset pack is required.
- Sound effects are generated through the Web Audio API. No external audio files are loaded.
- The current release is a client-side game prototype. Online accounts, cloud saves, global leaderboards, multiplayer, ads and payments are not included.


## Third-party game assets

- Quaternius Toon Shooter Game Kit: runner character models and animation clips, CC0 1.0.
- Kenney nature and building models: world scenery props, CC0 1.0.
- The CC0 models are loaded from the public Shooter Asset Library mirror: https://github.com/Touhid-HZ/shooter-asset-library
