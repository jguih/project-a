import { ENEMY } from './entity/enemy';
import type { RegionMeta, ZoneMeta } from './zone-region.types';

export const REGION = {
  region1: {
    enemies: [
      { amount: 10, enemy: ENEMY.ZMB },
      { amount: 10, enemy: ENEMY.ZMB },
      { amount: 10, enemy: ENEMY.ZMB },
    ],
  },
} as const satisfies Record<string, RegionMeta>;

export type RegionId = keyof typeof REGION;

export const ZONE = {
  zone1: {
    regionId: 'region1',
    name: 'Zone 1',
  },
} as const satisfies Record<string, ZoneMeta>;

export type ZoneId = keyof typeof ZONE;
