import type { ZoneId } from './areas/zone-region.types';
import type { EnemyWaveCombatEffect } from './common/combat-effects.types';
import type { EnemyWaveCombatEvent } from './common/combat-event.types';
import type {
  DamageManifest,
  ResolvedDamageManifest,
} from './common/damage-manifest.types';
import { atLeast, atMost } from './common/math';
import { createResourcePool } from './common/resource-pool';
import type {
  EnemyGroup,
  EnemyGroupSnapshot,
  EnemyWave,
  EnemyWaveBuilder,
  EnemyWaveController,
  EnemyWaveId,
  EnemyWaveState,
  EnemyWaveStateSnapshot,
  EnemyWaveStepResult,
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

function computeOutgoingDamage(group: Readonly<EnemyGroup>): number {
  return group.enemy.baseDamage * group.state.activeAmount;
}

function isGroupDefeated(group: EnemyGroup): boolean {
  return group.state.hp.value === 0 && group.state.activeAmount === 0;
}

// #endregion

function createEnemyWaveState(): EnemyWaveState {
  return {
    waveList: [],
    currentWave: null,
    currentWaveIndex: -1,
    paused: false,
  };
}

function buildEnemyWave(
  waveId: EnemyWaveId,
  zone: {
    id: ZoneId;
    name: string;
  },
  state: EnemyWaveState,
): EnemyWaveBuilder {
  let wave: EnemyWave | null = {
    groups: [],
    id: waveId,
    zoneId: zone.id,
    zoneName: zone.name,
  };

  const builder: EnemyWaveBuilder = {
    group(newGroup) {
      if (wave) wave.groups.push(newGroup);
      return builder;
    },
    enqueue() {
      if (wave && wave.groups.length > 0) {
        state.waveList.push(wave);
        wave = null;
      }
    },
  };

  return builder;
}

function getEnemyWaveStateSnapshot(state: EnemyWaveState): EnemyWaveStateSnapshot {
  const buildGroupSnapshot = (g: EnemyGroup): EnemyGroupSnapshot => {
    return {
      amount: g.amount,
      enemy: g.enemy,
      id: g.id,
      state: {
        activeAmount: g.state.activeAmount,
        attackTimerMs: g.state.attackTimerMs,
        hp: g.state.hp.getSnapshot(),
      },
    };
  };

  const nextWaveStartIndex = Math.max(state.currentWaveIndex + 1, 0);

  return {
    currentWave: state.currentWave
      ? {
          id: state.currentWave.id,
          groups: state.currentWave.groups.map(buildGroupSnapshot),
          zoneId: state.currentWave.zoneId,
          zoneName: state.currentWave.zoneName,
        }
      : null,
    nextWaves: state.waveList.slice(nextWaveStartIndex).map((w) => ({
      id: w.id,
      zoneId: w.zoneId,
      zoneName: w.zoneName,
      groups: w.groups.map(buildGroupSnapshot),
    })),
  };
}

function getRemainingEnemiesCount(state: EnemyWaveState) {
  let enemiesLeft = 0;

  for (const wave of state.waveList.slice(Math.max(state.currentWaveIndex + 1, 0))) {
    for (const group of wave.groups) {
      enemiesLeft += group.state.activeAmount;
    }
  }

  for (const group of state.currentWave?.groups ?? []) {
    enemiesLeft += group.state.activeAmount;
  }

  return enemiesLeft;
}

function cloneWave(w: EnemyWave): EnemyWave {
  const cloneGroup = (g: EnemyGroup): EnemyGroup => {
    return {
      ...g,
      state: {
        ...g.state,
        hp: createResourcePool({
          init: { value: g.state.hp.value, maxValue: g.state.hp.maxValue },
        }),
      },
    };
  };

  return {
    ...w,
    groups: w.groups.map(cloneGroup),
  };
}

function step(dtMs: number, state: EnemyWaveState): EnemyWaveStepResult {
  if (state.paused) {
    if (state.currentWave) {
      for (const group of state.currentWave.groups) {
        group.state.attackTimerMs = 0;
      }
    }
    return { manifests: [] };
  }

  if (state.currentWave === null) {
    const nextWaveIndex = Math.min(state.currentWaveIndex + 1, state.waveList.length);
    const nextWave = state.waveList.at(nextWaveIndex);
    if (nextWave) {
      state.currentWave = cloneWave(nextWave);
      state.currentWaveIndex = nextWaveIndex;
    }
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
    state.currentWave = null;
  }

  return { manifests };
}

function applyIncomingDamageToCurrentWave(
  manifests: ResolvedDamageManifest[],
  state: EnemyWaveState,
): EnemyWaveCombatEvent[] {
  const currentWave = state.currentWave;
  if (manifests.length === 0 || !currentWave) return [];

  const combatEvents: EnemyWaveCombatEvent[] = [];

  for (const manifest of manifests) {
    if (manifest.to.side !== 'enemy') continue;
    if (manifest.resolvedAmount <= 0) continue;

    const groupId = manifest.to.groupId;
    if (!groupId) continue;

    const group = currentWave.groups.find((g) => g.id === groupId);
    if (!group || isGroupDefeated(group)) continue;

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
      waveId: currentWave.id,
      unitsKilled,
      overkill,
      manifestId: manifest.id,
    });

    if (isGroupDefeated(group)) {
      combatEvents.push({
        kind: 'group-defeated',
        groupId: group.id,
        waveId: currentWave.id,
      });
    }
  }

  return combatEvents;
}

function applyEffects(effects: EnemyWaveCombatEffect[], state: EnemyWaveState): void {
  for (const effect of effects) {
    switch (effect.kind) {
      case 'pause': {
        if (state.paused) break;
        state.paused = true;
        break;
      }
      case 'resume': {
        if (!state.paused) break;
        state.paused = false;
        break;
      }
      case 'thorns': {
        applyIncomingDamageToCurrentWave([effect.resolvedManifest], state);
        break;
      }
      case 'retreat-waves': {
        const nextWaveIndex = Math.max(state.currentWaveIndex - effect.count, 0);
        const nextWave = state.waveList.at(nextWaveIndex);
        if (!nextWave) break;
        state.currentWave = cloneWave(nextWave);
        state.currentWaveIndex = nextWaveIndex;
        break;
      }
    }
  }
}

export function createEnemyWaveController(): EnemyWaveController {
  const state = createEnemyWaveState();

  return {
    buildEnemyWave: (waveId, zone) => buildEnemyWave(waveId, zone, state),
    getEnemyWaveStateSnapshot: () => getEnemyWaveStateSnapshot(state),
    getRemainingEnemiesCount: () => getRemainingEnemiesCount(state),
    step: (dtMs) => step(dtMs, state),
    applyIncomingDamageToCurrentWave: (manifests) =>
      applyIncomingDamageToCurrentWave(manifests, state),
    applyEffects: (effects) => applyEffects(effects, state),
  };
}
