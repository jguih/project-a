import type { Queue, QueueSnapshot } from './data-structure/queue.types';

// #region: Enemy and Data Structure

/**
 * Base combat definition for an enemy archetype that pressures the player over time.
 *
 * Kept as a static blueprint (rather than live instance state) so multiple enemy groups
 * and waves can share the same stats without duplicating configuration.
 */
export interface Enemy {
  /** Short identifier used in UI, logs, and debug overlays. */
  accronym: 'ZMB' | 'SKL';
  /** Starting health points for each individual enemy in a group. */
  baseHp: number;
  /** Damage dealt per attack before modifiers or resistances. */
  baseDamage: number;
  /** Interval between attacks in milliseconds, controlling DPS pacing. */
  attackFrequencyMs: number;
}

/**
 * Spawning batch pairing an {@link Enemy} archetype with a count.
 */
export type EnemyGroup = {
  /** Number of enemies to spawn for this group. */
  amount: number;
  /** Enemy archetype to instantiate */
  enemy: Enemy;
};

/**
 * Collection of distinct {@link EnemyGroup} entries that spawn together as one wave.
 */
export type EnemyWave = Set<EnemyGroup>;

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
 * Mutable encounter-wave state owned by an {@link EnemyWaveController}.
 *
 * Named as state (rather than context) because the pending wave queue is part of the
 * encounter's active progression and must reset or rehydrate with the fight.
 */
export type EnemyWaveState = {
  /** Ordered waves remaining to be spawned. */
  queue: EnemyWaveQueue;
};

/**
 * Read-only snapshot of {@link EnemyWaveState} for rendering, telemetry, or tests.
 *
 * Wrapped in `Readonly` so callers cannot accidentally mutate internal state views
 * outside controller operations.
 */
export type EnemyWaveStateSnapshot = Readonly<{
  /** Snapshot of the queued waves at the time the state was read. */
  queue: EnemyWaveQueueSnapshot;
}>;

// #region: Enemy wave builder

/**
 * Fluent builder for assembling a single {@link EnemyWave} before committing it to the queue.
 *
 * Separates wave construction from queueing so callers can compose multi-group waves
 * incrementally without exposing the underlying `Set` or mutating already-queued waves.
 */
export type EnemyWaveBuilder = {
  /**
   * Adds an {@link EnemyGroup} to the wave under construction.
   *
   * Returns `this` builder so callers can chain multiple groups indefinitely.
   */
  group: (args: EnemyGroup) => EnemyWaveBuilder;
  /**
   * Commits the assembled wave to the controller's queue.
   *
   * Should be called once per built wave; reusing a builder after enqueuing can alias
   * or duplicate the same wave reference depending on the implementation.
   */
  enqueue: () => void;
};

// #endregion

/**
 * Orchestrator boundary for authoring and inspecting enemy waves.
 *
 * Hides the backing {@link EnemyWaveState} so external callers interact through
 * controlled wave builders and read-only snapshots.
 */
export interface EnemyWaveController {
  /** Creates a new {@link EnemyWaveBuilder} bound to this controller's wave queue. */
  buildEnemyWave: () => EnemyWaveBuilder;
  /** Returns an immutable {@link EnemyWaveStateSnapshot} of the current wave state. */
  getEnemyWaveStateSnapshot: () => EnemyWaveStateSnapshot;
}
