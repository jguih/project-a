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
    baseHp: 50,
    baseDamage: 2,
    attackFrequencyMs: 1000,
  },
  SKL: {
    accronym: 'SKL',
    baseHp: 25,
    baseDamage: 2,
    attackFrequencyMs: 1500,
  },
} as const satisfies Record<Enemy['accronym'], Enemy>;
