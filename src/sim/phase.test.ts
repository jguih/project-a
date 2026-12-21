import { describe, expect, it } from 'vitest';
import { createGamePhaseController, InvalidGamePhaseTransitionError } from './phase';

describe('RoundController', () => {
  it('transitions to combat state', () => {
    // Arrange
    const round = createGamePhaseController();

    // Act
    round.prepareCombat();
    round.beginCombat();
    const snapshot = round.getGamePhaseStateSnapshot();

    // Assert
    expect(snapshot.phase).toBe('in-combat');
  });

  it('throws when beggining combat before prepare', () => {
    // Arrange
    const round = createGamePhaseController();

    // Act
    const begin = () => round.beginCombat();

    // Assert
    expect(begin).toThrow(InvalidGamePhaseTransitionError);
    expect(round.getGamePhaseStateSnapshot().phase).toBe('upgrade');
  });

  it('transitions to upgrade state and is indempotent', () => {
    // Arrange
    const round = createGamePhaseController();

    // Act
    round.beginUpgrade();
    round.beginUpgrade();
    round.beginUpgrade();
    const snapshot = round.getGamePhaseStateSnapshot();

    // Assert
    expect(snapshot.phase).toBe('upgrade');
  });
});
