import { describe, expect, it } from 'vitest';
import { createGamePhaseController, InvalidGamePhaseTransitionError } from './phase';

describe('RoundController', () => {
  it('transitions to combat state', () => {
    // Arrange
    const phase = createGamePhaseController();

    // Act
    phase.prepareCombat();
    phase.beginCombat();

    // Assert
    expect(phase.isCombatActive()).toBe(true);
  });

  it('throws when beggining combat before prepare', () => {
    // Arrange
    const phase = createGamePhaseController();

    // Act
    const begin = () => phase.beginCombat();

    // Assert
    expect(begin).toThrow(InvalidGamePhaseTransitionError);
    expect(phase.getGamePhaseStateSnapshot().phase.current).toBe('upgrade');
  });

  it('transitions to upgrade state and is indempotent', () => {
    // Arrange
    const phase = createGamePhaseController();

    // Act
    phase.beginUpgrade();
    phase.beginUpgrade();
    phase.beginUpgrade();
    const snapshot = phase.getGamePhaseStateSnapshot();

    // Assert
    expect(snapshot.phase.current).toBe('upgrade');
  });

  it('transition to victory when player is alive with no enemies left', () => {
    // Arrange
    const phase = createGamePhaseController();

    // Act
    phase.prepareCombat();
    phase.beginCombat();
    const snapshot = phase.evaluateStateTransition({
      isPlayerAlive: true,
      enemiesLeftInQueue: 0,
    });

    // Assert
    expect(
      snapshot.phase.current === 'in-combat' &&
        snapshot.phase.combatSubphase === 'victory',
    ).toBe(true);
  });

  it.each([{ enemiesLeftInQueue: 0 }, { enemiesLeftInQueue: 10 }])(
    'transition to defeat when player is not alive (enemiesLeftInQueue=$enemiesLeftInQueue)',
    ({ enemiesLeftInQueue }) => {
      // Arrange
      const phase = createGamePhaseController();

      // Act
      phase.prepareCombat();
      phase.beginCombat();
      const snapshot = phase.evaluateStateTransition({
        isPlayerAlive: false,
        enemiesLeftInQueue,
      });

      // Assert
      expect(snapshot.phase).toEqual({
        current: 'in-combat',
        combatSubphase: 'defeat',
      });
    },
  );

  it('state transition returns a fresh snapshot', () => {
    // Arrange
    const phase = createGamePhaseController();

    // Act
    phase.prepareCombat();
    phase.beginCombat();
    const evaluateSnapshot = phase.evaluateStateTransition({
      isPlayerAlive: false,
      enemiesLeftInQueue: 10,
    });
    const snapshot = phase.getGamePhaseStateSnapshot();

    // Assert
    expect(Object.isFrozen(evaluateSnapshot)).toBe(true);
    expect(Object.isFrozen(snapshot)).toBe(true);
    expect(evaluateSnapshot).toEqual(snapshot);
  });

  it('state transition return the same outcome if conditions havent changed', () => {
    // Arrange
    const phase = createGamePhaseController();
    const isPlayerAlive = false;
    const enemiesLeftInQueue = 10;

    // Act
    phase.prepareCombat();
    phase.beginCombat();
    const evaluateSnapshot = phase.evaluateStateTransition({
      isPlayerAlive,
      enemiesLeftInQueue,
    });
    Array.from({ length: 10 }, () => {
      phase.evaluateStateTransition({
        isPlayerAlive,
        enemiesLeftInQueue,
      });
    });
    const snapshot = phase.getGamePhaseStateSnapshot();

    // Assert
    expect(Object.isFrozen(evaluateSnapshot)).toBe(true);
    expect(Object.isFrozen(snapshot)).toBe(true);
    expect(evaluateSnapshot).toEqual(snapshot);
  });
});
