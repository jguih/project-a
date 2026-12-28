import { beforeEach, describe, expect, it } from 'vitest';
import { ZONES, type ZoneId } from './areas/zone';
import type { ResolvedDamageManifest } from './common/damage-manifest.types';
import { createEnemyWaveController } from './enemy-wave';
import { buildEnemyGroupFromDefinition } from './enemy-wave-factory';
import type { EnemyGroupDefinition, EnemyWaveBuilderArgs } from './enemy-wave.types';
import type { Enemy } from './entity/enemy';
import { loadZoneEnemies } from './orchestration/zone-enemies-loader';

const zombie: Enemy = {
  accronym: 'ZMB',
  baseDamage: 10,
  baseHp: 10,
  attackFrequencyMs: 1000,
};

const skeleton: Enemy = {
  accronym: 'SKL',
  baseDamage: 15,
  baseHp: 8,
  attackFrequencyMs: 1200,
};

const zoneId: ZoneId = 'zone1';
const enemyWaveBuilderArgs: EnemyWaveBuilderArgs = {
  zoneId,
  zoneName: ZONES[zoneId].name,
};

function enemyGroupDefinitionBuilder() {
  let waveIndex = 0;
  let groupIndex = 0;

  const builder = {
    get waveId() {
      return `z[${zoneId}]:i[${waveIndex}]`;
    },
    build(definition: EnemyGroupDefinition) {
      const group = buildEnemyGroupFromDefinition(
        definition,
        zoneId,
        waveIndex,
        groupIndex,
      );
      groupIndex++;
      return group;
    },
    nextWave() {
      waveIndex++;
      groupIndex = 0;
      return builder;
    },
    resetIndex() {
      groupIndex = 0;
      waveIndex = 0;
    },
  };

  return builder;
}
let groupBuilder = enemyGroupDefinitionBuilder();

let resolvedManifestSeq = 0;
function createEnemyDamageManifest(
  groupId: string,
  waveId: string,
  resolvedAmount: number,
): ResolvedDamageManifest {
  return {
    id: `dmg:${resolvedManifestSeq++}`,
    from: { side: 'player' },
    to: { side: 'enemy', groupId, waveId },
    amount: resolvedAmount,
    resolvedAmount,
    kind: 'attack',
  } as ResolvedDamageManifest;
}

beforeEach(() => {
  groupBuilder.resetIndex();
});

describe('EnemyWaveController - Controller Instanciation', () => {
  it('isolates controller state across independent controller instances', () => {
    // Arrange
    const controllerA = createEnemyWaveController();
    const controllerB = createEnemyWaveController();

    // Act
    controllerA
      .buildEnemyWave('wv1', enemyWaveBuilderArgs)
      .group(groupBuilder.build({ amount: 5, enemy: zombie }))
      .enqueue();

    // Assert
    expect(controllerA.getEnemyWaveStateSnapshot().nextWaves).toHaveLength(1);
    expect(controllerB.getEnemyWaveStateSnapshot().nextWaves).toHaveLength(0);
  });
});

