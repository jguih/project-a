import type { EnemyGroup } from './enemy-wave.types';
import type { RegionId } from './zone-region.meta';
export type RegionMeta = {
  enemies: Array<EnemyGroup>;
};

export type ZoneMeta = { regionId: RegionId; name: string };
