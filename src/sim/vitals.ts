import {
  type ApplyIncomingDamageFnArgs,
  type CreateVitalsControllerParams,
  type GetVitalsSnapshotFnArgs,
  type HealHpFnArgs,
  type HpState,
  type InitHpStateArgs,
  type InitShieldStateArgs,
  type InitVitalsState,
  type RecoverShieldFnArgs,
  type ShieldState,
  type VitalsController,
  type VitalsSnapshot,
  type VitalsState,
} from "./vitals.types";

//#region static system vitals params

const DEFAULT_SHIELD_VALUE: number = 100;
const DEFAULT_MAX_SHIELD_VALUE: number = 100;

const DEFAULT_HP_VALUE: number = 100;
const DEFAULT_MAX_HP_VALUE: number = 100;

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

export function createVitalsState(
  overrides: InitVitalsState = {},
): VitalsState {
  return {
    shield: createShieldState(overrides.shield),
    hp: createHpState(overrides.hp),
  };
}

export function applyIncomingDamage({
  state,
  amount,
}: ApplyIncomingDamageFnArgs): void {
  if (state.hp.value <= 0 || amount <= 0) return;

  const overflow = Math.max(0, amount - state.shield.value);
  state.shield.sub(amount);

  if (overflow > 0) {
    state.hp.sub(overflow);
  }
}

export function healHp({ state, amount }: HealHpFnArgs): void {
  state.hp.add(amount);
}

export function recoverShield({ state, amount }: RecoverShieldFnArgs): void {
  state.shield.add(amount);
}

export function getVitalsSnapshot({
  state,
}: GetVitalsSnapshotFnArgs): VitalsSnapshot {
  return {
    shield: state.shield.value,
    maxShield: state.shield.maxValue,
    hp: state.hp.value,
    maxHp: state.hp.maxValue,
  };
}

export function createVitalsController(
  params: CreateVitalsControllerParams,
): VitalsController {
  const state = createVitalsState({ ...params.initialState });

  return {
    get state() {
      return state;
    },
    applyIncomingDamage: (damageArgs) =>
      applyIncomingDamage({ ...damageArgs, state }),
    healHp: (healArgs) => healHp({ ...healArgs, state }),
    recoverShield: (recoverArgs) => recoverShield({ ...recoverArgs, state }),
    getVitalsSnapshot: () => getVitalsSnapshot({ state }),
  };
}
