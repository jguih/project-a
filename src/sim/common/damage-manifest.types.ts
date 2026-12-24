import type { EnemyGroupId, EnemyWaveId } from '../enemy-wave.types';

export type DamageActor =
  { side: 'player' } | { side: 'enemy'; groupId: EnemyGroupId; waveId: EnemyWaveId };

export type DamageManifest = Readonly<{
  from: DamageActor;
  to: DamageActor;
  kind: 'attack' | 'thorns' | 'click' | 'proc';
  amount: number;
  tags?: string[];
}>;

export type ResolvedDamageManifestId = string;

export type ResolvedDamageManifest = Readonly<
  Omit<DamageManifest, 'amount'> & {
    id: ResolvedDamageManifestId;
    resolvedAmount: number;
  }
>;
