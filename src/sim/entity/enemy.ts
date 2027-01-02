/**
 * Base combat definition for an enemy archetype that pressures the player over time.
 */
export type Enemy = Readonly<{
  name: string;
  /** Short identifier used in UI, logs, and debug overlays. */
  accronym: 'ZMB' | 'SKL' | 'ZBR';
  /** Starting health points for each individual enemy in a group. */
  baseHp: number;
  /** Damage dealt per attack before modifiers or resistances. */
  baseDamage: number;
  /** Interval between attacks in milliseconds. */
  attackFrequencyMs: number;
  isBoss?: boolean;
}>;

export const ENEMY = {
  ZMB: {
    name: 'Zombie',
    accronym: 'ZMB',
    baseHp: 40,
    baseDamage: 5,
    attackFrequencyMs: 1000,
  },
  SKL: {
    name: 'Skeleton',
    accronym: 'SKL',
    baseHp: 40,
    baseDamage: 6,
    attackFrequencyMs: 750,
  },
  ZBR: {
    name: 'Zombie Bear',
    accronym: 'ZBR',
    baseHp: 2100,
    baseDamage: 45,
    attackFrequencyMs: 1200,
    isBoss: true,
  },
} as const satisfies Record<Enemy['accronym'], Enemy>;

export type EnemyId = keyof typeof ENEMY;
