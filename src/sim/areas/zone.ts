import { ENEMY } from '../entity/enemy';
import type { Zone } from './zone-region.types';

export const ZONE = {
  zone1: {
    regionId: 'region1',
    enemies: [
      { amount: 20, enemy: ENEMY.ZMB },
      [
        { amount: 10, enemy: ENEMY.ZMB },
        { amount: 5, enemy: ENEMY.SKL },
      ],
      [
        { amount: 15, enemy: ENEMY.ZMB },
        { amount: 10, enemy: ENEMY.SKL },
      ],
    ],
  },
} as const satisfies Record<string, Zone>;

export type ZoneId = keyof typeof ZONE;