describe('EnemyWaveController - Enemy Wave Building', () => {
  it('builds and enqueues an enemy wave', () => {
    // Arrange
    const enemyWaveController = createEnemyWaveController();

    // Act
    loadZoneEnemies(zoneId, {
      enemyWaveController: enemyWaveController,
    });
    const snapshot = enemyWaveController.getEnemyWaveStateSnapshot();

    // Assert
    expect(snapshot.nextWaves).toHaveLength(ZONES[zoneId].enemies.length);
  });

  it('preserves FIFO order across multiple waves', () => {
    // Arrange
    const enemyWaveController = createEnemyWaveController();
    const wave1Id = groupBuilder.waveId;
    const wave1Group = groupBuilder.build({ amount: 3, enemy: zombie });
    const wave2Id = groupBuilder.nextWave().waveId;
    const wave2Group = groupBuilder.build({ amount: 2, enemy: skeleton });
    const wave3Id = groupBuilder.nextWave().waveId;
    const wave3Group = groupBuilder.build({ amount: 1, enemy: zombie });

    // Act
    enemyWaveController
      .buildEnemyWave(wave1Id, enemyWaveBuilderArgs)
      .group(wave1Group)
      .enqueue();
    enemyWaveController
      .buildEnemyWave(wave2Id, enemyWaveBuilderArgs)
      .group(wave2Group)
      .enqueue();
    enemyWaveController
      .buildEnemyWave(wave3Id, enemyWaveBuilderArgs)
      .group(wave3Group)
      .enqueue();
    const { nextWaves: waveList } = enemyWaveController.getEnemyWaveStateSnapshot();

    // Assert
    expect(waveList).toHaveLength(3);
    expect(waveList.map((w) => w.id)).toEqual([wave1Id, wave2Id, wave3Id]);
    expect(waveList.map((w) => w.groups.map((g) => g.amount)).flat()).toEqual([
      3, 2, 1,
    ]);
    expect(waveList.map((w) => w.groups.map((g) => g.enemy)).flat()).toEqual([
      zombie,
      skeleton,
      zombie,
    ]);
  });

  it('keeps independent wave loads isolated from one another', () => {
    // Arrange
    const enemyWaveController = createEnemyWaveController();
    const g1Id = groupBuilder.waveId;
    const g1 = groupBuilder.build({ amount: 4, enemy: zombie });
    const g2Id = groupBuilder.nextWave().waveId;
    const g2 = groupBuilder.build({ amount: 6, enemy: skeleton });

    // Act
    enemyWaveController.buildEnemyWave(g2Id, enemyWaveBuilderArgs).group(g2).enqueue();
    enemyWaveController.buildEnemyWave(g1Id, enemyWaveBuilderArgs).group(g1).enqueue();
    const { nextWaves: waveList } = enemyWaveController.getEnemyWaveStateSnapshot();

    // Assert
    expect(waveList[0]?.groups.map((g) => g.enemy)).toEqual([skeleton]);
    expect(waveList[0]?.groups.map((g) => g.amount)).toEqual([6]);
    expect(waveList[1]?.groups.map((g) => g.enemy)).toEqual([zombie]);
    expect(waveList[1]?.groups.map((g) => g.amount)).toEqual([4]);
  });

  it('chains .group() calls and enqueues a wave with the provided waveId', () => {
    // Arrange
    const controller = createEnemyWaveController();
    const g1 = groupBuilder.build({ amount: 3, enemy: zombie });
    const g2 = groupBuilder.build({ amount: 5, enemy: skeleton });

    // Act
    controller
      .buildEnemyWave('wave-1', enemyWaveBuilderArgs)
      .group(g1)
      .group(g2)
      .enqueue();
    const [wave] = controller.getEnemyWaveStateSnapshot().nextWaves;

    // Assert
    expect(wave?.id).toBe('wave-1');
    expect(wave?.groups).toEqual(
      [g1, g2].map((g) => ({
        id: g.id,
        amount: g.amount,
        enemy: g.enemy,
        state: {
          activeAmount: g.state.activeAmount,
          attackTimerMs: g.state.attackTimerMs,
          hp: g.state.hp.getSnapshot(),
        },
      })),
    );
  });

  it('ignores subsequent .group() and .enqueue() calls after enqueueing', () => {
    // Arrange
    const controller = createEnemyWaveController();
    const firstGroup = groupBuilder.build({ amount: 1, enemy: zombie });
    const secondGroup = groupBuilder.build({ amount: 5, enemy: skeleton });
    const builder = controller
      .buildEnemyWave('wave-1', enemyWaveBuilderArgs)
      .group(firstGroup);

    // Act
    builder.enqueue();
    builder.group(secondGroup).enqueue();
    const { nextWaves: waveList } = controller.getEnemyWaveStateSnapshot();

    // Assert
    expect(waveList).toHaveLength(1);
    expect(waveList[0]?.groups.map((g) => g.id)).toEqual([firstGroup.id]);
  });
});

