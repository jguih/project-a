import type {
  DamageManifest,
  ResolvedDamageManifest,
} from './common/damage-manifest.types';
import { createSnapshotCache } from './common/snapshot-cache';
import { buildQueue } from './data-structure/queue';
import type {
  EnemyGroupId,
  EnemyWaveBuilder,
  EnemyWaveController,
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
  waveId: EnemyWaveId,
  cache: EnemyWaveSnapshotCache,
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
        draft = { status: 'enqueued' };
        cache.invalidate();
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
  cache: EnemyWaveSnapshotCache,
): EnemyWaveStateSnapshot {
  if (cache.snapshot !== null) {
    return cache.snapshot;
  }

  cache.snapshot = buildEnemyWaveStateSnapshot(state);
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

  for (const group of state.currentWave?.groups ?? []) {
    enemiesLeft += group.state.activeAmount;
  }

  return enemiesLeft;
}

function dequeueNextWave(state: EnemyWaveState, cache: EnemyWaveSnapshotCache): void {
  const next = state.queue.dequeue();
  if (next === null) return;

  state.currentWave = next;
  cache.invalidate();
}

function clearCurrentWave(state: EnemyWaveState, cache: EnemyWaveSnapshotCache): void {
  if (state.currentWave === null) return;

  state.currentWave = null;
  cache.invalidate();
}

function step(
  state: EnemyWaveState,
  cache: EnemyWaveSnapshotCache,
  dtMs: number,
): EnemyWaveStepResult {
  if (state.currentWave === null) {
    dequeueNextWave(state, cache);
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
    // TODO: defer invalidate snapshot cache for attackTimerMs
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
    }
  }

  if (!hasAliveEnemies) {
    // TODO: Transfer current wave to another queue for results later
    clearCurrentWave(state, cache);
  }

  return { manifests };
}

function applyIncomingDamageToCurrentWave(
  state: EnemyWaveState,
  cache: EnemyWaveSnapshotCache,
  manifests: ResolvedDamageManifest[],
): void {
  if (manifests.length === 0) return;

  const incomingDamagePerGroup = new Map<EnemyGroupId, number>();

  for (const manifest of manifests) {
    if (manifest.to.side !== 'enemy' || manifest.resolvedAmount <= 0) continue;
    const groupId = manifest.to.groupId;

    incomingDamagePerGroup.set(
      groupId,
      (incomingDamagePerGroup.get(groupId) ?? 0) + manifest.resolvedAmount,
    );
  }

  for (const [groupId, incomingDamage] of incomingDamagePerGroup) {
    const group = state.currentWave?.groups.find((g) => g.id === groupId);
    if (!group) continue;

    group.state.hp = Math.max(0, group.state.hp - incomingDamage);

    // TODO: reduce activeAmount based on enemy base hp
    // Example: when group.state.hp reduces by 60, reduce activeAmount by 1 if enemy is zombie
    if (group.state.hp === 0) {
      group.state.activeAmount = 0;
    }

    cache.invalidate();
  }
}

export function createEnemyWaveController(): EnemyWaveController {
  const state = createEnemyWaveState();
  const cache: EnemyWaveSnapshotCache = createSnapshotCache();

  return {
    buildEnemyWave: (waveId) => buildEnemyWave(state, waveId, cache),
    getEnemyWaveStateSnapshot: () => getEnemyWaveStateSnapshot(state, cache),
    getRemainingEnemiesCount: () => getRemainingEnemiesCount(state),
    step: (dtMs) => step(state, cache, dtMs),
    applyIncomingDamageToCurrentWave: (manifests) =>
      applyIncomingDamageToCurrentWave(state, cache, manifests),
  };
}
