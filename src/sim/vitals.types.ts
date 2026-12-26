import type { VitalsCombatEffect } from './common/combat-effects.types';
import type { VitalsCombatEvent } from './common/combat-event.types';
import type {
  ResolvedDamageManifest,
  ResolvedDamageManifestId,
} from './common/damage-manifest.types';
import type { ResourcePool, ResourcePoolArgs } from './common/resource-pool';
import type { StateSnapshotCache } from './common/snapshot-cache';
import type { Queue, QueueSnapshot } from './data-structure/queue.types';

export type VitalsStateSnapshotCache = StateSnapshotCache<VitalsStateSnapshot>;

// #region Shield

/**
 * State contract for a mutable shield pool with current and maximum bounds.
 */
export interface ShieldState extends ResourcePool {}

/**
 * Optional initial values used when constructing a {@link ShieldState}.
 */
export type InitShieldStateArgs = ResourcePoolArgs['init'];

// #endregion Shield

// #region HP

/**
 * State contract for a mutable health (HP) pool with current and maximum bounds.
 */
export interface HpState extends ResourcePool {}

/**
 * Optional initial values used when constructing an {@link HpState}.
 */
export type InitHpStateArgs = ResourcePoolArgs['init'];

// #endregion HP

// #region Damage Instances

export type VitalsDamageEventTarget = 'shield' | 'hp';

export type VitalsDamageEvent = Readonly<{
  key: string;
  manifestId: ResolvedDamageManifestId;
  target: VitalsDamageEventTarget;
  resolvedAmount: number;
}>;

// #endregion

// #region Vitals

/**
 * Combined combat vitals state containing shield and HP sub-states.
 */
export interface VitalsState {
  /** Shield sub-state. */
  shield: ShieldState;
  /** Health sub-state. */
  hp: HpState;
  recentDamageEvents: Readonly<Queue<VitalsDamageEvent>>;
}

/**
 * Optional initial configuration for constructing a {@link VitalsState}.
 */
export type InitVitalsState = {
  /** Initial shield options. */
  shield: InitShieldStateArgs;
  /** Initial HP options. */
  hp: InitHpStateArgs;
};

/**
 * Read-only numeric summary of current and maximum vitals for UI or external consumers.
 */
export interface VitalsStateSnapshot extends Readonly<{
  /** Current shield value. */
  shield: number;
  lastShieldDt: number | null;
  /** Maximum shield value. */
  maxShield: number;
  /** Current HP value. */
  hp: number;
  lastHpDt: number | null;
  /** Maximum HP value. */
  maxHp: number;
  recentDamageEvents: QueueSnapshot<VitalsDamageEvent>;
}> {}

export type VitalsStateContext = {
  state: VitalsState;
  cache: VitalsStateSnapshotCache;
};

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
  applyIncomingDamage: (manifests: ResolvedDamageManifest[]) => VitalsCombatEvent[];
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
  applyEffects: (effects: VitalsCombatEffect[]) => void;
}

// #endregion Vitals
