import type { VitalsCombatEffect } from './common/combat-effects.types';
import type { VitalsCombatEvent } from './common/combat-event.types';
import type {
  ResolvedDamageManifest,
  ResolvedDamageManifestId,
} from './common/damage-manifest.types';
import type { ResourcePool, ResourcePoolArgs } from './common/resource-pool';
import type { Queue, QueueSnapshot } from './data-structure/queue.types';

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
  shield: ResourcePool;
  /** Health sub-state. */
  hp: ResourcePool;
  recentDamageEvents: Readonly<Queue<VitalsDamageEvent>>;
}

/**
 * Optional initial configuration for constructing a {@link VitalsState}.
 */
export type InitVitalsState = {
  /** Initial shield options. */
  shield: ResourcePoolArgs['init'];
  /** Initial HP options. */
  hp: ResourcePoolArgs['init'];
};

/**
 * Read-only numeric summary of current and maximum vitals for UI or external consumers.
 */
export interface VitalsStateSnapshot extends Readonly<{
  shield: number;
  maxShield: number;
  hp: number;
  maxHp: number;
  recentDamageEvents: QueueSnapshot<VitalsDamageEvent>;
}> {}

export type VitalsStateContext = {
  state: VitalsState;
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
