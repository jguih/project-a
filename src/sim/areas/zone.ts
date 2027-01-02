import type { EnemyGroupDefinition } from '../enemy-wave.types';
import { ENEMY } from '../entity/enemy';

type ZoneDefinition = {
  order: number;
  name: string;
  enemies: Array<EnemyGroupDefinition | Array<EnemyGroupDefinition>>;
};

export const ZONES = {
  zone1: {
    order: 0,
    name: 'Zone 1',
    enemies: [
      [{ amount: 1, enemy: ENEMY.ZMB }],
      [{ amount: 2, enemy: ENEMY.ZMB }],
      [
        { amount: 1, enemy: ENEMY.ZMB },
        { amount: 1, enemy: ENEMY.SKL },
      ],
      [
        { amount: 2, enemy: ENEMY.ZMB },
        { amount: 1, enemy: ENEMY.SKL },
      ],
      [
        { amount: 2, enemy: ENEMY.ZMB },
        { amount: 2, enemy: ENEMY.SKL },
      ],
      [
        { amount: 3, enemy: ENEMY.ZMB },
        { amount: 2, enemy: ENEMY.SKL },
      ],
      [
        { amount: 2, enemy: ENEMY.ZMB },
        { amount: 3, enemy: ENEMY.SKL },
      ],
      [
        { amount: 5, enemy: ENEMY.ZMB },
        { amount: 1, enemy: ENEMY.SKL },
      ],
      [
        { amount: 5, enemy: ENEMY.ZMB },
        { amount: 2, enemy: ENEMY.SKL },
      ],
      [
        { amount: 4, enemy: ENEMY.ZMB },
        { amount: 4, enemy: ENEMY.SKL },
      ],
      [{ amount: 1, enemy: ENEMY.ZBR }],
    ],
  },
  zone2: {
    order: 1,
    name: 'Zone 2',
    enemies: [
      [
        { amount: 6, enemy: ENEMY.ZMB },
        { amount: 6, enemy: ENEMY.SKL },
      ],
      [
        { amount: 8, enemy: ENEMY.ZMB },
        { amount: 6, enemy: ENEMY.SKL },
      ],
      [
        { amount: 8, enemy: ENEMY.ZMB },
        { amount: 8, enemy: ENEMY.SKL },
      ],
    ],
  },
} as const satisfies Record<string, ZoneDefinition>;

export type ZoneId = keyof typeof ZONES;
