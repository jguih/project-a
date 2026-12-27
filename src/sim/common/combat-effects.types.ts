import type { ResolvedDamageManifest } from './damage-manifest.types';

export type VitalsCombatEffect = Readonly<{ kind: 'reset' }>;

export type PlayerStateCombatEffect =
  | Readonly<{ kind: 'drain-reflect-charge'; amount: number }>
  | Readonly<{ kind: 'break-shield' }>;

export type EnemyWaveCombatEffect =
  | Readonly<{ kind: 'pause' }>
  | Readonly<{ kind: 'resume' }>
  | Readonly<{ kind: 'thorns'; resolvedManifest: ResolvedDamageManifest }>
  | Readonly<{ kind: 'retreat-waves'; count: number }>;

export type EffectsBuckets = Readonly<{
  toEnemyWave: EnemyWaveCombatEffect[];
  toVitals: VitalsCombatEffect[];
  toPlayerState: PlayerStateCombatEffect[];
}>;
