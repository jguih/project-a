// #region Shared Modifiers

/**
 * Base argument shape for operations that mutate a {@link VitalsState} pool by a numeric amount.
 */
type ModifierFnArgs = {
  /** Target vitals state being modified. */
  state: VitalsState;
  /** Delta amount to apply. */
  amount: number;
};

// #endregion Shared Modifiers

// #region Shield

/**
 * State contract for a mutable shield pool with current and maximum bounds.
 */
export interface ShieldState {
  /** Current shield value. */
  get value(): number;
  /** Maximum shield capacity. */
  get maxValue(): number;
  /** Increases shield value. */
  add(amount: number): void;
  /** Decreases shield value. */
  sub(amount: number): void;
}

/**
 * Optional initial values used when constructing a {@link ShieldState}.
 */
export type InitShieldStateArgs = {
  /** Starting shield value. */
  value?: number | null;
  /** Starting maximum shield value. */
  maxValue?: number | null;
};

/**
 * Arguments for recovering shield points on a {@link VitalsState}.
 */
export type RecoverShieldFnArgs = ModifierFnArgs;

// #endregion Shield

// #region HP

/**
 * State contract for a mutable health (HP) pool with current and maximum bounds.
 */
export interface HpState {
  /** Current HP value. */
  get value(): number;
  /** Maximum HP capacity. */
  get maxValue(): number;
  /** Increases HP value. */
  add(amount: number): void;
  /** Decreases HP value. */
  sub(amount: number): void;
}

/**
 * Optional initial values used when constructing an {@link HpState}.
 */
export type InitHpStateArgs = {
  /** Starting HP value. */
  value?: number | null;
  /** Starting maximum HP value. */
  maxValue?: number | null;
};

/**
 * Arguments for healing HP on a {@link VitalsState}.
 */
export type HealHpFnArgs = ModifierFnArgs;

// #endregion HP

// #region Vitals

/**
 * Combined combat vitals state containing shield and HP sub-states.
 */
export interface VitalsState {
  /** Shield sub-state. */
  shield: ShieldState;
  /** Health sub-state. */
  hp: HpState;
}

/**
 * Optional initial configuration for constructing a {@link VitalsState}.
 */
export type InitVitalsState = {
  /** Initial shield options. */
  shield?: InitShieldStateArgs;
  /** Initial HP options. */
  hp?: InitHpStateArgs;
};

/**
 * Read-only numeric summary of current and maximum vitals for UI or external consumers.
 */
export interface VitalsSnapshot extends Readonly<{
  /** Current shield value. */
  shield: number;
  /** Maximum shield value. */
  maxShield: number;
  /** Current HP value. */
  hp: number;
  /** Maximum HP value. */
  maxHp: number;
}> {};

/**
 * Arguments for reading a {@link VitalsSnapshot} from a {@link VitalsState}.
 */
export type GetVitalsSnapshotFnArgs = {
  /** Source vitals state to snapshot. */
  state: VitalsState;
};

/**
 * Arguments for applying incoming damage against a {@link VitalsState}.
 */
export type ApplyIncomingDamageFnArgs = ModifierFnArgs;

/**
 * Configuration options for creating a {@link VitalsController}.
 */
export type CreateVitalsControllerParams = {
  /** Optional initial state values for shield and HP. */
  initialState?: InitVitalsState;
};

/**
 * Controller API for mutating and reading vitals without passing `state` on every call.
 */
export interface VitalsController {
  /** Applies incoming damage (shield first, then HP overflow). */
  applyIncomingDamage: (args: Omit<ApplyIncomingDamageFnArgs, 'state'>) => void;
  /** Restores HP up to `maxValue`. */
  healHp: (args: Omit<HealHpFnArgs, 'state'>) => void;
  /** Restores shield up to `maxValue`. */
  recoverShield: (args: Omit<RecoverShieldFnArgs, 'state'>) => void;
  /** Returns a point-in-time snapshot of shield and HP values. */
  getVitalsSnapshot: () => VitalsSnapshot;
}

// #endregion Vitals