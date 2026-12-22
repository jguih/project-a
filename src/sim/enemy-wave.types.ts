import type {
  DamageManifest,
  ResolvedDamageManifest,
} from './common/damange-manifest.types';
import type { Queue, QueueSnapshot } from './data-structure/queue.types';

// #region: Enemy and Data Structure

/**
 * Base combat definition for an enemy archetype that pressures the player over time.
 */
export interface Enemy {
  /** Short identifier used in UI, logs, and debug overlays. */
  accronym: 'ZMB' | 'SKL';
  /** Starting health points for each individual enemy in a group. */
  baseHp: number;
  /** Damage dealt per attack before modifiers or resistances. */
  baseDamage: number;
  /** Interval between attacks in milliseconds. */
  attackFrequencyMs: number;
}

/**
 * Spawning batch pairing an {@link Enemy} archetype with a count.
 */
export type EnemyGroupDefinition = Readonly<{
  /** Number of enemies to spawn for this group. */
  amount: Readonly<number>;
  /** Enemy archetype to instantiate */
  enemy: Readonly<Enemy>;
}>;

export type EnemyGroupId = string;

/**
 * Run-time version of {@link EnemyGroupDefinition}
 */
export type EnemyGroup = EnemyGroupDefinition & {
  id: EnemyGroupId;
  /**
   * Accumulated time in milliseconds since this enemy group last attack.
   *
   * @default 0
   */
  attackTimerMs: number;
  /** Number of enemies that are still present in this group. */
  activeAmount: number;
};

export type EnemyWaveId = string;

/**
 * Collection of distinct {@link EnemyGroup} entries that spawn together as one wave.
 */
export type EnemyWave = {
  groups: Array<EnemyGroup>;
  id: EnemyWaveId;
};

/**
 * FIFO queue of pending {@link EnemyWave} batches awaiting dispatch.
 */
export type EnemyWaveQueue = Queue<EnemyWave>;

/**
 * Point-in-time, inspection-friendly view of {@link EnemyWaveQueue}.
 */
export type EnemyWaveQueueSnapshot = QueueSnapshot<EnemyWave>;

// #endregion

/**
 * Mutable encounter-wave state.
 */
export type EnemyWaveState = {
  /** Ordered waves remaining to be spawned. */
  queue: EnemyWaveQueue;
  /** Current wave during active combat */
  currentWave: EnemyWave | null;
};

/**
 * Read-only snapshot of {@link EnemyWaveState} for rendering, telemetry, or tests.
 */
export type EnemyWaveStateSnapshot = Readonly<{
  queue: EnemyWaveQueueSnapshot;
  currentWave: EnemyWave | null;
}>;

// #region: Enemy wave builder

/**
 * Fluent builder for assembling a single {@link EnemyWave} before committing it to the queue.
 */
export type EnemyWaveBuilder = {
  /**
   * Adds an {@link EnemyGroup} to the wave under construction.
   */
  group: (args: EnemyGroup) => EnemyWaveBuilder;
  /**
   * Commits the assembled wave to the internal queue.
   *
   * Should be called once per builder.
   */
  enqueue: () => void;
};

export type WaveDraft = { status: 'draft'; wave: EnemyWave } | { status: 'enqueued' };

// #endregion

export type EnemyWaveStepResult = Readonly<{
  manifests: DamageManifest[];
}>;

/**
 * Orchestrator boundary for authoring and inspecting enemy waves.
 */
export interface EnemyWaveController {
  /** Creates a new {@link EnemyWaveBuilder} bound to this controller's wave queue. */
  buildEnemyWave: (waveId: EnemyWaveId) => EnemyWaveBuilder;
  /** Returns an immutable {@link EnemyWaveStateSnapshot} of the current wave state. */
  getEnemyWaveStateSnapshot: () => EnemyWaveStateSnapshot;
  /** Returns total number of enemies left in queue. */
  getRemainingEnemiesCount: () => number;
  /**
   * For current tick, computes incoming damage and enemy state
   */
  step: (dtMs: number) => EnemyWaveStepResult;
  applyIncomingDamageToCurrentWave: (manifests: ResolvedDamageManifest[]) => void;
}
