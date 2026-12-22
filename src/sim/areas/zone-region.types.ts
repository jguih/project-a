import type { EnemyGroupDefinition } from '../enemy-wave.types';
import type { RegionId } from './region';

export type Zone = {
  regionId: RegionId;
  enemies: Array<EnemyGroupDefinition | Array<EnemyGroupDefinition>>;
};

export type Region = { name: string };
