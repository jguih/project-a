import { describe, expect, it } from 'vitest';
import type { ResolvedDamageManifest } from './common/damage-manifest.types';
import { createVitalsController } from './vitals';
import type { InitVitalsState } from './vitals.types';

let resolvedManifestSeq = 0;
function createPlayerDamageManifest(
  groupId: string,
  waveId: string,
  resolvedAmount: number,
): ResolvedDamageManifest {
  return {
    id: `dmg:${resolvedManifestSeq++}`,
    from: { side: 'enemy', groupId, waveId },
    to: { side: 'player' },
    amount: resolvedAmount,
    resolvedAmount,
    kind: 'attack',
  } as ResolvedDamageManifest;
}

const defaultInitVitalsState: InitVitalsState = {
  shield: {
    value: 100,
    maxValue: 100,
  },
  hp: {
    value: 50,
    maxValue: 50,
  },
} as const;

describe('VitalsController - Shield & Hp', () => {
  it('absorbs damage with shield first and spills overflow into hp', () => {
    // Arrange
    const vitals = createVitalsController({
      initialState: {
        shield: {
          value: 40,
          maxValue: 100,
        },
        hp: {
          value: 100,
          maxValue: 100,
        },
      },
    });

    // Act
    vitals.applyIncomingDamage([createPlayerDamageManifest('gp1', 'wv1', 65)]);

    // Assert
    const snapshot = vitals.getVitalsStateSnapshot();
    expect(snapshot.shield).toBe(0);
    expect(snapshot.hp).toBe(75);
  });

  /** ˋamountˋ has to be <= 0 */
  it.each([{ amount: 0 }, { amount: -10 }, { amount: -999 }])(
    'dont absorb damage if given amount is $amount',
    ({ amount }) => {
      // Arrange
      const vitals = createVitalsController({
        initialState: {
          shield: {
            value: 50,
            maxValue: 100,
          },
          hp: {
            value: 100,
            maxValue: 100,
          },
        },
      });

      // Act
      const beforeSnapshot = vitals.getVitalsStateSnapshot();
      vitals.applyIncomingDamage([createPlayerDamageManifest('gp1', 'wv1', amount)]);
      const afterSnapshot = vitals.getVitalsStateSnapshot();

      // Assert
      expect(beforeSnapshot).toEqual(afterSnapshot);
    },
  );

  it('heals', () => {
    // Arrange
    const vitals = createVitalsController({
      initialState: {
        hp: {
          value: 60,
          maxValue: 100,
        },
        shield: {
          value: 100,
          maxValue: 100,
        },
      },
    });

    // Act
    vitals.heal(50);

    // Assert
    expect(vitals.getVitalsStateSnapshot().hp).toBe(100);
  });

  it.each([{ amount: -50 }, { amount: 0 }])(
    'ignore $amount when healing',
    ({ amount }) => {
      // Arrange
      const vitals = createVitalsController({
        initialState: {
          hp: {
            value: 60,
            maxValue: 100,
          },
          shield: {
            value: 100,
            maxValue: 100,
          },
        },
      });

      // Act
      vitals.heal(amount);

      // Assert
      expect(vitals.getVitalsStateSnapshot().hp).toBe(60);
    },
  );

  it('recovers shield', () => {
    // Arrange
    const vitals = createVitalsController({
      initialState: {
        shield: {
          value: 60,
          maxValue: 100,
        },
        hp: {
          value: 100,
          maxValue: 100,
        },
      },
    });

    // Act
    vitals.recoverShield(50);

    // Assert
    expect(vitals.getVitalsStateSnapshot().shield).toBe(100);
  });

  it.each([{ amount: -50 }, { amount: 0 }])(
    'ignore $amount when recovering shield',
    ({ amount }) => {
      // Arrange
      const vitals = createVitalsController({
        initialState: {
          shield: {
            value: 60,
            maxValue: 100,
          },
          hp: {
            value: 100,
            maxValue: 100,
          },
        },
      });

      // Act
      vitals.recoverShield(amount);

      // Assert
      expect(vitals.getVitalsStateSnapshot().shield).toBe(60);
    },
  );
});

describe('VitalsController - Damage Events', () => {
  it('records two damage events when shield is destroyed with overflow on the same damage instance', () => {
    // Arrange
    const vitals = createVitalsController({
      initialState: defaultInitVitalsState,
    });

    // Act
    vitals.applyIncomingDamage([createPlayerDamageManifest('gp1', 'wv1', 110)]);

    // Assert
    const snapshot = vitals.getVitalsStateSnapshot();
    expect(snapshot.shield).toBe(0);
    expect(snapshot.hp).toBe(40);
    expect(snapshot.recentDamageEvents.size).toBe(2);
    expect(snapshot.recentDamageEvents.nodes[0]!.data.resolvedAmount).toBe(-100);
    expect(snapshot.recentDamageEvents.nodes[0]!.data.target).toBe('shield');
    expect(snapshot.recentDamageEvents.nodes[1]!.data.resolvedAmount).toBe(-10);
    expect(snapshot.recentDamageEvents.nodes[1]!.data.target).toBe('hp');
  });
});

describe('VitalsController - Damage Combat Events', () => {
  it('returns damage combat events on apply incoming damage with absolute deltas', () => {
    // Arrange
    const vitals = createVitalsController({
      initialState: defaultInitVitalsState,
    });

    // Act
    const events = vitals.applyIncomingDamage([
      createPlayerDamageManifest('gp1', 'wv1', 20),
      createPlayerDamageManifest('gp1', 'wv1', 20),
      createPlayerDamageManifest('gp1', 'wv1', 70),
    ]);

    // Assert
    expect(events).toHaveLength(3);
    expect(events.at(0)?.shieldDt).toBe(20);
    expect(events.at(0)?.hpDt).toBe(0);
    expect(events.at(1)?.shieldDt).toBe(20);
    expect(events.at(1)?.hpDt).toBe(0);
    expect(events.at(2)?.shieldDt).toBe(60);
    expect(events.at(2)?.hpDt).toBe(10);
  });

  it('returns no damage combat events on apply incoming damage with empty manifests array', () => {
    // Arrange
    const vitals = createVitalsController({
      initialState: defaultInitVitalsState,
    });

    // Act
    const events = vitals.applyIncomingDamage([]);

    // Assert
    expect(events).toHaveLength(0);
  });
});
