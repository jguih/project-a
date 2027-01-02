import { describe, expect, it } from 'vitest';
import type { DamageManifest } from '../../common/damage-manifest.types';
import type { PlayerStateSnapshot } from '../../player-controller.type';
import { buildTestPlayerAttributesGetter } from '../../test/player-attributes';
import type { VitalsCombatEvent } from '../../vitals.types';
import { resolveCombatEvents, resolveDamageManifests } from './combat-resolver';
import type { ResolveCombatEventsContext } from './combat-resolver.types';

const buildPlayerState = (
  overrides?: Partial<PlayerStateSnapshot>,
): PlayerStateSnapshot => {
  return {
    brokenStateTimerMs: 0,
    fullReflectTimerMs: 0,
    reflectCharge: { value: 0, maxValue: 25, lastMaxValueDt: 0, lastValueDt: 0 },
    shieldState: 'whole',
    ...overrides,
  };
};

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
    const resolved = resolveDamageManifests([manifest], {
      playerState: buildPlayerState(),
      playerAttributes: buildTestPlayerAttributesGetter()(),
    });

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
      playerState: buildPlayerState({
        reflectCharge: {
          value: 25,
          maxValue: 100,
          lastValueDt: 0,
          lastMaxValueDt: 0,
        },
        shieldState: 'whole',
      }),
      playerAttributes: buildTestPlayerAttributesGetter()(),
    };

    // Act
    const reactions = resolveCombatEvents([event], context);

    // Assert
    expect(reactions.toVitals).toHaveLength(0);
    expect(reactions.toPlayerState).toEqual([
      { kind: 'drain-reflect-charge', amount: 1 },
    ]);
    expect(reactions.toEnemyWaveDamage).toEqual([
      {
        id: expect.any(String),
        from: { side: 'player' },
        to: event.attacker,
        kind: 'thorns',
        resolvedAmount: expect.any(Number),
      },
    ]);
    expect(reactions.toEnemyWave).toHaveLength(0);
  });
});
