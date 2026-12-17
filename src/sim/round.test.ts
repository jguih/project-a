import { describe, expect, it } from 'vitest';
import { createRoundController } from './round';

describe('RoundController', () => {
  it('transitions to combat state and is indempotent', () => {
    // Arrange
    const round = createRoundController();

    // Act
    round.beginCombat();
    round.beginCombat();
    round.beginCombat();
    const snapshot = round.getSnapshot();

    // Assert
    expect(snapshot.phase).toBe('combat');
  });

  it('transitions to upgrade state and is indempotent', () => {
    // Arrange
    const round = createRoundController();

    // Act
    round.beginUpgrade();
    round.beginUpgrade();
    round.beginUpgrade();
    const snapshot = round.getSnapshot();

    // Assert
    expect(snapshot.phase).toBe('upgrade');
  });
});
