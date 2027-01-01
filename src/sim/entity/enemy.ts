/**
 * Base combat definition for an enemy archetype that pressures the player over time.
 */
export type Enemy = Readonly<{
  /** Short identifier used in UI, logs, and debug overlays. */
  accronym: 'ZMB' | 'SKL';
  /** Starting health points for each individual enemy in a group. */
  baseHp: number;
  /** Damage dealt per attack before modifiers or resistances. */
  baseDamage: number;
  /** Interval between attacks in milliseconds. */
  attackFrequencyMs: number;
}>;

export const ENEMY = {
  ZMB: {
    accronym: 'ZMB',
    baseHp: 40,
    baseDamage: 5,
    attackFrequencyMs: 1000,
  },
  SKL: {
    accronym: 'SKL',
    baseHp: 40,
    baseDamage: 6,
    attackFrequencyMs: 750,
  },
} as const satisfies Record<Enemy['accronym'], Enemy>;

export type EnemyId = keyof typeof ENEMY;
