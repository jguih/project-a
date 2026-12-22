import type {
  DamageManifest,
  ResolvedDamageManifest,
} from './common/damage-manifest.types';
import { buildQueue } from './data-structure/queue';
import type {
  EnemyGroupId,
  EnemyWaveBuilder,
  EnemyWaveController,
  EnemyWaveDirtyFlags,
  EnemyWaveId,
  EnemyWaveSnapshotCache,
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

function buildEnemyWave(
  state: EnemyWaveState,
  dirty: EnemyWaveDirtyFlags,
  waveId: EnemyWaveId,
): EnemyWaveBuilder {
  let draft: WaveDraft = {
    wave: {
      groups: [],
      id: waveId,
    },
    status: 'draft',
  };

  const builder: EnemyWaveBuilder = {
    group(newGroup) {
      if (draft.status === 'draft') draft.wave.groups.push(newGroup);
      return builder;
    },
    enqueue() {
      if (draft.status === 'draft' && draft.wave.groups.length > 0) {
        state.queue.enqueue(draft.wave);
        dirty.snapshot = true;
        draft = { status: 'enqueued' };
      }
    },
  };

  return builder;
}

function buildEnemyWaveStateSnapshot(state: EnemyWaveState): EnemyWaveStateSnapshot {
  return {
    currentWave: state.currentWave
      ? {
          id: state.currentWave.id,
          groups: state.currentWave.groups.map((g) => ({
            ...g,
            state: { ...g.state },
          })),
        }
      : null,
    queue: state.queue.getSnapshot(),
  };
}

function getEnemyWaveStateSnapshot(
  state: EnemyWaveState,
  dirty: EnemyWaveDirtyFlags,
  cache: EnemyWaveSnapshotCache,
): EnemyWaveStateSnapshot {
  if (cache.snapshot !== null && !dirty.snapshot) {
    return cache.snapshot;
  }

  cache.snapshot = buildEnemyWaveStateSnapshot(state);
  dirty.snapshot = false;
  return cache.snapshot;
}

function getRemainingEnemiesCount(state: EnemyWaveState) {
  const queue = state.queue.getSnapshot();
  let enemiesLeft = 0;

  for (const node of queue.nodes) {
    for (const group of node.data.groups) {
      enemiesLeft += group.state.activeAmount;
    }
  }

  return enemiesLeft;
}

function dequeueNextWave(state: EnemyWaveState, dirty: EnemyWaveDirtyFlags): void {
  const next = state.queue.dequeue();
  if (next === null) return;

  state.currentWave = next;
  dirty.snapshot = true;
}

function clearCurrentWave(state: EnemyWaveState, dirty: EnemyWaveDirtyFlags): void {
  if (state.currentWave === null) return;

  state.currentWave = null;
  dirty.snapshot = true;
}

function step(
  state: EnemyWaveState,
  dtMs: number,
  dirty: EnemyWaveDirtyFlags,
): EnemyWaveStepResult {
  if (state.currentWave === null) {
    dequeueNextWave(state, dirty);
  }

  if (state.currentWave === null) {
    return { manifests: [] };
  }

  let hasAliveEnemies = false;
  const manifests: DamageManifest[] = [];

  for (const group of state.currentWave.groups) {
    if (group.state.activeAmount <= 0) continue;

    hasAliveEnemies = true;
    const enemy = group.enemy;
    group.state.attackTimerMs += dtMs;
    let incomingDamage = 0;

    while (group.state.attackTimerMs >= enemy.attackFrequencyMs) {
      group.state.attackTimerMs -= enemy.attackFrequencyMs;
      incomingDamage += enemy.baseDamage * group.state.activeAmount;
    }

    if (incomingDamage > 0) {
      manifests.push({
        from: { side: 'enemy', groupId: group.id, waveId: state.currentWave.id },
        to: { side: 'player' },
        amount: incomingDamage,
        kind: 'attack',
      });

      dirty.snapshot = true;
    }
  }

  if (!hasAliveEnemies) {
    // TODO: Transfer current wave to another queue for results later
    clearCurrentWave(state, dirty);
  }

  return { manifests };
}

function applyIncomingDamageToCurrentWave(
  state: EnemyWaveState,
  manifests: ResolvedDamageManifest[],
): void {
  if (manifests.length === 0) return;

  const incomingDamagePerGroup = new Map<EnemyGroupId, number>();

  for (const manifest of manifests) {
    if (manifest.to.side !== 'enemy' || manifest.resolvedAmount <= 0) continue;
    const groupId = manifest.to.groupId;

    incomingDamagePerGroup.set(
      groupId,
      incomingDamagePerGroup.get(groupId) ?? 0 + manifest.resolvedAmount,
    );
  }

  for (const [groupId, incomingDamage] of incomingDamagePerGroup) {
    const group = state.currentWave?.groups.find((g) => g.id === groupId);
    if (!group) continue;

    group.state.hp -= incomingDamage;
  }
}

export function createEnemyWaveController(): EnemyWaveController {
  const state = createEnemyWaveState();
  const dirty: EnemyWaveDirtyFlags = { snapshot: true };
  const cache: EnemyWaveSnapshotCache = {
    snapshot: null,
  };

  return {
    buildEnemyWave: (waveId) => buildEnemyWave(state, dirty, waveId),
    getEnemyWaveStateSnapshot: () => getEnemyWaveStateSnapshot(state, dirty, cache),
    getRemainingEnemiesCount: () => getRemainingEnemiesCount(state),
    step: (dtMs) => step(state, dtMs, dirty),
    applyIncomingDamageToCurrentWave: (manifests) =>
      applyIncomingDamageToCurrentWave(state, manifests),
  };
}
