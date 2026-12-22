import { ENEMY } from '../entity/enemy';
import type { Zone, ZoneId, ZoneRegistry } from './zone-region.types';

const ZONES = [
  {
    id: 'zone1',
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
