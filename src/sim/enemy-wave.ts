import type {
  DamageManifest,
  ResolvedDamageManifest,
} from './common/damange-manifest.types';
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
    for (const group of node.data) {
      enemiesLeft += group.activeAmount;
    }
  }

  return enemiesLeft;
}

function step(state: EnemyWaveState, dtMs: number): EnemyWaveStepResult {
  if (state.currentWave === null) {
    state.currentWave = state.queue.dequeue();
  }

  if (state.currentWave === null)
    return Object.freeze({ incomingDamage: 0, manifests: [] } as EnemyWaveStepResult);

  let hasAliveEnemies = false;
  let incomingDamage = 0;
  const manifests: DamageManifest[] = [];

  for (const group of state.currentWave) {
    if (group.activeAmount <= 0) continue;

    hasAliveEnemies = true;
    const enemy = group.enemy;
    group.attackTimerMs += dtMs;

    while (group.attackTimerMs >= enemy.attackFrequencyMs) {
      group.attackTimerMs -= enemy.attackFrequencyMs;
      incomingDamage += enemy.baseDamage * group.activeAmount;
    }

    if (incomingDamage > 0) {
      manifests.push({
        from: { side: 'enemy' },
        to: { side: 'player' },
        amount: incomingDamage,
        kind: 'attack',
      });
    }
  }

  if (!hasAliveEnemies) {
    // TODO: Transfer current wave to another queue for results later
    state.currentWave = null;
  }

  return Object.freeze({ manifests } as EnemyWaveStepResult);
}

function applyIncomingDamageToCurrentWave(manifests: ResolvedDamageManifest[]): void {
  let incomingDamage = 0;

  for (const manifest of manifests) {
    if (manifest.to.side !== 'enemy') continue;
    incomingDamage += manifest.resolvedAmount;
  }

  // TODO: apply incoming damage
  console.warn('Damage to be applied to current enemy group: ', incomingDamage);
}

export function createEnemyWaveController(): EnemyWaveController {
  const state = createEnemyWaveState();

  return {
    buildEnemyWave: () => buildEnemyWave(state),
    getEnemyWaveStateSnapshot: () => getEnemyWaveStateSnapshot(state),
    getRemainingEnemiesCount: () => getRemainingEnemiesCount(state),
    step: (dtMs) => step(state, dtMs),
    applyIncomingDamageToCurrentWave: (manifests) =>
      applyIncomingDamageToCurrentWave(manifests),
  };
}
