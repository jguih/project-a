import type { ResolvedDamageManifest } from './damage-manifest.types';

export type VitalsCombatEffect = Readonly<{ kind: 'reset' }>;

export type PlayerStateCombatEffect =
  | Readonly<{ kind: 'drain-reflect-charge'; amount: number }>
  | Readonly<{ kind: 'break-shield' }>;

export type EnemyWaveCombatEffect =
  | Readonly<{ kind: 'pause' }>
  | Readonly<{ kind: 'resume' }>
  | Readonly<{ kind: 'thorns'; resolvedManifest: ResolvedDamageManifest }>;

export type ReactionBuckets = Readonly<{
  toEnemyWave: EnemyWaveCombatEffect[];
  toVitals: VitalsCombatEffect[];
  toPlayerState: PlayerStateCombatEffect[];
}>;
