import { buildQueue } from './data-structure/queue';
import type {
  EnemyWave,
  EnemyWaveBuilder,
  EnemyWaveController,
  EnemyWaveState,
  EnemyWaveStateSnapshot,
} from './enemy-wave.types';

export function createEnemyWaveState(): EnemyWaveState {
  return {
    queue: buildQueue(),
  };
}

export function buildEnemyWave(state: EnemyWaveState): EnemyWaveBuilder {
  const newWave: EnemyWave = [];
  let enqueued = false;

  const builder: EnemyWaveBuilder = {
    group(newGroup) {
      if (!enqueued) newWave.push(newGroup);
      return builder;
    },
    enqueue() {
      if (newWave.length > 0 && !enqueued) {
        state.queue.enqueue(newWave);
        enqueued = true;
      }
    },
  };

  return builder;
}

export function getEnemyWaveStateSnapshot(
  state: EnemyWaveState,
): EnemyWaveStateSnapshot {
  return Object.freeze({
    queue: state.queue.getSnapshot(),
  } as EnemyWaveStateSnapshot);
}

export function createEnemyWaveController(): EnemyWaveController {
  const state = createEnemyWaveState();

  return {
    buildEnemyWave: () => buildEnemyWave(state),
    getEnemyWaveStateSnapshot: () => getEnemyWaveStateSnapshot(state),
  };
}
