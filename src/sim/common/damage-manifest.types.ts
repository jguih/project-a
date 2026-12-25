import type { EnemyGroupId, EnemyWaveId } from '../enemy-wave.types';

export type DamageActor =
  { side: 'player' } | { side: 'enemy'; groupId: EnemyGroupId; waveId: EnemyWaveId };

/**
 * A draft of a {@link ResolvedDamageManifest} containing the intent from an actor to do damage to some other actor.
 */
export type DamageManifest = Readonly<{
  from: DamageActor;
  to: DamageActor;
  kind: 'attack' | 'thorns' | 'click' | 'proc';
  amount: number;
  tags?: string[];
}>;

export type ResolvedDamageManifestId = string;

/**
 * A resolved {@link DamageManifest} with the `final`, resolved intent. All damage scaling rules and other applicable rules are applied on this manifest.
 */
export type ResolvedDamageManifest = Readonly<
  Omit<DamageManifest, 'amount'> & {
    id: ResolvedDamageManifestId;
    resolvedAmount: number;
  }
>;
