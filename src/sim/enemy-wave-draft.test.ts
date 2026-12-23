import { describe, expect, it } from 'vitest';
import type { Zone, ZoneRegistry } from './areas/zone-region.types';
import type { ResolvedDamageManifest } from './common/damage-manifest.types';
import { createEnemyWaveController } from './enemy-wave';
import type { EnemyGroup } from './enemy-wave.types';
import type { Enemy } from './entity/enemy';
import { loadEnemyWave } from './orchestration/zone-enemies-loader';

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

function createEnemyGroup(
  id: string,
  amount: number,
  enemy: Enemy,
  stateOverrides: Partial<EnemyGroup['state']> = {},
): EnemyGroup {
  const maxHp = amount * enemy.baseHp;
  return {
    id,
    amount,
    enemy,
    state: {
      attackTimerMs: 0,
      activeAmount: amount,
      hp: maxHp,
      maxHp,
      ...stateOverrides,
    },
  };
}

// Adjust `from` / `to` / `kind` if `./common/damage-manifest.types` expects different fields.
function createEnemyDamageManifest(
  groupId: string,
  resolvedAmount: number,
): ResolvedDamageManifest {
  return {
    from: { side: 'player' },
    to: { side: 'enemy', groupId },
    amount: resolvedAmount,
    resolvedAmount,
    kind: 'attack',
  } as ResolvedDamageManifest;
}

function createPlayerDamageManifest(
  groupId: string,
  waveId: string,
  resolvedAmount: number,
): ResolvedDamageManifest {
  return {
    from: { side: 'enemy', groupId, waveId },
    to: { side: 'player' },
    amount: resolvedAmount,
    resolvedAmount,
    kind: 'attack',
  } as ResolvedDamageManifest;
}

