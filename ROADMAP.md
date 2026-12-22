# Project A: Roadmap & Progress Tracker

**Architecture:** Logic simulation code (`src/sim/*`) decoupled from thin UI components (`src/components/*`)  
**Current Focus:** Prototyping (Core simulations and systems) and unit tests

## How to Use This File

- **Keep it small:** Only break down the _active_ milestone into granular tasks. Keep future milestones high-level until you get there.
- **Branch per slice:** Map each simulation slice to a single feature branch with full Vitest coverage before moving on.
- **Status tags:** `[x]` Done | `[ ]` Todo | `[-]` Cut / Deferred

## Prototyping

### Milestone 1: Core Headless Simulation (`src/sim/`)

_Goal: Complete, unit-tested core loop math and state transitions with zero Svelte dependencies._

- [x] **Vitals & Damage Flow (`feat/vitals-and-damage`)**
  - [x] `VitalsState` & `createVitalsController` factory (`src/sim/vitals.ts`)
  - [x] Shield absorption → Health overflow → Defeat currency banking
  - [x] Clamping edge cases (`healHealth`, `addShieldBuffer`, post-defeat lockouts)
  - [x] Unit tests (`src/sim/vitals.test.ts`)
- [ ] **Enemy Wave Queue (`feat/enemy-wave.ts`)**
  - [x] Generic queue
  - [x] Enemy wave queue
  - [x] Enemy definitions
  - [x] Per zone enemy wave definitions
  - [x] State snapshot with full queue metadata
  - [x] Enemy damage calculation
  - [ ] Unit tests (`src/sim/enemy-wave.test.ts`)
- [ ] **Combat Resolver**
  - [x] Resolve incoming player and enemy damage
  - [ ] Calculates thorns damage
- [ ] **Upgrades (`feat/upgrades`)**
  - [ ] Permanent upgrade shop math & cost scaling (`src/sim/upgrades.ts`)
- [x] **Main Game Loop (`feat/loop`)**
  - [x] Main tick coordinator (`src/sim/loop.ts`)
- [x] **Regions & Zones:**
  - [x] Regions definitions schema
  - [x] Zone definitios schema

### Milestone 2: Playable Core UI (`src/components/`)

_Goal: Wire the core simulation to a responsive, clickable/tappable interface._

- [ ] **Upgrade Screen**
- [ ] **Combat Screen**
  - [ ] Reactive vitals
  - [ ] Active wave list, next-wave preview

## Ideas to Think About (revisit after the core loop is done)

- **3 Unlockable and situational shields**: Player can easily swap between each shield during a run, each excels at specific situations (e.g, main shield does thorns damage, secondary focus on revering shield and health)
- **Clicable interactions outside the shield**: Needs more details, but the idea is to give the player an incentive to click somewhere else, maybe a shield icons rarely shows up on the screen and clicking it gives a nice boost to thorns damage.
- **Shield Aquisition Screen**: Show a very appealing screen whenever a new shield is aquired or when the user starts the game for the first time (as if they just aquired the initial shield). This screen can have the shield design, its name and a criptic description that vaguely explains what it excels at.

## If Necessary

- [ ] Big number formatting (`break_infinity.js`) if late-game thorns exceed `1e308`
