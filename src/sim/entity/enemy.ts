import type { Enemy } from '../enemy-wave.types';

export const ENEMY = {
  ZMB: {
    accronym: 'ZMB',
    baseHp: 60,
    baseDamage: 4,
    attackFrequencyMs: 1000,
  },
  SKL: {
    accronym: 'SKL',
    baseHp: 50,
    baseDamage: 2,
    attackFrequencyMs: 1000,
  },
} as const satisfies Record<Enemy['accronym'], Enemy>;
