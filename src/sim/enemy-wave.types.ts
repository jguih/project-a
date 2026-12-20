import type { Queue, QueueSnapshot } from './data-structure/queue.types';

// #region: Enemy and Data Structure

/**
 * Entity that will harm the player over time
 */
export interface Enemy {
  accronym: 'ZMB' | 'SKL';
  baseHp: number;
  baseDamage: number;
  attackFrequency: number;
}

/**
 * A group of the same {@link Enemy}
 */
export type EnemyGroup = {
  amount: number;
  enemy: Enemy | null;
};

export type EnemyWave = Set<EnemyGroup>;
export type EnemyWaveQueue = Queue<EnemyWave>;
export type EnemyWaveQueueSnapshot = QueueSnapshot<EnemyWave>;

// #endregion

export type EnemyWaveState = {
  queue: EnemyWaveQueue;
};

export type EnemyWaveStateSnapshot = Readonly<{
  queue: EnemyWaveQueueSnapshot;
}>;

// #region: Enemy wave builder

export type EnemyWaveBuilder = {
  group: (args: EnemyGroup) => EnemyWaveBuilder;
  enqueue: () => void;
};

// #endregion

export interface EnemyWaveController {
  buildEnemyWave: () => EnemyWaveBuilder;
  getEnemyWaveStateSnapshot: () => EnemyWaveStateSnapshot;
}
