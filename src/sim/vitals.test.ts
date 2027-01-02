import { describe, expect, it } from 'vitest';
import type { ResolvedDamageManifest } from './common/damage-manifest.types';
import { buildTestPlayerAttributesGetter } from './test/player-attributes';
import { createVitalsController } from './vitals';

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

describe('VitalsController - Shield & Hp', () => {
  it('absorbs damage with shield first and spills overflow into hp', () => {
    // Arrange
    const getPlayerAttributes = buildTestPlayerAttributesGetter({
      maxShield: 100,
      maxHealth: 100,
    });
    const vitals = createVitalsController({
      getPlayerAttributes,
    });

    // Act
    vitals.applyIncomingDamage([createPlayerDamageManifest('gp1', 'wv1', 125)]);

    // Assert
    const snapshot = vitals.getVitalsStateSnapshot();
    expect(snapshot.shield).toBe(0);
    expect(snapshot.hp).toBe(75);
  });

  /** ˋamountˋ has to be < 0 */
  it.each([{ amount: -10 }, { amount: -999 }])(
    'dont absorb damage if given amount is $amount',
    ({ amount }) => {
      // Arrange
      const getPlayerAttributes = buildTestPlayerAttributesGetter({
        maxShield: 100,
        maxHealth: 100,
      });
      const vitals = createVitalsController({
        getPlayerAttributes,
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
    const getPlayerAttributes = buildTestPlayerAttributesGetter({
      maxShield: 100,
      maxHealth: 100,
    });
    const vitals = createVitalsController({
      getPlayerAttributes,
    });

    // Act
    vitals.applyIncomingDamage([createPlayerDamageManifest('gp1', 'wv1', 50)]);
    vitals.heal(50);

    // Assert
    expect(vitals.getVitalsStateSnapshot().hp).toBe(100);
  });

  it.each([{ amount: -50 }, { amount: 0 }])(
    'ignore $amount when healing',
    ({ amount }) => {
      // Arrange
      const getPlayerAttributes = buildTestPlayerAttributesGetter({
        maxShield: 100,
        maxHealth: 100,
      });
      const vitals = createVitalsController({
        getPlayerAttributes,
      });

      // Act
      vitals.applyIncomingDamage([createPlayerDamageManifest('gp1', 'wv1', 50)]);
      vitals.heal(amount);

      // Assert
      expect(vitals.getVitalsStateSnapshot().hp).toBe(50);
    },
  );

  it('recovers shield', () => {
    // Arrange
    const getPlayerAttributes = buildTestPlayerAttributesGetter({
      maxShield: 100,
      maxHealth: 100,
    });
    const vitals = createVitalsController({
      getPlayerAttributes,
    });

    // Act
    vitals.applyIncomingDamage([createPlayerDamageManifest('gp1', 'wv1', 150)]);
    vitals.recoverShield(50);

    // Assert
    expect(vitals.getVitalsStateSnapshot().shield).toBe(100);
  });

  it.each([{ amount: -50 }, { amount: 0 }])(
    'ignore $amount when recovering shield',
    ({ amount }) => {
      // Arrange
      const getPlayerAttributes = buildTestPlayerAttributesGetter({
        maxShield: 100,
        maxHealth: 100,
      });
      const vitals = createVitalsController({
        getPlayerAttributes,
      });

      // Act
      vitals.applyIncomingDamage([createPlayerDamageManifest('gp1', 'wv1', 150)]);
      vitals.recoverShield(amount);

      // Assert
      expect(vitals.getVitalsStateSnapshot().shield).toBe(50);
    },
  );
});

describe('VitalsController - Damage Events', () => {
  it('records two damage events when shield is destroyed with overflow on the same damage instance', () => {
    // Arrange
    const getPlayerAttributes = buildTestPlayerAttributesGetter({
      maxShield: 100,
      maxHealth: 100,
    });
    const vitals = createVitalsController({
      getPlayerAttributes,
    });

    // Act
    vitals.applyIncomingDamage([createPlayerDamageManifest('gp1', 'wv1', 110)]);

    // Assert
    const snapshot = vitals.getVitalsStateSnapshot();
    expect(snapshot.shield).toBe(0);
    expect(snapshot.hp).toBe(90);
    expect(snapshot.recentDamageEvents.size).toBe(2);
    expect(snapshot.recentDamageEvents.nodes[0]!.data.resolvedAmount).toBe(-100);
    expect(snapshot.recentDamageEvents.nodes[0]!.data.target).toBe('shield');
    expect(snapshot.recentDamageEvents.nodes[1]!.data.resolvedAmount).toBe(-10);
    expect(snapshot.recentDamageEvents.nodes[1]!.data.target).toBe('hp');
  });
});

describe('VitalsController - Damage Combat Events', () => {
  it('returns no damage combat events on apply incoming damage with empty manifests array', () => {
    // Arrange
    const getPlayerAttributes = buildTestPlayerAttributesGetter({
      maxShield: 100,
      maxHealth: 100,
    });
    const vitals = createVitalsController({
      getPlayerAttributes,
    });

    // Act
    const events = vitals.applyIncomingDamage([]);

    // Assert
    expect(events).toHaveLength(0);
  });
});
