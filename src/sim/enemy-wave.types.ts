import type { ZoneId } from './areas/zone';
import type {
  DamageManifest,
  ResolvedDamageManifest,
} from './common/damage-manifest.types'; // Note: verify 'damange' spelling if your file is 'damage-manifest.types'
import type { ResourcePool, ResourcePoolSnapshot } from './common/resource-pool';
import type { Enemy } from './entity/enemy';

// #region Combat Event and Effect

export type EnemyWaveCombatEvent =
  | Readonly<{
      kind: 'enemy-group-damaged';
      manifestId: string;
      waveId: string;
      groupId: string;
      zoneId: ZoneId;
      enemyId: Enemy['accronym'];
      hpDelta: number;
      overkill: number;
      unitsKilled: number;
    }>
  | Readonly<{
      kind: 'group-defeated';
      waveId: string;
      groupId: string;
      zoneId: ZoneId;
      enemyId: Enemy['accronym'];
    }>;

export type EnemyWaveCombatEffect =
  | Readonly<{ kind: 'pause' }>
  | Readonly<{ kind: 'resume' }>
  | Readonly<{ kind: 'retreat-waves'; count: number }>;

// #endregion

// #region Enemy and Group Models

/**
 * Static spawning batch that pairs an {@link Enemy} archetype with an initial count.
 */
export type EnemyGroupDefinition = Readonly<{
  /** Initial number of enemies to spawn for this group; also used for group damage scaling. */
  amount: number;
  /** Enemy archetype whose base stats (`baseHp`, `baseDamage`, `attackFrequencyMs`) govern the group. */
  enemy: Enemy;
}>;

/**
 * Mutable per-group combat state tracked during an active encounter.
 */
export type EnemyGroupState = {
  /**
   * Accumulated elapsed time in milliseconds since this group last attacked.
   *
   * @default 0
   */
  attackTimerMs: number;
  /** Number of enemies still alive in this group; decrements as the group takes damage. */
  activeAmount: number;
  /** Current remaining health pool for the group. */
  hp: ResourcePool;
};

export type EnemyGroupStateSnapshot = {
  attackTimerMs: number;
  activeAmount: number;
  hp: ResourcePoolSnapshot;
};

/** Unique identifier for an instantiated {@link EnemyGroup} within a wave or zone. */
export type EnemyGroupId = string;

/**
 * Runtime representation of an {@link EnemyGroupDefinition} with an identity and mutable state.
 *
 * Created when loading waves so static zone definitions stay isolated across runs and tests.
 */
export type EnemyGroup = EnemyGroupDefinition & {
  /** Identifier used to correlate combat manifests back to this specific group. */
  id: EnemyGroupId;
  /** Live simulation state updated by {@link EnemyWaveController} and damage application. */
  state: EnemyGroupState;
};

export type EnemyGroupSnapshot = {
  amount: number;
  enemy: Enemy;
  id: EnemyGroupId;
  state: EnemyGroupStateSnapshot;
};

// #endregion

// #region Waves and Queue State

/** Unique identifier for an {@link EnemyWave}. */
export type EnemyWaveId = string;

/**
 * Immutable collection of {@link EnemyGroup} entries that advance and fight together as one wave.
 */
export type EnemyWave = Readonly<{
  /** Distinct enemy groups present in the wave */
  groups: Array<EnemyGroup>;
  /** Identifier for this wave instance. */
  id: EnemyWaveId;
  zoneId: ZoneId;
  zoneName: string;
}>;

export type EnemyWaveSnapshot = {
  groups: Array<EnemyGroupSnapshot>;
  id: EnemyWaveId;
  zoneId: ZoneId;
  zoneName: string;
};

/**
 * List of pending {@link EnemyWave} batches awaiting dispatch.
 */
export type EnemyWaveList = Array<EnemyWave>;

/**
 * Read-only, inspection-friendly view of {@link EnemyWaveList}.
 *
 * Used by tests and UI/telemetry to assert `size`, `isEmpty`, ordering flags (`isHead`, `isTail`,
 * `hasNext`), and unique node IDs without mutating the queue.
 */
export type EnemyWaveListSnapshot = Array<EnemyWaveSnapshot>;

/**
 * Mutable encounter-level wave state owned by the wave controller.
 */
export type EnemyWaveState = {
  /** Pending waves in FIFO dispatch order. */
  waveList: EnemyWaveList;
  /** Wave currently engaged in combat, or `null` when no wave is active. */
  currentWave: EnemyWave | null;
  currentWaveIndex: number;
  /** When `true`, the enemy wave simulation will be skipped */
  paused: boolean;
  maxReachedZone: ZoneId;
};

/**
 * Point-in-time, read-only snapshot of {@link EnemyWaveState}.
 *
 * Must not reflect subsequent enqueues or mutations (verified by snapshot-isolation tests).
 */
export type EnemyWaveStateSnapshot = Readonly<{
  maxReachedZone: ZoneId;
  waves: EnemyWaveListSnapshot;
  currentWave: EnemyWaveSnapshot | null;
  currentWaveIndex: number;
}>;

// #endregion

// #region Wave Builder

/**
 * Fluent builder for assembling a single {@link EnemyWave} and committing it to the controller queue.
 *
 * Keep separate builder instances isolated so concurrent or out-of-order enqueues do not cross-contaminate.
 */
export type EnemyWaveBuilder = {
  /**
   * Appends an {@link EnemyGroup} to the wave under construction.
   *
   * @param args - Instantiated runtime group to include in the wave.
   */
  group: (args: EnemyGroup) => EnemyWaveBuilder;
  /**
   * Commits the assembled wave to the controller's enemy wave queue.
   *
   * Should be called once per builder instance.
   */
  enqueue: () => void;
};

export type EnemyWaveBuilderArgs = { zoneId: ZoneId; zoneName: string };

// #endregion

// #region Combat Step and Controller

/**
 * Output of a single simulation tick from {@link EnemyWaveController}.
 */
export type EnemyWaveStepResult = Readonly<{
  /** Raw outgoing damage manifests emitted by attacking groups on this tick. */
  manifests: DamageManifest[];
}>;

/**
 * Orchestration boundary for constructing waves, advancing combat ticks, and inspecting state.
 */
export interface EnemyWaveController {
  /**
   * Creates a new {@link EnemyWaveBuilder} bound to this controller's queue.
   *
   * @param waveId - Identifier to assign to the wave being built.
   */
  buildEnemyWave: (waveId: EnemyWaveId, args: EnemyWaveBuilderArgs) => EnemyWaveBuilder;
  /**
   * Returns an immutable {@link EnemyWaveStateSnapshot} for rendering, telemetry, or assertions.
   */
  getEnemyWaveStateSnapshot: () => EnemyWaveStateSnapshot;
  /**
   * Returns the total number of remaining enemies across active and queued waves.
   */
  getRemainingEnemiesCount: () => number;
  /**
   * Advances wave timers by `dtMs`, dispatches the next queued wave if needed, and returns
   * outgoing damage manifests for the tick.
   *
   * @param dtMs - Elapsed simulation time in milliseconds.
   */
  step: (dtMs: number) => EnemyWaveStepResult;
  /**
   * Applies resolved incoming damage (such as thorns or procs) to the active wave.
   *
   * @param manifests - Damage manifests after resolution/mitigation.
   */
  applyIncomingDamageToCurrentWave: (
    manifests: ResolvedDamageManifest[],
  ) => EnemyWaveCombatEvent[];
  applyEffects: (effects: EnemyWaveCombatEffect[]) => void;
  getMaxZoneReached: () => ZoneId;
}

// #endregion
