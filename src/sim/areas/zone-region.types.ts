import type { EnemyGroup } from '../enemy-wave.types';
import type { RegionId } from './region';

export type Zone = {
  regionId: RegionId;
  enemies: Array<EnemyGroup | Array<EnemyGroup>>;
};

export type Region = { name: string };
