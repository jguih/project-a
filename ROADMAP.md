# Project A: Roadmap & Progress Tracker

**Model:** Continuous, prestige-to-prestige incremental (zones hold enemy-group pools; upgrades unlock new zones)
**Architecture:** Headless simulation (`src/sim/*`) decoupled from thin UI components (`src/components/*`)
**Current Focus:** Keep combat running continuously (refill the wave queue)

## Next Session (Single Focus)

- [ ] **Continuous wave refill in `enemy-wave` / zone loader**
  - Stop treating an empty queue as run victory
  - Keep a small buffer of waves (e.g., 3–4) queued by refilling from the zone's enemy pool instead of loading a one-shot finite list
  - Keep a monotonic `waveIndex` counter so `z[${zoneId}]:i[${waveIndex}]` IDs never collide after dequeues
  - **Done when:** Waves keep spawning past the initial queue without stalling or colliding IDs, and you can stay in combat indefinitely. Play for 2 minutes, commit, and stop.

## How to Use This File

- **2-hour ceiling:** Treat 2 hours/day as a hard cap, not a quota. Use the last 15 minutes to commit cleanly and replace `Next Session` with one concrete step.
- **Keep it small:** Only break down the active step into granular tasks. Keep future slices high-level.
- **Playable before tests:** Get the behavior working and fun on screen first; lock Vitest coverage once a rule stops moving.
- **Status tags:** `[x]` Done | `[ ]` Todo | `[-]` Deferred / Parked

## Core Loop & Simulation (`src/sim/`)

- [x] **Vitals & Damage Flow (`feat/vitals-and-damage`)**
  - [x] `VitalsState` & `createVitalsController` (`src/sim/vitals.ts`)
  - [x] Shield absorption → Health overflow & clamping edge cases
  - [x] `recentDamageEvents` capped queue (20) for unique UI popups
  - [x] Emit `VitalsCombatEvent` (`player-damaged`) with normalized deltas
  - [x] Core unit tests (`src/sim/vitals.test.ts`)
  - [-] Defeat currency banking _(cut with shift away from short runs)_
- [x] **Main Game Loop (`feat/loop`)**
  - [x] Frame tick coordinator with event → reaction → bucket pass (`src/sim/loop.ts`)
- [x] **Regions & Zones**
  - [x] Region & Zone definition schemas
- [x] **Player State & Full Reflect**
  - [x] Fixed `25`-cap reflect charge bar (`1 click = +1`)
  - [x] Full Reflect active state & timer lifecycle
- [x] **Combat Resolver**
  - [x] `resolveDamageManifests` + `resolveCombatEvents` + `ReactionBuckets`
  - [x] Base thorns & flat threshold drain
  - [x] Full Reflect payoff (halve incoming, reflect 100%, pause drain)
- [ ] **Enemy Wave Queue (`feat/enemy-wave.ts`)**
  - [x] Generic queue, enemy wave queue & snapshot metadata
  - [x] Enemy & per-zone definitions, damage calculation
  - [x] Builder & snapshot isolation unit tests (`src/sim/enemy-wave.test.ts`)
  - [ ] **Continuous wave refill from weighted zone enemy pools** _(active — see `Next Session`)_
  - [ ] `step()` & `applyIncomingDamageToCurrentWave()` tests _(lock once pool refill settles)_
- [ ] **Continuous Economy & Recovery** _(after wave refill)_
  - [ ] 0-HP handling (reset vitals & retreat a wave, or soft wall)
  - [ ] Live currency drip on wave clear
- [ ] **Upgrades (`feat/upgrades`)**
  - [ ] Live shop math & cost scaling (`src/sim/upgrades.ts`)

## Playable Core UI (`src/components/`)

- [x] **Combat Screen (Barebones)**
  - [x] Reactive vitals & floating damage popups
  - [x] Active wave display
  - [x] Clickable ASCII shield & Full Reflect ASCII art swap
  - [ ] Clean HP number formatting (avoid floating-point decimals)
  - [ ] Next-wave preview & zone switcher
- [ ] **Upgrade Screen (Ugly First)**
  - [ ] Live wallet + 3 starter buttons: passive/on-kill charge gain, Full Reflect duration/%, unlock Zone 2

## Parked (Revisit After Core Loop Feels Fun)

- **Shield reveal animation:** Keep quarantined until combat pacing is proven
- **Advanced scaling math:** Hyperbolic drain curves, `stability` stat, overkill spillover
- **Meta layer:** Prestige reset & constellation skill web
- **3 unlockable situational shields:** Easily swap mid-wave (e.g., thorns vs. recovery)
- **Clickable off-shield interactions:** Rare pop-up icons for temporary thorns boosts
- **Shield acquisition screen:** Dramatic design, name & cryptic blurb on new/starter shield
- **Big number formatting:** `break_infinity.js` if late-game thorns ever exceed `1e308`
