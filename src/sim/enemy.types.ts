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

type AppendEnemyGroupArgs = EnemyGroup;

type EnemyWaveBuilderWithEnqueue = {
  add: (args: AppendEnemyGroupArgs) => EnemyWaveBuilderWithEnqueue;
  enqueue: () => void;
};

type EnemyWaveBuilder = {
  add: (args: AppendEnemyGroupArgs) => EnemyWaveBuilderWithEnqueue;
};

export interface EnemyController {
  buildEnemyWave: () => EnemyWaveBuilder;
  getEnemyWaveQueueSnapshot: () => EnemyWaveQueueSnapshot;
}
