import { beforeEach, describe, expect, it } from 'vitest';
import { createEnemyWaveController } from './enemy-wave';
import type { Enemy, EnemyGroup, EnemyGroupDefinition } from './enemy-wave.types';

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

let groupIndex = 0;

function buildGroupFromDefinition(definition: EnemyGroupDefinition): EnemyGroup {
  groupIndex++;
  return {
    ...definition,
    activeAmount: definition.amount,
    attackTimerMs: 0,
    id: `:i${groupIndex}`,
  };
}

describe('EnemyWaveController', () => {
  beforeEach(() => {
    groupIndex = 0;
  });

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
    const controller = createEnemyWaveController();

    // Act
    controller
      .buildEnemyWave('')
      .group(buildGroupFromDefinition({ amount: 10, enemy: zombie }))
      .group(buildGroupFromDefinition({ amount: 5, enemy: zombie }))
      .enqueue();
    const snapshot = controller.getEnemyWaveStateSnapshot();

    // Assert
    expect(snapshot.queue.size).toBe(1);
    expect(snapshot.queue.isEmpty).toBe(false);
  });

  it('preserves FIFO order and head/tail snapshot flags across multiple waves', () => {
    // Arrange
    const controller = createEnemyWaveController();
    const wave1Group = buildGroupFromDefinition({ amount: 3, enemy: zombie });
    const wave2Group = buildGroupFromDefinition({ amount: 2, enemy: skeleton });
    const wave3Group = buildGroupFromDefinition({ amount: 1, enemy: zombie });

    // Act
    controller.buildEnemyWave('wv1').group(wave1Group).enqueue();
    controller.buildEnemyWave('wv2').group(wave2Group).enqueue();
    controller.buildEnemyWave('wv3').group(wave3Group).enqueue();
    const { nodes, size } = controller.getEnemyWaveStateSnapshot().queue;

    // Assert
    expect(size).toBe(3);
    expect(nodes.map((n) => n.index)).toEqual([0, 1, 2]);
    expect(nodes.map((n) => n.isHead)).toEqual([true, false, false]);
    expect(nodes.map((n) => n.isTail)).toEqual([false, false, true]);
    expect(nodes.map((n) => n.hasNext)).toEqual([true, true, false]);
    expect(nodes[0]?.data.groups.includes(wave1Group)).toBe(true);
    expect(nodes[1]?.data.groups.includes(wave2Group)).toBe(true);
    expect(nodes[2]?.data.groups.includes(wave3Group)).toBe(true);
  });

  it('assigns unique node IDs across enqueued waves', () => {
    // Arrange
    const controller = createEnemyWaveController();

    // Act
    controller
      .buildEnemyWave('wv1')
      .group(buildGroupFromDefinition({ amount: 1, enemy: zombie }))
      .enqueue();
    controller
      .buildEnemyWave('wv2')
      .group(buildGroupFromDefinition({ amount: 2, enemy: zombie }))
      .enqueue();
    const ids = controller.getEnemyWaveStateSnapshot().queue.nodes.map((n) => n.id);

    // Assert
    expect(ids.length).toBe(2);
    expect(new Set(ids).size).toBe(2);
  });

  it('keeps independent wave builders isolated from one another', () => {
    // Arrange
    const controller = createEnemyWaveController();
    const g1 = buildGroupFromDefinition({ amount: 4, enemy: zombie });
    const g2 = buildGroupFromDefinition({ amount: 6, enemy: skeleton });

    // Act
    const builderA = controller.buildEnemyWave('wvA').group(g1);
    const builderB = controller.buildEnemyWave('wvB').group(g2);
    builderB.enqueue();
    builderA.enqueue();
    const nodes = controller.getEnemyWaveStateSnapshot().queue.nodes;

    // Assert
    expect(nodes[0]?.data.groups.includes(g2)).toBe(true);
    expect(nodes[0]?.data.groups.includes(g1)).toBe(false);
    expect(nodes[1]?.data.groups.includes(g1)).toBe(true);
    expect(nodes[1]?.data.groups.includes(g2)).toBe(false);
  });

  it('isolates controller state across independent controller instances', () => {
    // Arrange
    const controllerA = createEnemyWaveController();
    const controllerB = createEnemyWaveController();

    // Act
    controllerA
      .buildEnemyWave('wv1')
      .group(buildGroupFromDefinition({ amount: 5, enemy: zombie }))
      .enqueue();

    // Assert
    expect(controllerA.getEnemyWaveStateSnapshot().queue.size).toBe(1);
    expect(controllerB.getEnemyWaveStateSnapshot().queue.size).toBe(0);
    expect(controllerB.getEnemyWaveStateSnapshot().queue.isEmpty).toBe(true);
  });

  it('returns a snapshot that does not reflect later enqueues', () => {
    // Arrange
    const controller = createEnemyWaveController();
    controller
      .buildEnemyWave('wv1')
      .group(buildGroupFromDefinition({ amount: 2, enemy: zombie }))
      .enqueue();

    // Act
    const firstSnapshot = controller.getEnemyWaveStateSnapshot();
    controller
      .buildEnemyWave('wv2')
      .group(buildGroupFromDefinition({ amount: 3, enemy: skeleton }))
      .enqueue();
    const secondSnapshot = controller.getEnemyWaveStateSnapshot();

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
    const controller = createEnemyWaveController();

    // Act
    controller
      .buildEnemyWave('wv1')
      .group(buildGroupFromDefinition({ amount: 1, enemy: zombie }))
      .enqueue();
    const [onlyNode] = controller.getEnemyWaveStateSnapshot().queue.nodes;

    // Assert
    expect(onlyNode?.index).toBe(0);
    expect(onlyNode?.isHead).toBe(true);
    expect(onlyNode?.isTail).toBe(true);
    expect(onlyNode?.hasNext).toBe(false);
  });
});
