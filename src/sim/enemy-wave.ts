import type { EnemyWaveCombatEffect } from './common/combat-effects.types';
import type { EnemyWaveCombatEvent } from './common/combat-event.types';
import type {
  DamageManifest,
  ResolvedDamageManifest,
} from './common/damage-manifest.types';
import { atLeast, atMost } from './common/math';
import { createSnapshotCache } from './common/snapshot-cache';
import type {
  EnemyGroup,
  EnemyGroupSnapshot,
  EnemyWave,
  EnemyWaveBuilder,
  EnemyWaveContext,
  EnemyWaveController,
  EnemyWaveId,
  EnemyWaveSnapshotCache,
  EnemyWaveState,
  EnemyWaveStateSnapshot,
  EnemyWaveStepResult,
  WaveDraft,
} from './enemy-wave.types';

// #region: Rules

/** Computes the current active amount of enemies for a group */
function computeGroupActiveAmount(
  groupHp: number,
  groupEnemyBaseHp: number,
  maxAmount: number,
): number {
  const safeBaseHp = atLeast(groupEnemyBaseHp, 1);
  const rawCount = Math.ceil(groupHp / safeBaseHp);
  return atMost(rawCount, maxAmount);
}

function shouldIgnoreManifest(manifest: ResolvedDamageManifest): boolean {
  return manifest.to.side !== 'enemy';
}

function computeOutgoingDamage(group: Readonly<EnemyGroup>): number {
  return group.enemy.baseDamage * group.state.activeAmount;
}

function isGroupDefeated(group: EnemyGroup): boolean {
  return group.state.hp.value === 0 && group.state.activeAmount === 0;
}

// #endregion

function createEnemyWaveState(): EnemyWaveState {
  return {
    queue: [],
    currentWave: null,
    currentWaveIndex: -1,
    attackTimerThresholdMs: 0,
    paused: false,
  };
}

function buildEnemyWave(
  waveId: EnemyWaveId,
  { cache, state }: EnemyWaveContext,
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
        state.queue.push(draft.wave);
        draft = { status: 'enqueued' };
        cache.invalidate();
      }
    },
  };

  return builder;
}

function buildEnemyWaveStateSnapshot(state: EnemyWaveState): EnemyWaveStateSnapshot {
  const getGroupsSnapshot = (groups: EnemyGroup[]): EnemyGroupSnapshot[] => {
    return groups.map((g) => ({
      ...g,
      state: { ...g.state, hp: g.state.hp.getSnapshot() },
    }));
  };

  // Skip currentWave
  const queueIndex = Math.max(state.currentWaveIndex + 1, 1);

  return {
    currentWave: state.currentWave
      ? {
          id: state.currentWave.id,
          groups: getGroupsSnapshot(state.currentWave.groups),
        }
      : null,
    queue: state.queue.slice(queueIndex).map((w) => ({
      ...w,
      groups: getGroupsSnapshot(w.groups),
    })),
  };
}

function getEnemyWaveStateSnapshot({
  cache,
  state,
}: EnemyWaveContext): EnemyWaveStateSnapshot {
  if (cache.snapshot !== null) {
    return cache.snapshot;
  }

  cache.snapshot = buildEnemyWaveStateSnapshot(state);
  return cache.snapshot;
}

function getRemainingEnemiesCount({ state }: EnemyWaveContext) {
  let enemiesLeft = 0;

  for (const node of state.queue) {
    for (const group of node.groups) {
      enemiesLeft += group.state.activeAmount;
    }
  }

  for (const group of state.currentWave?.groups ?? []) {
    enemiesLeft += group.state.activeAmount;
  }

  return enemiesLeft;
}

function dequeueNextWave(state: EnemyWaveState, cache: EnemyWaveSnapshotCache): void {
  const nextWaveIndex = Math.min(state.currentWaveIndex + 1, state.queue.length);
  const nextWave = state.queue.at(nextWaveIndex);
  if (!nextWave) return;

  state.currentWave = nextWave;
  state.currentWaveIndex = nextWaveIndex;
  cache.invalidate();
}

function clearCurrentWave(state: EnemyWaveState, cache: EnemyWaveSnapshotCache): void {
  if (state.currentWave === null) return;

  state.currentWave = null;
  cache.invalidate();
}

function getGroupFromManifest(
  state: EnemyWaveState,
  manifest: ResolvedDamageManifest,
): { group: EnemyGroup; waveId: EnemyWaveId } | null {
  const groupId = manifest.to.side === 'enemy' ? manifest.to.groupId : null;
  if (!groupId) return null;

  if (!state.currentWave) return null;

  const group = state.currentWave.groups.find((g) => g.id === groupId);
  if (!group) return null;

  const waveId = state.currentWave.id;
  return { group, waveId };
}

