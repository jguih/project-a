import type {
  DamageActor,
  ResolvedDamageManifest,
  ResolvedDamageManifestId,
} from './common/damage-manifest.types';
import type { PlayerAttributesGetter } from './common/player-attributes';
import type { ResourcePool } from './common/resource-pool';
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

// #region Combat Event and Effect

export type VitalsCombatEvent =
  | Readonly<{
      kind: 'player-damaged';
      /** Ties back to the unique ResolvedDamageManifest */
      manifestId: string;
      /** Which enemy group landed the hit, or null for non-group damage */
      attacker: Readonly<DamageActor> | null;
      /** `Absolute` amount subtracted from shield */
      shieldDt: number;
      /** `Absolute` amount subtracted from hp */
      hpDt: number;
    }>
  | Readonly<{
      kind: 'player-defeated';
      manifestId: string;
      attacker: Readonly<DamageActor> | null;
    }>;

export type VitalsCombatEffect = Readonly<{ kind: 'reset' }>;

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

export type MaxVitalsUpdate = Readonly<{
  maxHp: number;
  maxShield: number;
}>;

export type MaxVitalsMode = 'grant-delta' | 'refill';

/**
 * Configuration options for creating a {@link VitalsController}.
 */
export type CreateVitalsControllerParams = {
  getPlayerAttributes: PlayerAttributesGetter;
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
  setMaxVitals: (maxVitals: MaxVitalsUpdate, mode: MaxVitalsMode) => void;
}

// #endregion Vitals
