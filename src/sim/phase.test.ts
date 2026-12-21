import { describe, expect, it } from 'vitest';
import { createGamePhaseController } from './phase';

describe('RoundController', () => {
  it('transitions to combat state and is indempotent', () => {
    // Arrange
    const round = createGamePhaseController();

    // Act
    round.beginCombat();
    round.beginCombat();
    round.beginCombat();
    const snapshot = round.getGamePhaseStateSnapshot();

    // Assert
    expect(snapshot.phase).toBe('combat');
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
