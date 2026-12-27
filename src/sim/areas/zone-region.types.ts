import type { EnemyGroupDefinition } from '../enemy-wave.types';

export type ZoneId = string;
export type Zone = {
  id: ZoneId;
  name: string;
  regionId: RegionId;
  enemies: Array<EnemyGroupDefinition | Array<EnemyGroupDefinition>>;
};
export type ZoneRegistry = {
  getZone(zoneId: ZoneId): Zone | null;
};

export type RegionId = string;
export type Region = { id: RegionId; name: string };
