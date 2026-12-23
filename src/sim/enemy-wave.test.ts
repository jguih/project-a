import { describe, expect, it } from 'vitest';
import type { Zone, ZoneRegistry } from './areas/zone-region.types';
import { createEnemyWaveController } from './enemy-wave';
import { buildEnemyGroupFromDefinition } from './enemy-wave-factory';
import type { Enemy } from './entity/enemy';
import { loadEnemyWave, loadZoneEnemies } from './orchestration/zone-enemies-loader';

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

const zoneId = 'testZone1';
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

describe('EnemyWaveController - Controller Instanciation', () => {
  it('isolates controller state across independent controller instances', () => {
    // Arrange
    const controllerA = createEnemyWaveController();
    const controllerB = createEnemyWaveController();

    // Act
    loadEnemyWave(zoneId, [{ amount: 5, enemy: zombie }], {
      enemyWaveController: controllerA,
    });

    // Assert
    expect(controllerA.getEnemyWaveStateSnapshot().queue.size).toBe(1);
    expect(controllerB.getEnemyWaveStateSnapshot().queue.size).toBe(0);
    expect(controllerB.getEnemyWaveStateSnapshot().queue.isEmpty).toBe(true);
  });
});

describe('EnemyWaveController - Enemy Wave Building', () => {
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
    const wave1Groups = [{ amount: 3, enemy: zombie }];
    const wave2Groups = [{ amount: 2, enemy: skeleton }];
    const wave3Groups = [{ amount: 1, enemy: zombie }];

    // Act
    loadEnemyWave(zoneId, wave1Groups, { enemyWaveController });
    loadEnemyWave(zoneId, wave2Groups, { enemyWaveController });
    loadEnemyWave(zoneId, wave3Groups, { enemyWaveController });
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
    loadEnemyWave(zoneId, [{ amount: 1, enemy: zombie }], { enemyWaveController });
    loadEnemyWave(zoneId, [{ amount: 2, enemy: zombie }], { enemyWaveController });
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
    const g1 = [{ amount: 4, enemy: zombie }];
    const g2 = [{ amount: 6, enemy: skeleton }];

    // Act
    loadEnemyWave(zoneId, g2, { enemyWaveController });
    loadEnemyWave(zoneId, g1, { enemyWaveController });
    const nodes = enemyWaveController.getEnemyWaveStateSnapshot().queue.nodes;

    // Assert
    expect(nodes[0]?.data.groups.map((g) => g.enemy)).toEqual([skeleton]);
    expect(nodes[0]?.data.groups.map((g) => g.amount)).toEqual([6]);
    expect(nodes[1]?.data.groups.map((g) => g.enemy)).toEqual([zombie]);
    expect(nodes[1]?.data.groups.map((g) => g.amount)).toEqual([4]);
  });

  it('returns a snapshot that does not reflect later enqueues', () => {
    // Arrange
    const enemyWaveController = createEnemyWaveController();
    loadEnemyWave(zoneId, [{ amount: 2, enemy: zombie }], { enemyWaveController });

    // Act
    const firstSnapshot = enemyWaveController.getEnemyWaveStateSnapshot();
    loadEnemyWave(zoneId, [{ amount: 3, enemy: skeleton }], { enemyWaveController });
    const secondSnapshot = enemyWaveController.getEnemyWaveStateSnapshot();

    // Assert
    expect(firstSnapshot.queue.size).toBe(1);
    expect(firstSnapshot.queue.nodes[0]?.isTail).toBe(true);
    expect(firstSnapshot.queue.nodes[0]?.hasNext).toBe(false);

    expect(secondSnapshot.queue.size).toBe(2);
    expect(secondSnapshot.queue.nodes[0]?.isTail).toBe(false);
    expect(secondSnapshot.queue.nodes[0]?.hasNext).toBe(true);
  });

  it('handles a single-wave queue where head and tail are the same node', () => {
    // Arrange
    const enemyWaveController = createEnemyWaveController();

    // Act
    loadEnemyWave(zoneId, [{ amount: 1, enemy: zombie }], { enemyWaveController });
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
    const g1 = buildEnemyGroupFromDefinition(
      { amount: 3, enemy: zombie },
      zoneId,
      0,
      0,
    );
    const g2 = buildEnemyGroupFromDefinition(
      { amount: 5, enemy: skeleton },
      zoneId,
      0,
      1,
    );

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
    const firstGroup = buildEnemyGroupFromDefinition(
      { amount: 1, enemy: zombie },
      zoneId,
      0,
      0,
    );
    const secondGroup = buildEnemyGroupFromDefinition(
      { amount: 5, enemy: skeleton },
      zoneId,
      0,
      1,
    );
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