describe('EnemyWaveController - createEnemyWaveController', () => {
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

describe('EnemyWaveController - buildEnemyWave', () => {
  // it('builds and enqueues an enemy wave', () => {
  //   // Arrange
  //   const enemyWaveController = createEnemyWaveController();

  //   // Act
  //   loadZoneEnemies('testZone1', {
  //     enemyWaveController: enemyWaveController,
  //     zoneRegistry,
  //   });
  //   const snapshot = enemyWaveController.getEnemyWaveStateSnapshot();

  //   // Assert
  //   expect(snapshot.queue.size).toBe(TEST_ZONE.enemies.length);
  //   expect(snapshot.queue.isEmpty).toBe(false);
  // });

  // it('preserves FIFO order and head/tail snapshot flags across multiple waves', () => {
  //   // Arrange
  //   const enemyWaveController = createEnemyWaveController();
  //   const wave1Groups = [{ amount: 3, enemy: zombie }];
  //   const wave2Groups = [{ amount: 2, enemy: skeleton }];
  //   const wave3Groups = [{ amount: 1, enemy: zombie }];

  //   // Act
  //   loadEnemyWave(zoneId, wave1Groups, { enemyWaveController });
  //   loadEnemyWave(zoneId, wave2Groups, { enemyWaveController });
  //   loadEnemyWave(zoneId, wave3Groups, { enemyWaveController });
  //   const { nodes, size } = enemyWaveController.getEnemyWaveStateSnapshot().queue;

  //   // Assert
  //   expect(size).toBe(3);
  //   expect(nodes.map((n) => n.index)).toEqual([0, 1, 2]);
  //   expect(nodes.map((n) => n.isHead)).toEqual([true, false, false]);
  //   expect(nodes.map((n) => n.isTail)).toEqual([false, false, true]);
  //   expect(nodes.map((n) => n.hasNext)).toEqual([true, true, false]);
  //   expect(nodes.map((n) => n.data.groups.map((g) => g.amount)).flat()).toEqual([
  //     3, 2, 1,
  //   ]);
  //   expect(nodes.map((n) => n.data.groups.map((g) => g.enemy)).flat()).toEqual([
  //     zombie,
  //     skeleton,
  //     zombie,
  //   ]);
  // });

  // it('assigns unique node IDs across enqueued waves', () => {
  //   // Arrange
  //   const enemyWaveController = createEnemyWaveController();

  //   // Act
  //   loadEnemyWave(zoneId, [{ amount: 1, enemy: zombie }], { enemyWaveController });
  //   loadEnemyWave(zoneId, [{ amount: 2, enemy: zombie }], { enemyWaveController });
  //   const ids = enemyWaveController
  //     .getEnemyWaveStateSnapshot()
  //     .queue.nodes.map((n) => n.id);

  //   // Assert
  //   expect(ids.length).toBe(2);
  //   expect(new Set(ids).size).toBe(2);
  // });

  // it('keeps independent wave loads isolated from one another', () => {
  //   // Arrange
  //   const enemyWaveController = createEnemyWaveController();
  //   const g1 = [{ amount: 4, enemy: zombie }];
  //   const g2 = [{ amount: 6, enemy: skeleton }];

  //   // Act
  //   loadEnemyWave(zoneId, g2, { enemyWaveController });
  //   loadEnemyWave(zoneId, g1, { enemyWaveController });
  //   const nodes = enemyWaveController.getEnemyWaveStateSnapshot().queue.nodes;

  //   // Assert
  //   expect(nodes[0]?.data.groups.map((g) => g.enemy)).toEqual([skeleton]);
  //   expect(nodes[0]?.data.groups.map((g) => g.amount)).toEqual([6]);
  //   expect(nodes[1]?.data.groups.map((g) => g.enemy)).toEqual([zombie]);
  //   expect(nodes[1]?.data.groups.map((g) => g.amount)).toEqual([4]);
  // });

  // it('handles a single-wave queue where head and tail are the same node', () => {
  //   // Arrange
  //   const enemyWaveController = createEnemyWaveController();

  //   // Act
  //   loadEnemyWave(zoneId, [{ amount: 1, enemy: zombie }], { enemyWaveController });
  //   const [onlyNode] = enemyWaveController.getEnemyWaveStateSnapshot().queue.nodes;

  //   // Assert
  //   expect(onlyNode?.index).toBe(0);
  //   expect(onlyNode?.isHead).toBe(true);
  //   expect(onlyNode?.isTail).toBe(true);
  //   expect(onlyNode?.hasNext).toBe(false);
  // });

  // it('chains .group() calls and enqueues a wave with the provided waveId', () => {
  //   // Arrange
  //   const controller = createEnemyWaveController();
  //   const g1 = createEnemyGroup('g1', 2, zombie);
  //   const g2 = createEnemyGroup('g2', 3, skeleton);

  //   // Act
  //   controller.buildEnemyWave('wave-1').group(g1).group(g2).enqueue();
  //   const [node] = controller.getEnemyWaveStateSnapshot().queue.nodes;

  //   // Assert
  //   expect(node?.data.id).toBe('wave-1');
  //   expect(node?.data.groups).toEqual([g1, g2]);
  // });

  // it('does not enqueue or invalidate cache for an empty wave, leaving builder reusable', () => {
  //   // Arrange
  //   const controller = createEnemyWaveController();
  //   const initialSnapshot = controller.getEnemyWaveStateSnapshot();
  //   const builder = controller.buildEnemyWave('wave-empty');

  //   // Act
  //   builder.enqueue();
  //   const afterEmptyEnqueue = controller.getEnemyWaveStateSnapshot();

  //   // Assert
  //   expect(afterEmptyEnqueue).toBe(initialSnapshot);
  //   expect(afterEmptyEnqueue.queue.size).toBe(0);

  //   // Act - still in draft status, so adding a group and enqueueing works
  //   builder.group(createEnemyGroup('g1', 1, zombie)).enqueue();
  //   const afterValidEnqueue = controller.getEnemyWaveStateSnapshot();

  //   // Assert
  //   expect(afterValidEnqueue).not.toBe(initialSnapshot);
  //   expect(afterValidEnqueue.queue.size).toBe(1);
  // });

  // it('ignores subsequent .group() and .enqueue() calls after enqueueing', () => {
  //   // Arrange
  //   const controller = createEnemyWaveController();
  //   const builder = controller
  //     .buildEnemyWave('wave-1')
  //     .group(createEnemyGroup('g1', 1, zombie));

  //   // Act
  //   builder.enqueue();
  //   builder.group(createEnemyGroup('g2', 5, skeleton)).enqueue();
  //   const { nodes, size } = controller.getEnemyWaveStateSnapshot().queue;

  //   // Assert
  //   expect(size).toBe(1);
  //   expect(nodes[0]?.data.groups.map((g) => g.id)).toEqual(['g1']);
  // });
});

// describe('EnemyWaveController - getEnemyWaveStateSnapshot', () => {
//   it('starts with an empty queue snapshot', () => {
//     // Arrange
//     const controller = createEnemyWaveController();

//     // Act
//     const snapshot = controller.getEnemyWaveStateSnapshot();

//     // Assert
//     expect(snapshot.queue.size).toBe(0);
//     expect(snapshot.queue.isEmpty).toBe(true);
//     expect(snapshot.queue.nodes).toEqual([]);
//   });

//   it('starts with currentWave as null', () => {
//     // Arrange
//     const controller = createEnemyWaveController();

//     // Act
//     const snapshot = controller.getEnemyWaveStateSnapshot();

//     // Assert
//     expect(snapshot.currentWave).toBeNull();
//   });

//   it('returns a snapshot that does not reflect later enqueues', () => {
//     // Arrange
//     const enemyWaveController = createEnemyWaveController();
//     loadEnemyWave(zoneId, [{ amount: 2, enemy: zombie }], { enemyWaveController });

//     // Act
//     const firstSnapshot = enemyWaveController.getEnemyWaveStateSnapshot();
//     loadEnemyWave(zoneId, [{ amount: 3, enemy: skeleton }], { enemyWaveController });
//     const secondSnapshot = enemyWaveController.getEnemyWaveStateSnapshot();

//     // Assert
//     expect(firstSnapshot.queue.size).toBe(1);
//     expect(firstSnapshot.queue.nodes[0]?.isTail).toBe(true);
//     expect(firstSnapshot.queue.nodes[0]?.hasNext).toBe(false);

//     expect(secondSnapshot.queue.size).toBe(2);
//     expect(secondSnapshot.queue.nodes[0]?.isTail).toBe(false);
//     expect(secondSnapshot.queue.nodes[0]?.hasNext).toBe(true);
//   });

//   it('returns the cached snapshot reference when unchanged and during timer-only steps', () => {
//     // Arrange
//     const controller = createEnemyWaveController();
//     loadEnemyWave(zoneId, [{ amount: 2, enemy: zombie }], {
//       enemyWaveController: controller,
//     });
//     controller.step(0); // dequeue wave 1

//     // Act
//     const s1 = controller.getEnemyWaveStateSnapshot();
//     const s2 = controller.getEnemyWaveStateSnapshot();
//     controller.step(500); // advances attackTimerMs only
//     const s3 = controller.getEnemyWaveStateSnapshot();

//     // Assert
//     expect(s2).toBe(s1);
//     expect(s3).toBe(s1);
//   });

//   it('keeps the cached snapshot reference on empty damage manifests and invalidates on state changes', () => {
//     // Arrange
//     const controller = createEnemyWaveController();
//     const beforeEnqueue = controller.getEnemyWaveStateSnapshot();

//     // Act / Assert - enqueue
//     loadEnemyWave(zoneId, [{ amount: 1, enemy: zombie }], {
//       enemyWaveController: controller,
//     });
//     const afterEnqueue = controller.getEnemyWaveStateSnapshot();
//     expect(afterEnqueue).not.toBe(beforeEnqueue);

//     // Act / Assert - dequeue
//     controller.step(0);
//     const afterDequeue = controller.getEnemyWaveStateSnapshot();
//     expect(afterDequeue).not.toBe(afterEnqueue);

//     // Act / Assert - empty manifests do not invalidate
//     controller.applyIncomingDamageToCurrentWave([]);
//     expect(controller.getEnemyWaveStateSnapshot()).toBe(afterDequeue);

//     // Act / Assert - damage invalidates
//     const groupId = afterDequeue.currentWave!.groups[0]!.id;
//     controller.applyIncomingDamageToCurrentWave([
//       createEnemyDamageManifest(groupId, 10),
//     ]);
//     const afterKill = controller.getEnemyWaveStateSnapshot();
//     expect(afterKill).not.toBe(afterDequeue);

//     // Act / Assert - wave clear invalidates
//     controller.step(0);
//     const afterClear = controller.getEnemyWaveStateSnapshot();
//     expect(afterClear).not.toBe(afterKill);
//     expect(afterClear.currentWave).toBeNull();
//   });

//   it('isolates currentWave snapshots from later damage and external mutation', () => {
//     // Arrange
//     const controller = createEnemyWaveController();
//     loadEnemyWave(zoneId, [{ amount: 2, enemy: zombie }], {
//       enemyWaveController: controller,
//     });
//     controller.step(0);
//     const firstSnapshot = controller.getEnemyWaveStateSnapshot();
//     const groupId = firstSnapshot.currentWave!.groups[0]!.id;

//     // Mutate returned snapshot externally
//     firstSnapshot.currentWave!.groups[0]!.state.hp = 999;

//     // Act
//     controller.applyIncomingDamageToCurrentWave([
//       createEnemyDamageManifest(groupId, 10),
//     ]);
//     const secondSnapshot = controller.getEnemyWaveStateSnapshot();

//     // Assert
//     expect(secondSnapshot.currentWave!.groups[0]!.state.hp).toBe(10);
//     expect(secondSnapshot.currentWave!.groups[0]!.state.activeAmount).toBe(1);
//     expect(firstSnapshot.currentWave!.groups[0]!.state.activeAmount).toBe(2);
//   });
// });

// describe('EnemyWaveController - getRemainingEnemiesCount', () => {
//   it('returns 0 when both queue and currentWave are empty', () => {
//     // Arrange
//     const controller = createEnemyWaveController();

//     // Act & Assert
//     expect(controller.getRemainingEnemiesCount()).toBe(0);
//   });

//   it('sums activeAmount across both currentWave and queued waves and drops only on kills', () => {
//     // Arrange
//     const controller = createEnemyWaveController();
//     loadEnemyWave(
//       zoneId,
//       [
//         { amount: 2, enemy: zombie },
//         { amount: 1, enemy: skeleton },
//       ],
//       { enemyWaveController: controller },
//     );
//     loadEnemyWave(zoneId, [{ amount: 4, enemy: zombie }], {
//       enemyWaveController: controller,
//     });

//     // Act / Assert - all queued (3 + 4)
//     expect(controller.getRemainingEnemiesCount()).toBe(7);

//     // Act / Assert - wave 1 dequeued into currentWave (still 3 active + 4 queued)
//     controller.step(0);
//     expect(controller.getRemainingEnemiesCount()).toBe(7);

//     const [zombieGroup, skeletonGroup] =
//       controller.getEnemyWaveStateSnapshot().currentWave!.groups;

//     // Act / Assert - non-lethal wound (hp 20 -> 15, still 2 active)
//     controller.applyIncomingDamageToCurrentWave([
//       createEnemyDamageManifest(zombieGroup!.id, 5),
//     ]);
//     expect(controller.getRemainingEnemiesCount()).toBe(7);

//     // Act / Assert - kills 1 zombie (hp 15 -> 9, 1 active)
//     controller.applyIncomingDamageToCurrentWave([
//       createEnemyDamageManifest(zombieGroup!.id, 6),
//     ]);
//     expect(controller.getRemainingEnemiesCount()).toBe(6);

//     // Act / Assert - wipes wave 1 before clear step
//     controller.applyIncomingDamageToCurrentWave([
//       createEnemyDamageManifest(zombieGroup!.id, 9),
//       createEnemyDamageManifest(skeletonGroup!.id, 8),
//     ]);
//     expect(controller.getRemainingEnemiesCount()).toBe(4);

//     // Act / Assert - clears wave 1, dequeues wave 2, wipes wave 2
//     controller.step(0);
//     expect(controller.getRemainingEnemiesCount()).toBe(4);
//     controller.step(0);
//     const wave2GroupId =
//       controller.getEnemyWaveStateSnapshot().currentWave!.groups[0]!.id;
//     controller.applyIncomingDamageToCurrentWave([
//       createEnemyDamageManifest(wave2GroupId, 40),
//     ]);
//     expect(controller.getRemainingEnemiesCount()).toBe(0);
//   });
// });

describe('EnemyWaveController - step', () => {
  it('returns no manifests and leaves currentWave null when queue is empty', () => {
    // Arrange
    const controller = createEnemyWaveController();

    // Act
    const result = controller.step(1000);

    // Assert
    expect(result).toEqual({ manifests: [] });
    expect(controller.getEnemyWaveStateSnapshot().currentWave).toBeNull();
  });

  it('dequeues the next wave and immediately applies dtMs on the same step', () => {
    // Arrange
    const controller = createEnemyWaveController();
    loadEnemyWave(zoneId, [{ amount: 2, enemy: zombie }], {
      enemyWaveController: controller,
    });

    // Act - exact attackFrequencyMs triggers an attack on the dequeue tick
    const result = controller.step(1000);
    const snapshot = controller.getEnemyWaveStateSnapshot();
    const wave = snapshot.currentWave!;
    const group = wave.groups[0]!;

    // Assert
    expect(snapshot.queue.size).toBe(0);
    expect(result.manifests).toEqual([
      {
        from: { side: 'enemy', groupId: group.id, waveId: wave.id },
        to: { side: 'player' },
        amount: 20,
        kind: 'attack',
      },
    ]);
  });

  it('accumulates attackTimerMs across steps and preserves leftover remainder', () => {
    // Arrange
    const controller = createEnemyWaveController();
    loadEnemyWave(zoneId, [{ amount: 2, enemy: zombie }], {
      enemyWaveController: controller,
    });

    // Act & Assert
    expect(controller.step(600).manifests).toEqual([]);
    expect(controller.step(600).manifests).toHaveLength(1); // 1200ms -> 200ms remainder
    expect(controller.step(799).manifests).toEqual([]); // 999ms total
    expect(controller.step(1).manifests.map((m) => m.amount)).toEqual([20]); // 1000ms total
  });

  it('aggregates multiple swings from a large dtMs into one manifest and keeps remainder', () => {
    // Arrange
    const controller = createEnemyWaveController();
    loadEnemyWave(zoneId, [{ amount: 3, enemy: zombie }], {
      enemyWaveController: controller,
    });

    // Act
    const burst = controller.step(2500); // 2 swings (60 dmg), 500ms remainder
    const followUp = controller.step(500); // 1 swing (30 dmg)

    // Assert
    expect(burst.manifests).toHaveLength(1);
    expect(burst.manifests[0]?.amount).toBe(60);
    expect(followUp.manifests).toHaveLength(1);
    expect(followUp.manifests[0]?.amount).toBe(30);
  });

  it('ticks multiple groups in the same wave on their own attack timers', () => {
    // Arrange
    const controller = createEnemyWaveController();
    loadEnemyWave(
      zoneId,
      [
        { amount: 2, enemy: zombie }, // 20 dmg every 1000ms
        { amount: 3, enemy: skeleton }, // 45 dmg every 1200ms
      ],
      { enemyWaveController: controller },
    );

    // Act
    const at1000 = controller.step(1000);
    const at1200 = controller.step(200);
    const at2400 = controller.step(1200);
    const [zGroup, sGroup] = controller.getEnemyWaveStateSnapshot().currentWave!.groups;

    // Assert
    expect(at1000.manifests).toMatchObject([
      { from: { groupId: zGroup!.id }, amount: 20 },
    ]);
    expect(at1200.manifests).toMatchObject([
      { from: { groupId: sGroup!.id }, amount: 45 },
    ]);
    expect(at2400.manifests).toMatchObject([
      { from: { groupId: zGroup!.id }, amount: 20 },
      { from: { groupId: sGroup!.id }, amount: 45 },
    ]);
  });

  it('scales attack damage using updated activeAmount and skips dead groups', () => {
    // Arrange
    const controller = createEnemyWaveController();
    loadEnemyWave(
      zoneId,
      [
        { amount: 3, enemy: zombie }, // 30 hp
        { amount: 1, enemy: skeleton }, // 8 hp
      ],
      { enemyWaveController: controller },
    );
    controller.step(0);
    const [zGroup, sGroup] = controller.getEnemyWaveStateSnapshot().currentWave!.groups;

    // Act - reduce zombie to 2 active
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(zGroup!.id, 15),
    ]);
    const reducedResult = controller.step(1000);

    // Act - kill zombie completely while skeleton stays alive
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(zGroup!.id, 15),
    ]);
    const onlySkeletonResult = controller.step(200);

    // Assert
    expect(reducedResult.manifests).toMatchObject([
      { from: { groupId: zGroup!.id }, amount: 20 },
    ]);
    expect(onlySkeletonResult.manifests).toMatchObject([
      { from: { groupId: sGroup!.id }, amount: 15 },
    ]);
    expect(controller.getEnemyWaveStateSnapshot().currentWave).not.toBeNull();
  });

  it('omits manifests when baseDamage is 0 or negative', () => {
    // Arrange
    const controller = createEnemyWaveController();
    const harmless: Enemy = {
      accronym: 'HRM',
      baseDamage: 0,
      baseHp: 10,
      attackFrequencyMs: 500,
    };
    loadEnemyWave(zoneId, [{ amount: 2, enemy: harmless }], {
      enemyWaveController: controller,
    });

    // Act
    const result = controller.step(1000);

    // Assert
    expect(result).toEqual({ manifests: [] });
    expect(controller.getEnemyWaveStateSnapshot().currentWave).not.toBeNull();
  });

  it('clears a defeated wave on a gap tick before dequeuing the next wave on the following step', () => {
    // Arrange
    const controller = createEnemyWaveController();
    loadEnemyWave(zoneId, [{ amount: 1, enemy: zombie }], {
      enemyWaveController: controller,
    });
    loadEnemyWave(zoneId, [{ amount: 1, enemy: skeleton }], {
      enemyWaveController: controller,
    });
    controller.step(0);
    const wave1GroupId =
      controller.getEnemyWaveStateSnapshot().currentWave!.groups[0]!.id;

    // Act - defeat wave 1
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(wave1GroupId, 10),
    ]);
    expect(controller.getEnemyWaveStateSnapshot().currentWave).not.toBeNull();

    // Act - gap tick clears wave 1 without dequeuing wave 2
    const clearTick = controller.step(1200);
    const afterClear = controller.getEnemyWaveStateSnapshot();

    // Assert
    expect(clearTick).toEqual({ manifests: [] });
    expect(afterClear.currentWave).toBeNull();
    expect(afterClear.queue.size).toBe(1);

    // Act - next step dequeues wave 2 and ticks it with dtMs
    const nextWaveTick = controller.step(1200);
    const afterNextWave = controller.getEnemyWaveStateSnapshot();

    // Assert
    expect(afterNextWave.queue.size).toBe(0);
    expect(afterNextWave.currentWave?.groups[0]?.enemy).toBe(skeleton);
    expect(nextWaveTick.manifests).toMatchObject([{ amount: 15 }]);
  });

  it('immediately clears a dequeued wave whose groups all have activeAmount <= 0', () => {
    // Arrange
    const controller = createEnemyWaveController();
    controller
      .buildEnemyWave('empty-active')
      .group(createEnemyGroup('dead-g', 1, zombie, { hp: 0, activeAmount: 0 }))
      .enqueue();

    // Act
    const result = controller.step(1000);

    // Assert
    expect(result).toEqual({ manifests: [] });
    expect(controller.getEnemyWaveStateSnapshot().currentWave).toBeNull();
    expect(controller.getEnemyWaveStateSnapshot().queue.size).toBe(0);
  });
});

