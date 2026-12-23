import { beforeEach, describe, expect, it } from 'vitest';
import type { Zone, ZoneId, ZoneRegistry } from './areas/zone-region.types';
import type { ResolvedDamageManifest } from './common/damage-manifest.types';
import { createEnemyWaveController } from './enemy-wave';
import { buildEnemyGroupFromDefinition } from './enemy-wave-factory';
import type { EnemyGroupDefinition } from './enemy-wave.types';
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

const zoneId: ZoneId = 'testZone1';

const TEST_ZONE = {
  id: zoneId,
  regionId: 'region1',
  enemies: [
    { amount: 20, enemy: zombie },
    [
      { amount: 10, enemy: zombie },
      { amount: 5, enemy: skeleton },
    ],
    [
      { amount: 15, enemy: zombie },
      { amount: 10, enemy: skeleton },
    ],
  ],
} as const satisfies Zone;

const zoneRegistry: ZoneRegistry = {
  getZone() {
    return TEST_ZONE;
  },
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
      .buildEnemyWave('wv1')
      .group(groupBuilder.build({ amount: 5, enemy: zombie }))
      .enqueue();

    // Assert
    expect(controllerA.getEnemyWaveStateSnapshot().queue.size).toBe(1);
    expect(controllerB.getEnemyWaveStateSnapshot().queue.size).toBe(0);
    expect(controllerB.getEnemyWaveStateSnapshot().queue.isEmpty).toBe(true);
  });
});

describe('EnemyWaveController - Enemy Wave Building', () => {
  it('builds and enqueues an enemy wave', () => {
    // Arrange
    const enemyWaveController = createEnemyWaveController();

    // Act
    loadZoneEnemies('testZone1', {
      enemyWaveController: enemyWaveController,
      zoneRegistry,
    });
    const snapshot = enemyWaveController.getEnemyWaveStateSnapshot();

    // Assert
    expect(snapshot.queue.size).toBe(TEST_ZONE.enemies.length);
    expect(snapshot.queue.isEmpty).toBe(false);
  });

  it('preserves FIFO order and head/tail snapshot flags across multiple waves', () => {
    // Arrange
    const enemyWaveController = createEnemyWaveController();
    const wave1Id = groupBuilder.waveId;
    const wave1Group = groupBuilder.build({ amount: 3, enemy: zombie });
    const wave2Id = groupBuilder.nextWave().waveId;
    const wave2Group = groupBuilder.build({ amount: 2, enemy: skeleton });
    const wave3Id = groupBuilder.nextWave().waveId;
    const wave3Group = groupBuilder.build({ amount: 1, enemy: zombie });

    // Act
    enemyWaveController.buildEnemyWave(wave1Id).group(wave1Group).enqueue();
    enemyWaveController.buildEnemyWave(wave2Id).group(wave2Group).enqueue();
    enemyWaveController.buildEnemyWave(wave3Id).group(wave3Group).enqueue();
    const { nodes, size } = enemyWaveController.getEnemyWaveStateSnapshot().queue;

    // Assert
    expect(size).toBe(3);
    expect(nodes.map((n) => n.index)).toEqual([0, 1, 2]);
    expect(nodes.map((n) => n.isHead)).toEqual([true, false, false]);
    expect(nodes.map((n) => n.isTail)).toEqual([false, false, true]);
    expect(nodes.map((n) => n.hasNext)).toEqual([true, true, false]);
    expect(nodes.map((n) => n.data.groups.map((g) => g.amount)).flat()).toEqual([
      3, 2, 1,
    ]);
    expect(nodes.map((n) => n.data.groups.map((g) => g.enemy)).flat()).toEqual([
      zombie,
      skeleton,
      zombie,
    ]);
  });

  it('assigns unique node IDs across enqueued waves', () => {
    // Arrange
    const enemyWaveController = createEnemyWaveController();

    // Act
    enemyWaveController
      .buildEnemyWave(groupBuilder.waveId)
      .group(groupBuilder.build({ amount: 1, enemy: zombie }))
      .enqueue();
    enemyWaveController
      .buildEnemyWave(groupBuilder.nextWave().waveId)
      .group(groupBuilder.build({ amount: 2, enemy: zombie }))
      .enqueue();
    const ids = enemyWaveController
      .getEnemyWaveStateSnapshot()
      .queue.nodes.map((n) => n.id);

    // Assert
    expect(ids.length).toBe(2);
    expect(new Set(ids).size).toBe(2);
  });

  it('keeps independent wave loads isolated from one another', () => {
    // Arrange
    const enemyWaveController = createEnemyWaveController();
    const g1Id = groupBuilder.waveId;
    const g1 = groupBuilder.build({ amount: 4, enemy: zombie });
    const g2Id = groupBuilder.nextWave().waveId;
    const g2 = groupBuilder.build({ amount: 6, enemy: skeleton });

    // Act
    enemyWaveController.buildEnemyWave(g2Id).group(g2).enqueue();
    enemyWaveController.buildEnemyWave(g1Id).group(g1).enqueue();
    const nodes = enemyWaveController.getEnemyWaveStateSnapshot().queue.nodes;

    // Assert
    expect(nodes[0]?.data.groups.map((g) => g.enemy)).toEqual([skeleton]);
    expect(nodes[0]?.data.groups.map((g) => g.amount)).toEqual([6]);
    expect(nodes[1]?.data.groups.map((g) => g.enemy)).toEqual([zombie]);
    expect(nodes[1]?.data.groups.map((g) => g.amount)).toEqual([4]);
  });

  it('handles a single-wave queue where head and tail are the same node', () => {
    // Arrange
    const enemyWaveController = createEnemyWaveController();

    // Act
    enemyWaveController
      .buildEnemyWave(groupBuilder.waveId)
      .group(groupBuilder.build({ amount: 1, enemy: zombie }))
      .enqueue();
    const [onlyNode] = enemyWaveController.getEnemyWaveStateSnapshot().queue.nodes;

    // Assert
    expect(onlyNode?.index).toBe(0);
    expect(onlyNode?.isHead).toBe(true);
    expect(onlyNode?.isTail).toBe(true);
    expect(onlyNode?.hasNext).toBe(false);
  });

  it('chains .group() calls and enqueues a wave with the provided waveId', () => {
    // Arrange
    const controller = createEnemyWaveController();
    const g1 = groupBuilder.build({ amount: 3, enemy: zombie });
    const g2 = groupBuilder.build({ amount: 5, enemy: skeleton });

    // Act
    controller.buildEnemyWave('wave-1').group(g1).group(g2).enqueue();
    const [node] = controller.getEnemyWaveStateSnapshot().queue.nodes;

    // Assert
    expect(node?.data.id).toBe('wave-1');
    expect(node?.data.groups).toEqual([g1, g2]);
  });

  it('ignores subsequent .group() and .enqueue() calls after enqueueing', () => {
    // Arrange
    const controller = createEnemyWaveController();
    const firstGroup = groupBuilder.build({ amount: 1, enemy: zombie });
    const secondGroup = groupBuilder.build({ amount: 5, enemy: skeleton });
    const builder = controller.buildEnemyWave('wave-1').group(firstGroup);

    // Act
    builder.enqueue();
    builder.group(secondGroup).enqueue();
    const { nodes, size } = controller.getEnemyWaveStateSnapshot().queue;

    // Assert
    expect(size).toBe(1);
    expect(nodes[0]?.data.groups.map((g) => g.id)).toEqual([firstGroup.id]);
  });
});

