import type { ResolvedDamageManifest } from './common/damage-manifest.types';
import type { StateSnapshotCache } from './common/snapshot-cache';

export type VitalsStateSnapshotCache = StateSnapshotCache<VitalsStateSnapshot>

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
export interface VitalsStateSnapshot extends Readonly<{
  /** Current shield value. */
  shield: number;
  /** Maximum shield value. */
  maxShield: number;
  /** Current HP value. */
  hp: number;
  /** Maximum HP value. */
  maxHp: number;
}> {}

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
  applyIncomingDamage: (manifests: ResolvedDamageManifest[]) => void;
  /** Restores HP up to `maxValue`. */
  heal: (amount: number) => void;
  /** Restores shield up to `maxValue`. */
  recoverShield: (amount: number) => void;
  /** Returns a point-in-time snapshot of shield and HP values. */
  getVitalsStateSnapshot: () => VitalsStateSnapshot;
  /** Resets current state to default values. */
  reset: () => void;
  /** Returns `true` is considered alive, `false` otherwise. */
  isAlive: () => boolean;
}

// #endregion Vitals
