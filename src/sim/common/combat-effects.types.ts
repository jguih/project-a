import type { ResolvedDamageManifest } from './damage-manifest.types';

export type VitalsCombatEffect =
  | Readonly<{ kind: 'restore-shield'; amount: number }>
  | Readonly<{ kind: 'restore-hp'; amount: number }>;

export type PlayerStateCombatEffect =
  | Readonly<{ kind: 'drain-reflect-charge'; amount: number }>
  | Readonly<{ kind: 'add-reflect-charge'; amount: number }>
  | Readonly<{ kind: 'reset-reflect-charge' }>;

export type ReactionBuckets = Readonly<{
  toEnemy: ResolvedDamageManifest[];
  toVitals: VitalsCombatEffect[];
  toPlayerState: PlayerStateCombatEffect[];
}>;
