// src/sim/orchestration/currency-rewards.ts
import type { ZoneId } from '../areas/zone';
import type { EnemyWaveCombatEvent } from '../enemy-wave.types';
import type { EnemyId } from '../entity/enemy';
import type { CurrencyReward } from '../wallet.types';

const SHARDS_PER_KILL = {
  ZMB: 10,
  SKL: 12,
  ZBR: 200,
} as const satisfies Record<EnemyId, number>;

const GROUP_CLEAR_BONUS = 5;

const ZONE_REWARD_MULT = {
  zone1: 1,
  zone2: 1.5,
} as const satisfies Record<ZoneId, number>;

export function computeCurrencyRewards(
  events: EnemyWaveCombatEvent[],
): CurrencyReward[] {
  const rewards: CurrencyReward[] = [];

  for (const event of events) {
    const mult = ZONE_REWARD_MULT[event.zoneId];

    switch (event.kind) {
      case 'group-defeated': {
        rewards.push({
          amount: GROUP_CLEAR_BONUS * mult,
          currencyId: 'shards',
        });
        break;
      }
      case 'enemy-group-damaged': {
        if (event.unitsKilled <= 0) break;

        rewards.push({
          amount: SHARDS_PER_KILL[event.enemyId] * event.unitsKilled * mult,
          currencyId: 'shards',
        });
        break;
      }
    }
  }

  return rewards;
}
