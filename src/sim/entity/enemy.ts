import type { Enemy } from '../enemy-wave.types';

const createEnemy = (
  args: Omit<Enemy, 'attackTimerMs'> & Partial<Pick<Enemy, 'attackTimerMs'>>,
): Enemy => {
  return {
    ...args,
    attackTimerMs: args.attackTimerMs ?? 0,
  };
};

export const ENEMY = {
  ZMB: createEnemy({
    accronym: 'ZMB',
    baseHp: 60,
    baseDamage: 8,
    attackFrequencyMs: 1000,
  }),
  SKL: createEnemy({
    accronym: 'SKL',
    baseHp: 50,
    baseDamage: 6,
    attackFrequencyMs: 1000,
    attackTimerMs: 0,
  }),
} as const satisfies Record<Enemy['accronym'], Enemy>;
