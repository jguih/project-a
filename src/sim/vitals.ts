import type { ResolvedDamageManifest } from './common/damange-manifest.types';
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

export function createVitalsState(overrides: InitVitalsState = {}): VitalsState {
  return {
    shield: createShieldState(overrides.shield),
    hp: createHpState(overrides.hp),
  };
}

function resetVitalsState(state: VitalsState) {
  state.shield = createShieldState();
  state.hp = createHpState();
}

export function applyIncomingDamage(
  state: VitalsState,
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
}

export function healHp(state: VitalsState, amount: number): void {
  state.hp.add(amount);
}

export function recoverShield(state: VitalsState, amount: number): void {
  state.shield.add(amount);
}

export function getVitalsSnapshot(state: VitalsState): VitalsStateSnapshot {
  return Object.freeze({
    shield: state.shield.value,
    maxShield: state.shield.maxValue,
    hp: state.hp.value,
    maxHp: state.hp.maxValue,
  });
}

export function createVitalsController(
  params: CreateVitalsControllerParams = {},
): VitalsController {
  const state = createVitalsState({ ...params.initialState });

  return {
    applyIncomingDamage: (manifests) => applyIncomingDamage(state, manifests),
    heal: (amount) => healHp(state, amount),
    recoverShield: (amount) => recoverShield(state, amount),
    getVitalsStateSnapshot: () => getVitalsSnapshot(state),
    reset: () => resetVitalsState(state),
    isAlive: () => state.hp.value > 0,
  };
}
