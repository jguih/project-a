import type { EnemyGroup } from './enemy-wave.types';
import type { RegionId } from './zone-region.meta';

export type ZoneMeta = {
  regionId: RegionId;
  enemies: Array<EnemyGroup | Array<EnemyGroup>>;
};

export type RegionMeta = { name: string };