function resetWaveAttackTimer(wave: EnemyWave, { cache }: EnemyWaveContext): void {
  for (const group of wave.groups) {
    group.state.attackTimerMs = 0;
  }
  cache.invalidate();
}

function step(dtMs: number, { cache, state }: EnemyWaveContext): EnemyWaveStepResult {
  if (state.paused) {
    if (!state.currentWave) return { manifests: [] };
    resetWaveAttackTimer(state.currentWave, { cache, state });
    return { manifests: [] };
  }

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
    group.state.attackTimerMs += dtMs;
    let outgoingDamage = 0;

    while (group.state.attackTimerMs >= group.enemy.attackFrequencyMs) {
      group.state.attackTimerMs -= group.enemy.attackFrequencyMs;
      outgoingDamage += computeOutgoingDamage(group);
    }

    if (outgoingDamage > 0) {
      manifests.push({
        from: { side: 'enemy', groupId: group.id, waveId: state.currentWave.id },
        to: { side: 'player' },
        amount: outgoingDamage,
        kind: 'attack',
      });
    }
  }

  if (!hasAliveEnemies) {
    clearCurrentWave(state, cache);
  } else {
    state.attackTimerThresholdMs += dtMs;

    if (state.attackTimerThresholdMs >= 100) {
      state.attackTimerThresholdMs = 0;
      cache.invalidate();
    }
  }

  return { manifests };
}

function applyIncomingDamageToCurrentWave(
  manifests: ResolvedDamageManifest[],
  { cache, state }: EnemyWaveContext,
): EnemyWaveCombatEvent[] {
  if (manifests.length === 0) return [];

  const combatEvents: EnemyWaveCombatEvent[] = [];

  for (const manifest of manifests) {
    if (shouldIgnoreManifest(manifest)) continue;
    if (manifest.resolvedAmount <= 0) continue;

    const groupData = getGroupFromManifest(state, manifest);
    if (!groupData) continue;
    const { group, waveId } = groupData;

    if (isGroupDefeated(group)) continue;

    const hpDt = group.state.hp.sub(manifest.resolvedAmount);
    const absoluteHpDt = Math.abs(hpDt);
    const overkill = manifest.resolvedAmount - absoluteHpDt;
    const prevActiveAmount = group.state.activeAmount;
    const nextActiveAmount = computeGroupActiveAmount(
      group.state.hp.value,
      group.enemy.baseHp,
      group.amount,
    );
    const unitsKilled = prevActiveAmount - nextActiveAmount;

    group.state.activeAmount = nextActiveAmount;

    combatEvents.push({
      kind: 'enemy-group-damaged',
      hpDelta: absoluteHpDt,
      groupId: group.id,
      waveId,
      unitsKilled,
      overkill,
      manifestId: manifest.id,
    });

    if (isGroupDefeated(group)) {
      combatEvents.push({
        kind: 'group-defeated',
        groupId: group.id,
        waveId,
      });
    }
  }

  if (combatEvents.length > 0) {
    cache.invalidate();
  }

  return combatEvents;
}

function applyEffects(
  effects: EnemyWaveCombatEffect[],
  { state, cache }: EnemyWaveContext,
): void {
  let changed = false;

  for (const effect of effects) {
    switch (effect.kind) {
      case 'pause': {
        if (state.paused) break;
        state.paused = true;
        changed = true;
        break;
      }
      case 'resume': {
        if (!state.paused) continue;
        state.paused = false;
        changed = true;
        break;
      }
      case 'thorns': {
        applyIncomingDamageToCurrentWave([effect.resolvedManifest], { cache, state });
      }
    }
  }

  if (changed) cache.invalidate();
}

export function createEnemyWaveController(): EnemyWaveController {
  const state = createEnemyWaveState();
  const cache: EnemyWaveSnapshotCache = createSnapshotCache();

  const ctx: EnemyWaveContext = {
    state,
    cache,
  };

  return {
    buildEnemyWave: (waveId) => buildEnemyWave(waveId, ctx),
    getEnemyWaveStateSnapshot: () => getEnemyWaveStateSnapshot(ctx),
    getRemainingEnemiesCount: () => getRemainingEnemiesCount(ctx),
    step: (dtMs) => step(dtMs, ctx),
    applyIncomingDamageToCurrentWave: (manifests) =>
      applyIncomingDamageToCurrentWave(manifests, ctx),
    applyEffects: (effects) => applyEffects(effects, ctx),
  };
}
