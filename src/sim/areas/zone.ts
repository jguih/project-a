import type { EnemyGroup } from '../enemy-wave.types';
import { ENEMY } from '../entity/enemy';
import type { Zone } from './zone-region.types';

function createEnemyGroup(
  args: Omit<EnemyGroup, 'attackTimerMs' | 'activeAmount'>,
): EnemyGroup {
  return {
    ...args,
    attackTimerMs: 0,
    activeAmount: args.amount,
  };
}

export const ZONE = {
  zone1: {
    regionId: 'region1',
    enemies: [
      createEnemyGroup({ amount: 20, enemy: ENEMY.ZMB }),
      [
        createEnemyGroup({ amount: 10, enemy: ENEMY.ZMB }),
        createEnemyGroup({ amount: 5, enemy: ENEMY.SKL }),
      ],
      [
        createEnemyGroup({ amount: 15, enemy: ENEMY.ZMB }),
        createEnemyGroup({ amount: 10, enemy: ENEMY.SKL }),
      ],
    ],
  },
} as const satisfies Record<string, Zone>;

export type ZoneId = keyof typeof ZONE;
