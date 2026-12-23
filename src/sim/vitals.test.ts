import { describe, expect, it } from 'vitest';
import { createVitalsController } from './vitals';

describe('VitalsController', () => {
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
    vitals.applyIncomingDamage([
      {
        from: { side: 'enemy', groupId: 'gp1', waveId: 'wv1' },
        kind: 'attack',
        resolvedAmount: 65,
        to: { side: 'player' },
      },
    ]);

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
      vitals.applyIncomingDamage([
        {
          from: { side: 'enemy', groupId: 'gp1', waveId: 'wv1' },
          kind: 'attack',
          resolvedAmount: amount,
          to: { side: 'player' },
        },
      ]);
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