describe('EnemyWaveController - getEnemyWaveStateSnapshot', () => {
  it('starts with an empty queue snapshot', () => {
    // Arrange
    const controller = createEnemyWaveController();

    // Act
    const snapshot = controller.getEnemyWaveStateSnapshot();

    // Assert
    expect(snapshot.queue.size).toBe(0);
    expect(snapshot.queue.isEmpty).toBe(true);
    expect(snapshot.queue.nodes).toEqual([]);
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
    enemyWaveController
      .buildEnemyWave(groupBuilder.waveId)
      .group(groupBuilder.build({ amount: 2, enemy: zombie }))
      .enqueue();

    // Act
    const firstSnapshot = enemyWaveController.getEnemyWaveStateSnapshot();
    enemyWaveController
      .buildEnemyWave(groupBuilder.nextWave().waveId)
      .group(groupBuilder.build({ amount: 3, enemy: skeleton }))
      .enqueue();
    const secondSnapshot = enemyWaveController.getEnemyWaveStateSnapshot();

    // Assert
    expect(firstSnapshot.queue.size).toBe(1);
    expect(firstSnapshot.queue.nodes[0]?.isTail).toBe(true);
    expect(firstSnapshot.queue.nodes[0]?.hasNext).toBe(false);

    expect(secondSnapshot.queue.size).toBe(2);
    expect(secondSnapshot.queue.nodes[0]?.isTail).toBe(false);
    expect(secondSnapshot.queue.nodes[0]?.hasNext).toBe(true);
  });

  it('returns the cached snapshot reference when unchanged and during timer-only steps', () => {
    // Arrange
    const controller = createEnemyWaveController();
    controller
      .buildEnemyWave(groupBuilder.waveId)
      .group(groupBuilder.build({ amount: 2, enemy: zombie }))
      .enqueue();
    controller.step(0);

    // Act
    const s1 = controller.getEnemyWaveStateSnapshot();
    const s2 = controller.getEnemyWaveStateSnapshot();
    controller.step(500); // advances attackTimerMs only
    const s3 = controller.getEnemyWaveStateSnapshot();

    // Assert
    expect(s2).toBe(s1);
    expect(s3).toBe(s1);
  });

  it('keeps the cached snapshot reference on empty damage manifests and invalidates on state changes', () => {
    // Arrange
    const controller = createEnemyWaveController();
    const beforeEnqueue = controller.getEnemyWaveStateSnapshot();

    // Act / Assert - enqueue
    controller
      .buildEnemyWave(groupBuilder.waveId)
      .group(groupBuilder.build({ amount: 1, enemy: zombie }))
      .enqueue();
    const afterEnqueue = controller.getEnemyWaveStateSnapshot();
    expect(afterEnqueue).not.toBe(beforeEnqueue);

    // Act / Assert - dequeue
    controller.step(0);
    const afterDequeue = controller.getEnemyWaveStateSnapshot();
    expect(afterDequeue).not.toBe(afterEnqueue);

    // Act / Assert - empty manifests do not invalidate
    controller.applyIncomingDamageToCurrentWave([]);
    const afterEmptyManifests = controller.getEnemyWaveStateSnapshot();
    expect(afterEmptyManifests).toBe(afterDequeue);
    expect(
      afterEmptyManifests.currentWave?.groups.map((g) => g.state.activeAmount),
    ).toEqual([1]);

    // Act / Assert - damage invalidates
    const waveId = afterDequeue.currentWave!.id;
    const groupId = afterDequeue.currentWave!.groups[0]!.id;
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(groupId, waveId, 10),
    ]);
    const afterKill = controller.getEnemyWaveStateSnapshot();
    expect(afterKill).not.toBe(afterDequeue);
    expect(afterKill.currentWave?.groups.map((g) => g.state.activeAmount)).toEqual([0]);

    // Act / Assert - wave clear invalidates
    controller.step(0);
    const afterClear = controller.getEnemyWaveStateSnapshot();
    expect(afterClear).not.toBe(afterKill);
    expect(afterClear.currentWave).toBeNull();
  });

  it('isolates currentWave snapshots from later damage and external mutation', () => {
    // Arrange
    const controller = createEnemyWaveController();
    controller
      .buildEnemyWave('wv1')
      .group(groupBuilder.build({ amount: 2, enemy: zombie }))
      .enqueue();
    controller.step(0);
    const firstSnapshot = controller.getEnemyWaveStateSnapshot();
    const waveId = firstSnapshot.currentWave!.id;
    const groupId = firstSnapshot.currentWave!.groups[0]!.id;

    // Act
    firstSnapshot.currentWave!.groups[0]!.state.hp = 999;
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(groupId, waveId, 10),
    ]);
    const secondSnapshot = controller.getEnemyWaveStateSnapshot();

    // Assert
    expect(secondSnapshot.currentWave!.groups[0]!.state.hp).toBe(10);
    expect(secondSnapshot.currentWave!.groups[0]!.state.activeAmount).toBe(1);
    expect(firstSnapshot.currentWave!.groups[0]!.state.activeAmount).toBe(2);
  });
});

