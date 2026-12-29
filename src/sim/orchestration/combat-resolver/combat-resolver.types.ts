import type { ResolvedDamageManifest } from '../../common/damage-manifest.types';
import type {
  EnemyWaveCombatEffect,
  EnemyWaveCombatEvent,
} from '../../enemy-wave.types';
import type {
  PlayerCombatEvent,
  PlayerStateCombatEffect,
  PlayerStateSnapshot,
} from '../../player-controller.type';
import type { UpgradeStat } from '../../upgrade.data';
import type { TotalUpgradeStatModifiers } from '../../upgrade.types';
import type { VitalsCombatEffect, VitalsCombatEvent } from '../../vitals.types';

export type ResolvedManifestsBuckets = Readonly<{
  toVitals: ResolvedDamageManifest[];
  toEnemyWave: ResolvedDamageManifest[];
}>;

export type ManifestsResolverResult = ResolvedManifestsBuckets;

export type ResolveCombatEventsContext = Readonly<{
  playerState: PlayerStateSnapshot;
  getUpgradeStatModifier: (stat: UpgradeStat) => TotalUpgradeStatModifiers
}>;

export type ResolveDamageManifestsContext = ResolveCombatEventsContext;

export type EffectsBuckets = Readonly<{
  /** Used when dealing damage back to enemies requires the player to take damage first */
  toEnemyWaveDamage: ResolvedDamageManifest[];
  toEnemyWave: EnemyWaveCombatEffect[];
  toVitals: VitalsCombatEffect[];
  toPlayerState: PlayerStateCombatEffect[];
}>;

/**
 * The result of a processed {@link ResolvedDamageManifest}. Contains what changed afer the manifest was applied.
 *
 * @example For example, a combat event will be created whenever the player takes damage and it can be used to process 'on-damage' effects.
 */
export type CombatEvent = VitalsCombatEvent | EnemyWaveCombatEvent | PlayerCombatEvent;
