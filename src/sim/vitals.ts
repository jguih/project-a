import type { ResolvedDamageManifest } from './common/damage-manifest.types';
import { createResourcePool } from './common/resource-pool';
import { createSnapshotCache } from './common/snapshot-cache';
import {
  type CreateVitalsControllerParams,
  type InitVitalsState,
  type VitalsController,
  type VitalsState,
  type VitalsStateSnapshot,
  type VitalsStateSnapshotCache,
} from './vitals.types';

//#region static system vitals params

const INITIAL_SHIELD_VALUE: number = 10000;
const INITIAL_MAX_SHIELD_VALUE: number = 10000;

const INITIAL_HP_VALUE: number = 5000;
const INITIAL_MAX_HP_VALUE: number = 5000;

//#endregion

function createVitalsState(init: InitVitalsState): VitalsState {
  return {
    shield: createResourcePool({
      init: init.shield,
    }),
    hp: createResourcePool({
      init: init.hp,
    }),
  };
}

function resetVitalsState(state: VitalsState, cache: VitalsStateSnapshotCache) {
  state.shield = createResourcePool({
    init: { value: INITIAL_SHIELD_VALUE, maxValue: INITIAL_MAX_SHIELD_VALUE },
  });
  state.hp = createResourcePool({
    init: { value: INITIAL_HP_VALUE, maxValue: INITIAL_MAX_HP_VALUE },
  });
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
    lastShieldDt: state.shield.lastValueDt,
    maxShield: state.shield.maxValue,
    hp: state.hp.value,
    lastHpDt: state.hp.lastValueDt,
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
  const init = params.initialState ?? {
    hp: { value: INITIAL_HP_VALUE, maxValue: INITIAL_MAX_HP_VALUE },
    shield: { value: INITIAL_SHIELD_VALUE, maxValue: INITIAL_MAX_SHIELD_VALUE },
  };
  const state = createVitalsState(init);
  const cache: VitalsStateSnapshotCache = createSnapshotCache();

  return {
    applyIncomingDamage: (manifests) => applyIncomingDamage(state, cache, manifests),
    heal: (amount) => healHp(state, cache, amount),
    recoverShield: (amount) => recoverShield(state, cache, amount),
    getVitalsStateSnapshot: () => getVitalsSnapshot(state, cache),
    reset: () => resetVitalsState(state, cache),
    isAlive: () => state.hp.value > 0,
  };
}
