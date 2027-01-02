import { describe, expect, it } from 'vitest';
import { createPlayerController } from './player-controller';
import { buildTestPlayerAttributesGetter } from './test/player-attributes';

describe('PlayerController - Process Player Action', () => {
  it('increases thorns threshold on click shield action', () => {
    // Arrange
    const getPlayerAttributes = buildTestPlayerAttributesGetter();
    const player = createPlayerController({ getPlayerAttributes });

    // Act
    const before = player.getPlayerStateSnapshot();
    player.processPlayerAction({ action: 'click-on-shield' });
    player.step(100);
    const after = player.getPlayerStateSnapshot();

    // Assert
    expect(before.reflectCharge.value).toBe(0);
    expect(after.reflectCharge.value).toBeGreaterThan(0);
  });
});
