import { buildQueue } from './data-structure/queue';
import type {
  EnemyWaveBuilder,
  EnemyWaveController,
  EnemyWaveState,
  EnemyWaveStateSnapshot,
  EnemyWaveStepResult,
  WaveDraft,
} from './enemy-wave.types';

function createEnemyWaveState(): EnemyWaveState {
  return {
    queue: buildQueue(),
    currentWave: null,
  };
}

function buildEnemyWave(state: EnemyWaveState): EnemyWaveBuilder {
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

function getEnemyWaveStateSnapshot(state: EnemyWaveState): EnemyWaveStateSnapshot {
  return Object.freeze({
    queue: state.queue.getSnapshot(),
  } as EnemyWaveStateSnapshot);
}

function getRemainingEnemiesCount(state: EnemyWaveState) {
  const queue = state.queue.getSnapshot();
  let enemiesLeft = 0;

  for (const node of queue.nodes) {
    enemiesLeft += node.data.length;
  }

  return enemiesLeft;
}

function step(state: EnemyWaveState, dtMs: number): EnemyWaveStepResult {
  if (state.currentWave === null) {
    state.currentWave = state.queue.dequeue();
  }

  if (state.currentWave === null)
    return Object.freeze({ incomingDamage: 0 } as EnemyWaveStepResult);

  let incomingDamage = 0;

  // TODO: consider amount of enemies when computing incoming damage (enemy.baseDamage * enemy.amount)
  // TODO: move attackTimerMs to EnemyGroup instead (enemy is a template object shared across ao region/zones)

  for (const group of state.currentWave) {
    const enemy = group.enemy;
    enemy.attackTimerMs += dtMs;

    while (enemy.attackTimerMs >= enemy.attackFrequencyMs) {
      enemy.attackTimerMs -= enemy.attackFrequencyMs;
      incomingDamage += enemy.baseDamage;
    }
  }

  return Object.freeze({ incomingDamage } as EnemyWaveStepResult);
}

export function createEnemyWaveController(): EnemyWaveController {
  const state = createEnemyWaveState();

  return {
    buildEnemyWave: () => buildEnemyWave(state),
    getEnemyWaveStateSnapshot: () => getEnemyWaveStateSnapshot(state),
    getRemainingEnemiesCount: () => getRemainingEnemiesCount(state),
    step: (dtMs) => step(state, dtMs),
  };
}