describe('EnemyWaveController - applyIncomingDamageToCurrentWave', () => {
  it('does not damage queued waves when there is no currentWave', () => {
    // Arrange
    const controller = createEnemyWaveController();
    loadEnemyWave(zoneId, [{ amount: 2, enemy: zombie }], {
      enemyWaveController: controller,
    });
    const queuedGroupId =
      controller.getEnemyWaveStateSnapshot().queue.nodes[0]!.data.groups[0]!.id;

    // Act
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(queuedGroupId, 20),
    ]);
    const queuedGroup =
      controller.getEnemyWaveStateSnapshot().queue.nodes[0]!.data.groups[0]!;

    // Assert
    expect(queuedGroup.state.hp).toBe(20);
    expect(queuedGroup.state.activeAmount).toBe(2);
  });

  it('ignores player-targeted, non-positive, unknown, and queued-wave manifests', () => {
    // Arrange
    const controller = createEnemyWaveController();
    loadEnemyWave(zoneId, [{ amount: 2, enemy: zombie }], {
      enemyWaveController: controller,
    });
    loadEnemyWave(zoneId, [{ amount: 2, enemy: skeleton }], {
      enemyWaveController: controller,
    });
    controller.step(0);
    const snapshot = controller.getEnemyWaveStateSnapshot();
    const wave = snapshot.currentWave!;
    const currentGroupId = wave.groups[0]!.id;
    const queuedGroupId = snapshot.queue.nodes[0]!.data.groups[0]!.id;

    // Act
    controller.applyIncomingDamageToCurrentWave([
      createPlayerDamageManifest(currentGroupId, wave.id, 10),
      createEnemyDamageManifest(currentGroupId, 0),
      createEnemyDamageManifest(currentGroupId, -5),
      createEnemyDamageManifest('does-not-exist', 100),
      createEnemyDamageManifest(queuedGroupId, 100),
    ]);
    const after = controller.getEnemyWaveStateSnapshot();

    // Assert
    expect(after.currentWave!.groups[0]!.state.hp).toBe(20);
    expect(after.currentWave!.groups[0]!.state.activeAmount).toBe(2);
    expect(after.queue.nodes[0]!.data.groups[0]!.state.hp).toBe(16);
    expect(after.queue.nodes[0]!.data.groups[0]!.state.activeAmount).toBe(2);
  });

  it('computes activeAmount with Math.ceil so wounded enemies stay active until killed', () => {
    // Arrange
    const controller = createEnemyWaveController();
    loadEnemyWave(zoneId, [{ amount: 3, enemy: zombie }], {
      enemyWaveController: controller,
    });
    controller.step(0);
    const groupId = controller.getEnemyWaveStateSnapshot().currentWave!.groups[0]!.id;

    // Act - 1 damage wounds one zombie (hp 30 -> 29, ceil(29/10) = 3)
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(groupId, 1),
    ]);
    const wounded =
      controller.getEnemyWaveStateSnapshot().currentWave!.groups[0]!.state;

    // Act - 9 more damage reaches exact boundary (hp 29 -> 20, ceil(20/10) = 2)
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(groupId, 9),
    ]);
    const exactKill =
      controller.getEnemyWaveStateSnapshot().currentWave!.groups[0]!.state;

    // Assert
    expect(wounded.hp).toBe(29);
    expect(wounded.activeAmount).toBe(3);
    expect(exactKill.hp).toBe(20);
    expect(exactKill.activeAmount).toBe(2);
  });

  it('accumulates multiple manifests targeting the same group in one call', () => {
    // Arrange
    const controller = createEnemyWaveController();
    loadEnemyWave(zoneId, [{ amount: 3, enemy: zombie }], {
      enemyWaveController: controller,
    });
    controller.step(0);
    const groupId = controller.getEnemyWaveStateSnapshot().currentWave!.groups[0]!.id;

    // Act - 6 + 7 = 13 total (hp 30 -> 17, ceil(17/10) = 2)
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(groupId, 6),
      createEnemyDamageManifest(groupId, 7),
    ]);
    const state = controller.getEnemyWaveStateSnapshot().currentWave!.groups[0]!.state;

    // Assert
    expect(state.hp).toBe(17);
    expect(state.activeAmount).toBe(2);
  });

  it('applies damage independently across multiple groups in the same call', () => {
    // Arrange
    const controller = createEnemyWaveController();
    loadEnemyWave(
      zoneId,
      [
        { amount: 2, enemy: zombie }, // 20 hp
        { amount: 2, enemy: skeleton }, // 16 hp
      ],
      { enemyWaveController: controller },
    );
    controller.step(0);
    const [zGroup, sGroup] = controller.getEnemyWaveStateSnapshot().currentWave!.groups;

    // Act
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(zGroup!.id, 12),
      createEnemyDamageManifest(sGroup!.id, 9),
    ]);
    const [afterZ, afterS] = controller.getEnemyWaveStateSnapshot().currentWave!.groups;

    // Assert
    expect(afterZ!.state.hp).toBe(8);
    expect(afterZ!.state.activeAmount).toBe(1);
    expect(afterS!.state.hp).toBe(7);
    expect(afterS!.state.activeAmount).toBe(1);
  });

  it('clamps hp and activeAmount at 0 on overkill damage without clearing currentWave immediately', () => {
    // Arrange
    const controller = createEnemyWaveController();
    loadEnemyWave(zoneId, [{ amount: 2, enemy: zombie }], {
      enemyWaveController: controller,
    });
    controller.step(0);
    const groupId = controller.getEnemyWaveStateSnapshot().currentWave!.groups[0]!.id;

    // Act
    controller.applyIncomingDamageToCurrentWave([
      createEnemyDamageManifest(groupId, 999),
    ]);
    const wave = controller.getEnemyWaveStateSnapshot().currentWave!;

    // Assert
    expect(wave.groups[0]!.state.hp).toBe(0);
    expect(wave.groups[0]!.state.activeAmount).toBe(0);
  });

  it('caps activeAmount at group.amount even if hp exceeds amount * baseHp', () => {
    // Arrange
    const controller = createEnemyWaveController();
    controller
      .buildEnemyWave('over-hp-wave')
      .group(createEnemyGroup('g1', 2, zombie, { hp: 30, maxHp: 30, activeAmount: 2 }))
      .enqueue();
    controller.step(0);

    // Act - hp 29 / baseHp 10 = ceil 3, capped at maxAmount 2
    controller.applyIncomingDamageToCurrentWave([createEnemyDamageManifest('g1', 1)]);
    const state = controller.getEnemyWaveStateSnapshot().currentWave!.groups[0]!.state;

    // Assert
    expect(state.hp).toBe(29);
    expect(state.activeAmount).toBe(2);
  });
});