describe('EnemyWaveController - getRemainingEnemiesCount', () => {
  it('returns 0 when both queue and currentWave are empty', () => {
    // Arrange
    const controller = createEnemyWaveController();

    // Act & Assert
    expect(controller.getRemainingEnemiesCount()).toBe(0);
  });

  it('sums activeAmount across both currentWave and queued waves and drops only on kills', () => {
    // Arrange
    const controller = createEnemyWaveController();
    const firstWaveId = groupBuilder.waveId;
    controller
      .buildEnemyWave(firstWaveId)
      .group(groupBuilder.build({ amount: 2, enemy: zombie }))
      .group(groupBuilder.build({ amount: 1, enemy: skeleton }))
      .enqueue();
    const secondWaveId = groupBuilder.nextWave().waveId;
    controller
      .buildEnemyWave(secondWaveId)
      .group(groupBuilder.build({ amount: 4, enemy: zombie }))
      .enqueue();

    // Act / Assert - all queued (3 + 4)
    expect(controller.getRemainingEnemiesCount()).toBe(7);

    // Act / Assert - wave 1 dequeued into currentWave (still 3 active + 4 queued)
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

    // Act / Assert - clears wave 1, dequeues wave 2, wipes wave 2
    controller.step(0); // Clear first wave
    expect(controller.getRemainingEnemiesCount()).toBe(4);
    controller.step(0); // Dequeues next wave
    const afterClearFirstWave = controller.getEnemyWaveStateSnapshot();
    const wave2GroupId = afterClearFirstWave.currentWave!.groups[0]!.id;
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(wave2GroupId, secondWaveId, 40),
    ]);
    expect(controller.getRemainingEnemiesCount()).toBe(0);
  });
});
