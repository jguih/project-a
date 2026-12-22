import type { ResolvedDamageManifest } from './common/damage-manifest.types';
import { createSnapshotCache } from './common/snapshot-cache';
import {
  type CreateVitalsControllerParams,
  type HpState,
  type InitHpStateArgs,
  type InitShieldStateArgs,
  type InitVitalsState,
  type ShieldState,
  type VitalsController,
  type VitalsState,
  type VitalsStateSnapshot,
  type VitalsStateSnapshotCache,
} from './vitals.types';

//#region static system vitals params

const DEFAULT_SHIELD_VALUE: number = 10000;
const DEFAULT_MAX_SHIELD_VALUE: number = 10000;

const DEFAULT_HP_VALUE: number = 5000;
const DEFAULT_MAX_HP_VALUE: number = 5000;

//#endregion

function createShieldState(init: InitShieldStateArgs = {}): ShieldState {
  let value: number = init.value ?? DEFAULT_SHIELD_VALUE;
  let maxValue: number = init.maxValue ?? DEFAULT_MAX_SHIELD_VALUE;

  return {
    get value() {
      return value;
    },
    get maxValue() {
      return maxValue;
    },
    add(amount) {
      if (amount <= 0) return;
      value = Math.min(maxValue, value + amount);
    },
    sub(amount) {
      if (amount <= 0) return;
      value = Math.max(0, value - amount);
    },
  };
}

function createHpState(init: InitHpStateArgs = {}): HpState {
  let value: number = init.value ?? DEFAULT_HP_VALUE;
  let maxValue: number = init.maxValue ?? DEFAULT_MAX_HP_VALUE;

  return {
    get value() {
      return value;
    },
    get maxValue() {
      return maxValue;
    },
    add(amount) {
      if (amount <= 0) return;
      value = Math.min(maxValue, value + amount);
    },
    sub(amount) {
      if (amount <= 0) return;
      value = Math.max(0, value - amount);
    },
  };
}

function createVitalsState(overrides: InitVitalsState = {}): VitalsState {
  return {
    shield: createShieldState(overrides.shield),
    hp: createHpState(overrides.hp),
  };
}

function resetVitalsState(state: VitalsState, cache: VitalsStateSnapshotCache) {
  state.shield = createShieldState();
  state.hp = createHpState();
  cache.invalidate();
}

function applyIncomingDamage(
  state: VitalsState,
  cache: VitalsStateSnapshotCache,
  manifests: ResolvedDamageManifest[],
): void {
  if (state.hp.value <= 0 || manifests.length <= 0) return;

  let amount = 0;

  for (const manifest of manifests) {
    if (manifest.to.side !== 'player') continue;

    amount += manifest.resolvedAmount;
  }

  const overflow = Math.max(0, amount - state.shield.value);
  state.shield.sub(amount);

  if (overflow > 0) {
    state.hp.sub(overflow);
  }

  cache.invalidate();
}

function healHp(
  state: VitalsState,
  cache: VitalsStateSnapshotCache,
  amount: number,
): void {
  state.hp.add(amount);
  cache.invalidate();
}

function recoverShield(
  state: VitalsState,
  cache: VitalsStateSnapshotCache,
  amount: number,
): void {
  state.shield.add(amount);
  cache.invalidate();
}

function buildVitalsStateSnapshot(state: VitalsState): VitalsStateSnapshot {
  return {
    shield: state.shield.value,
    maxShield: state.shield.maxValue,
    hp: state.hp.value,
    maxHp: state.hp.maxValue,
  };
}

function getVitalsSnapshot(
  state: VitalsState,
  cache: VitalsStateSnapshotCache,
): VitalsStateSnapshot {
  if (cache.snapshot !== null) {
    return cache.snapshot;
  }

  cache.snapshot = buildVitalsStateSnapshot(state);
  return cache.snapshot;
}

export function createVitalsController(
  params: CreateVitalsControllerParams = {},
): VitalsController {
  const state = createVitalsState({ ...params.initialState });
  const cache: VitalsStateSnapshotCache = createSnapshotCache()

  return {
    applyIncomingDamage: (manifests) => applyIncomingDamage(state, cache, manifests),
    heal: (amount) => healHp(state, cache, amount),
    recoverShield: (amount) => recoverShield(state, cache, amount),
    getVitalsStateSnapshot: () => getVitalsSnapshot(state, cache),
    reset: () => resetVitalsState(state, cache),
    isAlive: () => state.hp.value > 0,
  };
}
