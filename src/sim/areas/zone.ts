import type { EnemyGroupDefinition } from '../enemy-wave.types';
import { ENEMY } from '../entity/enemy';

type ZoneMeta = {
  name: string;
  enemies: Array<EnemyGroupDefinition | Array<EnemyGroupDefinition>>;
};

export const ZONES = {
  zone1: {
    name: 'Zone 1',
    enemies: [
      [{ amount: 2, enemy: ENEMY.ZMB }],
      [{ amount: 3, enemy: ENEMY.ZMB }],
      [{ amount: 1, enemy: ENEMY.SKL }],
      [
        { amount: 2, enemy: ENEMY.ZMB },
        { amount: 1, enemy: ENEMY.SKL },
      ],
      [
        { amount: 2, enemy: ENEMY.ZMB },
        { amount: 2, enemy: ENEMY.SKL },
      ],
    ],
  },
  zone2: {
    name: 'Zone 2',
    enemies: [
      [
        { amount: 4, enemy: ENEMY.ZMB },
        { amount: 2, enemy: ENEMY.SKL },
      ],
      [
        { amount: 2, enemy: ENEMY.ZMB },
        { amount: 3, enemy: ENEMY.SKL },
      ],
      [
        { amount: 6, enemy: ENEMY.ZMB },
        { amount: 2, enemy: ENEMY.SKL },
      ],
      [{ amount: 4, enemy: ENEMY.SKL }],
      [
        { amount: 4, enemy: ENEMY.ZMB },
        { amount: 4, enemy: ENEMY.SKL },
      ],
      [
        { amount: 5, enemy: ENEMY.ZMB },
        { amount: 5, enemy: ENEMY.SKL },
      ],
    ],
  },
} as const satisfies Record<string, ZoneMeta>;

export type ZoneId = keyof typeof ZONES;
