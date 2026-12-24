import { describe, expect, it } from 'vitest';
import { createPlayerController } from './player-controller';

describe('PlayerController - Process Player Action', () => {
  it('increases thorns threshold on click shield action', () => {
    // Arrange
    const player = createPlayerController();

    // Act
    const before = player.getPlayerStateSnapshot();
    player.processPlayerAction({ action: 'click-on-shield' });
    player.step(100);
    const after = player.getPlayerStateSnapshot();

    // Assert
    expect(before.shieldThornsThreshold.value).toBe(0);
    expect(after.shieldThornsThreshold.value).toBeGreaterThan(0);
  });
});

describe('PlayerController - State Snapshot', () => {
  it('returns the same snapshot address if internal state didnt change', () => {
    // Arrange
    const player = createPlayerController();

    // Act
    const first = player.getPlayerStateSnapshot();
    player.step(100);
    player.step(116);
    const second = player.getPlayerStateSnapshot();

    // Assert
    expect(first).toBe(second);
  });
});
