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
export type EnemyWave = Array<EnemyGroup>;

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
};

/**
 * Read-only snapshot of {@link EnemyWaveState} for rendering, telemetry, or tests.
 */
export type EnemyWaveStateSnapshot = Readonly<{
  /** Snapshot of the queued waves at the time the state was read. */
  queue: EnemyWaveQueueSnapshot;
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

/**
 * Orchestrator boundary for authoring and inspecting enemy waves.
 */
export interface EnemyWaveController {
  /** Creates a new {@link EnemyWaveBuilder} bound to this controller's wave queue. */
  buildEnemyWave: () => EnemyWaveBuilder;
  /** Returns an immutable {@link EnemyWaveStateSnapshot} of the current wave state. */
  getEnemyWaveStateSnapshot: () => EnemyWaveStateSnapshot;
  /** Returns total number of enemies left in queue. */
  getRemainingEnemiesCount: () => number;
}