describe('EnemyWaveController - getEnemyWaveStateSnapshot', () => {
  it('starts with an empty waveList snapshot', () => {
    // Arrange
    const controller = createEnemyWaveController();

    // Act
    const snapshot = controller.getEnemyWaveStateSnapshot();

    // Assert
    expect(snapshot.nextWaves).toEqual([]);
  });

  it('starts with currentWave as null', () => {
    // Arrange
    const controller = createEnemyWaveController();

    // Act
    const snapshot = controller.getEnemyWaveStateSnapshot();

    // Assert
    expect(snapshot.currentWave).toBeNull();
  });

  it('returns a snapshot that does not reflect later enqueues', () => {
    // Arrange
    const enemyWaveController = createEnemyWaveController();
    const firstWaveId = groupBuilder.waveId;
    enemyWaveController
      .buildEnemyWave(firstWaveId, enemyWaveBuilderArgs)
      .group(groupBuilder.build({ amount: 2, enemy: zombie }))
      .enqueue();

    // Act
    const firstSnapshot = enemyWaveController.getEnemyWaveStateSnapshot();
    const secondWaveId = groupBuilder.nextWave().waveId;
    enemyWaveController
      .buildEnemyWave(secondWaveId, enemyWaveBuilderArgs)
      .group(groupBuilder.build({ amount: 3, enemy: skeleton }))
      .enqueue();
    const secondSnapshot = enemyWaveController.getEnemyWaveStateSnapshot();

    // Assert
    expect(firstSnapshot.nextWaves.map((w) => w.id)).toEqual([firstWaveId]);
    expect(secondSnapshot.nextWaves.map((w) => w.id)).toEqual([
      firstWaveId,
      secondWaveId,
    ]);
  });

  it('isolates currentWave snapshots from later damage and external mutation', () => {
    // Arrange
    const controller = createEnemyWaveController();
    controller
      .buildEnemyWave('wv1', enemyWaveBuilderArgs)
      .group(groupBuilder.build({ amount: 2, enemy: zombie }))
      .enqueue();
    controller.step(0);
    const firstSnapshot = controller.getEnemyWaveStateSnapshot();
    const waveId = firstSnapshot.currentWave!.id;
    const groupId = firstSnapshot.currentWave!.groups[0]!.id;

    // Act
    firstSnapshot.currentWave!.groups[0]!.state.hp = {
      ...firstSnapshot.currentWave!.groups[0]!.state.hp,
      value: 999,
    };
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(groupId, waveId, 10),
    ]);
    const secondSnapshot = controller.getEnemyWaveStateSnapshot();

    // Assert
    expect(secondSnapshot.currentWave!.groups[0]!.state.hp.value).toBe(10);
    expect(secondSnapshot.currentWave!.groups[0]!.state.activeAmount).toBe(1);
    expect(firstSnapshot.currentWave!.groups[0]!.state.activeAmount).toBe(2);
  });
});

describe('EnemyWaveController - getRemainingEnemiesCount', () => {
  it('returns 0 when both waveList and currentWave are empty', () => {
    // Arrange
    const controller = createEnemyWaveController();

    // Act & Assert
    expect(controller.getRemainingEnemiesCount()).toBe(0);
  });

  it('sums activeAmount across both currentWave and pending waves and drops only on kills', () => {
    // Arrange
    const controller = createEnemyWaveController();
    const firstWaveId = groupBuilder.waveId;
    controller
      .buildEnemyWave(firstWaveId, enemyWaveBuilderArgs)
      .group(groupBuilder.build({ amount: 2, enemy: zombie }))
      .group(groupBuilder.build({ amount: 1, enemy: skeleton }))
      .enqueue();
    const secondWaveId = groupBuilder.nextWave().waveId;
    controller
      .buildEnemyWave(secondWaveId, enemyWaveBuilderArgs)
      .group(groupBuilder.build({ amount: 4, enemy: zombie }))
      .enqueue();

    // Act / Assert - all pending (3 + 4)
    expect(controller.getRemainingEnemiesCount()).toBe(7);

    // Act / Assert - wave 1 active in currentWave (still 3 active + 4 pending)
    controller.step(0);
    expect(controller.getRemainingEnemiesCount()).toBe(7);

    const beforeNonLethal = controller.getEnemyWaveStateSnapshot();
    const [zombieGroup, skeletonGroup] = beforeNonLethal.currentWave!.groups;

    // Act / Assert - non-lethal wound (hp 20 -> 15, still 2 active)
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(zombieGroup!.id, firstWaveId, 5),
    ]);
    expect(controller.getRemainingEnemiesCount()).toBe(7);

    // Act / Assert - kills 1 zombie (hp 15 -> 9, 1 active)
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(zombieGroup!.id, firstWaveId, 6),
    ]);
    expect(controller.getRemainingEnemiesCount()).toBe(6);

    // Act / Assert - wipes wave 1 before clear step
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(zombieGroup!.id, firstWaveId, 9),
      createEnemyDamageManifest(skeletonGroup!.id, firstWaveId, 8),
    ]);
    expect(controller.getRemainingEnemiesCount()).toBe(4);
    expect(
      controller
        .getEnemyWaveStateSnapshot()
        .currentWave?.groups.reduce((prev, g) => prev + g.state.activeAmount, 0),
      'Current wave should have no active enemies',
    ).toBe(0);

    // Act / Assert - clears wave 1, activates wave 2, wipes wave 2
    controller.step(0); // Clear first wave
    expect(controller.getRemainingEnemiesCount()).toBe(4);
    controller.step(0); // Activate next wave
    const afterClearFirstWave = controller.getEnemyWaveStateSnapshot();
    const wave2GroupId = afterClearFirstWave.currentWave!.groups[0]!.id;
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(wave2GroupId, secondWaveId, 40),
    ]);
    expect(controller.getRemainingEnemiesCount()).toBe(0);
  });
});
