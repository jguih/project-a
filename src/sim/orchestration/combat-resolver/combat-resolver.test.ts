import { describe, expect, it } from 'vitest';
import type { VitalsCombatEvent } from '../../common/combat-event.types';
import type { DamageManifest } from '../../common/damage-manifest.types';
import { resolveCombatEvents, resolveDamageManifests } from './combat-resolver';
import type { ResolveCombatEventsContext } from './combat-resolver.types';

describe('CombatResolver - Damage Manifests', () => {
  it('resolves an enemy manifest', () => {
    // Arrange
    const manifest: DamageManifest = {
      amount: 10,
      from: { side: 'enemy', groupId: 'gp1', waveId: 'wv1' },
      to: { side: 'player' },
      kind: 'attack',
    };

    // Act
    const resolved = resolveDamageManifests([manifest]);

    // Assert
    expect(resolved.toEnemyWave).toHaveLength(0);
    expect(resolved.toVitals).toHaveLength(1);
    expect(resolved.toVitals.at(0)?.resolvedAmount).toBe(manifest.amount);
  });

  it('generates a thorns manifest from a player-damaged event', () => {
    // Arrange
    const event: VitalsCombatEvent = {
      kind: 'player-damaged',
      manifestId: 'damage-manifest:0',
      attacker: { side: 'enemy', groupId: 'gp1', waveId: 'wv1' },
      shieldDt: 6,
      hpDt: 4,
    };
    const context: ResolveCombatEventsContext = {
      playerState: () => ({
        reflectCharge: {
          value: 25,
          maxValue: 100,
          lastValueDt: 0,
          lastMaxValueDt: 0,
        },
      }),
    };

    // Act
    const reactions = resolveCombatEvents([event], context);

    // Assert
    expect(reactions.toVitals).toHaveLength(0);
    expect(reactions.toPlayerState).toEqual([{ kind: 'drain-threshold', amount: 1 }]);
    expect(reactions.toEnemyWave).toHaveLength(1);
    expect(reactions.toEnemyWave.at(0)).toMatchObject({
      id: expect.any(String),
      from: { side: 'player' },
      to: event.attacker,
      kind: 'thorns',
      resolvedAmount: 3, // Math.ceil((6 + 4) * (25 / 100))
    });
  });
});
