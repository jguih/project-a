import type { ZoneId } from './areas/zone-region.types';
import { createResourcePool } from './common/resource-pool';
import type { EnemyGroup, EnemyGroupDefinition } from './enemy-wave.types';

export function buildEnemyGroupFromDefinition(
  definition: EnemyGroupDefinition,
  zoneId: ZoneId,
  waveIndex: number,
  groupIndex: number,
): EnemyGroup {
  const hp = definition.enemy.baseHp * definition.amount;
  const maxHp = hp;

  return {
    ...definition,
    id: `z[${zoneId}]:wi[${waveIndex}]:gi[${groupIndex}]`,
    state: {
      activeAmount: definition.amount,
      attackTimerMs: 0,
      hp: createResourcePool({ init: { value: hp, maxValue: maxHp } }),
    },
  };
}
