import type { DamageActor } from './damage-manifest.types';

export type VitalsCombatEvent = Readonly<{
  kind: 'player-damaged';
  /** Ties back to the unique ResolvedDamageManifest */
  manifestId: string;
  /** Which enemy group landed the hit, or null for non-group damage */
  attacker: Readonly<DamageActor> | null;
  /** `Absolute` amount subtracted from shield */
  shieldDt: number;
  /** `Absolute` amount subtracted from hp */
  hpDt: number;
}>;

export type PlayerCombatEvent = Readonly<{
  kind: 'enemy-damaged';
}>;

export type CombatEvent = VitalsCombatEvent | PlayerCombatEvent;
