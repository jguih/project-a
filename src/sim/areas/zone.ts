import { ENEMY } from '../entity/enemy';
import type { Zone, ZoneId, ZoneRegistry } from './zone-region.types';

const ZONES = [
  {
    id: 'zone1',
    regionId: 'region1',
    enemies: [
      { amount: 4, enemy: ENEMY.ZMB },
      [
        { amount: 2, enemy: ENEMY.ZMB },
        { amount: 2, enemy: ENEMY.SKL },
      ],
      [
        { amount: 3, enemy: ENEMY.ZMB },
        { amount: 3, enemy: ENEMY.SKL },
      ],
      [{ amount: 5, enemy: ENEMY.SKL }],
      [{ amount: 6, enemy: ENEMY.ZMB }],
    ],
  },
] as const satisfies Array<Zone>;

const ZONES_MAP: Map<string, Zone> = new Map(ZONES.map((zone) => [zone.id, zone]));

export const zoneRegistry: ZoneRegistry = {
  getZone(zoneId) {
    return ZONES_MAP.get(zoneId) ?? null;
  },
};

export class ZoneNotFoundError extends Error {
  constructor(zoneId: ZoneId, ctx?: object) {
    super(`Zone ${zoneId} not found. ${ctx ? JSON.stringify(ctx) : ''}`);
    this.name = 'ZoneNotFoundError';
  }
}
