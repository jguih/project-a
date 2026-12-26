import type { DamageActor, ResolvedDamageManifest } from './damage-manifest.types';

export type VitalsCombatEvent =
  | Readonly<{
      kind: 'player-damaged';
      /** Ties back to the unique ResolvedDamageManifest */
      manifestId: string;
      /** Which enemy group landed the hit, or null for non-group damage */
      attacker: Readonly<DamageActor> | null;
      /** `Absolute` amount subtracted from shield */
      shieldDt: number;
      /** `Absolute` amount subtracted from hp */
      hpDt: number;
    }>
  | Readonly<{
      kind: 'player-defeated';
      manifestId: string;
      attacker: Readonly<DamageActor> | null;
    }>;

export type EnemyWaveCombatEvent =
  | Readonly<{
      kind: 'enemy-group-damaged';
      manifestId: string;
      waveId: string;
      groupId: string;
      hpDelta: number;
      overkill: number;
      unitsKilled: number;
    }>
  | Readonly<{
      kind: 'group-defeated';
      waveId: string;
      groupId: string;
    }>;

export type PlayerCombatEvent = Readonly<{ kind: 'shield-recovered' }>;

/**
 * The result of a processed {@link ResolvedDamageManifest}. Contains what changed afer the manifest was applied.
 *
 * @example For example, a combat event will be created whenever the player takes damage and it can be used to process 'on-damage' effects.
 */
export type CombatEvent = VitalsCombatEvent | EnemyWaveCombatEvent | PlayerCombatEvent;
