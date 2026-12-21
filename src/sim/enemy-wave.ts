import { buildQueue } from './data-structure/queue';
import type {
  EnemyWaveBuilder,
  EnemyWaveController,
  EnemyWaveState,
  EnemyWaveStateSnapshot,
  WaveDraft,
} from './enemy-wave.types';

export function createEnemyWaveState(): EnemyWaveState {
  return {
    queue: buildQueue(),
  };
}

export function buildEnemyWave(state: EnemyWaveState): EnemyWaveBuilder {
  let draft: WaveDraft = {
    wave: [],
    status: 'draft',
  };

  const builder: EnemyWaveBuilder = {
    group(newGroup) {
      if (draft.status === 'draft') draft.wave.push(newGroup);
      return builder;
    },
    enqueue() {
      if (draft.status === 'draft' && draft.wave.length > 0) {
        state.queue.enqueue(draft.wave);
        draft = { status: 'enqueued' };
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
