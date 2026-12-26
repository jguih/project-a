import type { ResolvedDamageManifest } from './damage-manifest.types';

export type VitalsCombatEffect = Readonly<{ kind: 'reset' }>;

export type PlayerStateCombatEffect =
  | Readonly<{ kind: 'drain-reflect-charge'; amount: number }>
  | Readonly<{ kind: 'break-shield' }>;

export type ReactionBuckets = Readonly<{
  toEnemy: ResolvedDamageManifest[];
  toVitals: VitalsCombatEffect[];
  toPlayerState: PlayerStateCombatEffect[];
}>;
