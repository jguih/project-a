import type { Enemy } from '../enemy-wave.types';

export const ENEMY = {
  ZMB: {
    accronym: 'ZMB',
    baseHp: 60,
    baseDamage: 8,
    attackFrequencyMs: 1000,
  },
  SKL: {
    accronym: 'ZMB',
    baseHp: 50,
    baseDamage: 6,
    attackFrequencyMs: 1000,
  },
} as const satisfies Record<Enemy['accronym'], Enemy>;
