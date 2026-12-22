type DamageActor = { side: 'player' } | { side: 'enemy' };

export type DamageManifest = Readonly<{
  from: DamageActor;
  to: DamageActor;
  kind: 'attack' | 'thorns' | 'click' | 'proc';
  amount: number;
  tags?: string[];
}>;

export type ResolvedDamageManifest = Readonly<
  Omit<DamageManifest, 'amount'> & { resolvedAmount: number }
>;
