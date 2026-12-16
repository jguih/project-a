# Project A: Roadmap & Progress Tracker

**Architecture:** Logic simulation code (`src/sim/*`) decoupled from thin UI components (`src/components/*`)  
**Current Focus:** Core simulation slices & unit tests before UI wiring

## How to Use This File

- **Keep it small:** Only break down the _active_ milestone into granular tasks. Keep future milestones high-level until you get there.
- **Branch per slice:** Map each simulation slice to a single feature branch with full Vitest coverage before moving on.
- **Status tags:** `[x]` Done | `[~]` In Progress | `[ ]` Todo | `[-]` Cut / Deferred

## Milestone 1: Core Headless Simulation (`src/sim/`)

_Goal: Complete, unit-tested core loop math and state transitions with zero Svelte dependencies._

- [~] **Vitals & Damage Flow (`feat/vitals-and-damage`)**
  - [x] `VitalsState` & `createVitalsController` factory (`src/sim/vitals.ts`)
  - [x] Shield absorption → Health overflow → Defeat currency banking
  - [ ] Clamping edge cases (`healHealth`, `addShieldBuffer`, post-defeat lockouts)
  - [ ] Unit tests (`src/sim/vitals.test.ts`)
- [ ] **Horde Queue, Bash & Overkill (`feat/horde-bash-overkill`)**
  - [ ] Enemy group definitions (Frontline → Rear priority) & wave progression
  - [ ] Next-horde preview data generation
  - [ ] Unit tests (`src/sim/horde.test.ts`)
- [ ] **Upgrades (`feat/upgrades`)**
  - [ ] Permanent upgrade shop math & cost scaling (`src/sim/upgrades.ts`)
- [ ] **Main Game Loop (`feat/loop`)**
  - [ ] Main tick coordinator tying slices together (`src/sim/loop.ts`)

## Milestone 2: Playable Core UI (`src/components/`)

_Goal: Wire the core simulation to a responsive, clickable/tappable interface._

- [ ] **App Shell & Game Loop (`src/App.svelte`)**
  - [ ] `requestAnimationFrame` loop with clamped `dt` (`<= 0.1s`)
  - [ ] Fight ↔ Upgrade phase transitions
- [ ] **Central Shield Stage (`ShieldStage.svelte`)**
  - [ ] Central shield visual, dual Shield/HP bars, and click/tap bash input
- [ ] **Horde & HUD Panels (`HordePanel.svelte`, `SkillBar.svelte`)**
  - [ ] Active horde list, next-horde preview, and combat event log
  - [ ] Active skill cooldown buttons
- [ ] **Upgrade Forge (`UpgradeShop.svelte`)**
  - [ ] Permanent upgrade cards, affordability states, and "Start Next Run" trigger

## Milestone 3: Polish, Persistence & itch.io Release

_Goal: Make it feel punchy, save progress, and ship an HTML5 build._

- [ ] **Persistence (`src/sim/save.ts`)**
  - [ ] Versioned `localStorage` save/load (`version: 1`) + JSON/Base64 export/import
- [ ] **Game Feel ("Juice")**
  - [ ] Hit-flash / impact shake on blocks and bashes
  - [ ] Lightweight Web Audio synth SFX for block, bash, and defeat
- [ ] **Release Prep**
  - [ ] Set `base: './'` in `vite.config.ts` for itch.io iframe hosting
  - [ ] Desktop + mobile viewport responsiveness check
  - [ ] Build & upload `dist/` zip to itch.io

## Decisions & Notes Log

_A quick scratchpad so you don't forget why you chose something._

- **2026-12-11:** Switched from 8-lane directional defense to a central shield facing escalating enemy hordes.
- **2026-12-11:** Decided on flat TypeScript slices (`create...Controller` pattern) over heavy OOP/interfaces; keeping `src/sim/` 100% framework-agnostic.
- **2026-12-16:** Using single-repo Vite + Svelte + Vitest + Prettier (no pnpm monorepo overhead).
- **2026-12-16:** Moved multiple situational shields out of active scope into "Ideas to Think About" while validating the core single-shield and horde loop first.
- **2026-12-16:** Moved War Cry parry system and UI cues into "Ideas to Think About" so the core shield, horde, skill, and upgrade loop is proven fun on its own first.
- **2026-12-16:** Moved Active Skills into "Ideas to Think About" to focus on the core gameplay loop first.

## Ideas to Think About (Unproven / Too Early)

- **Active skills**
- **Multiple situational shields**: revisit only after testing whether a single evolving shield already feels complete.
- **War Cry parry system** (telegraph wind-up, active timing window, horde-wide thorns retaliation and parry UI cues): revisit once the core passive/active shield + horde loop feels fun by itself.

## Backlog / Icebox (Post-MVP Ideas)

- [ ] Big number formatting (`break_infinity.js`) if late-game thorns exceed `1e308`
- [ ] Gamepad API support for controller bash/skill triggers
- [ ] Hold-to-rapid-bash accessibility option