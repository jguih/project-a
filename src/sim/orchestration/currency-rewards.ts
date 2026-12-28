import type { EnemyWaveCombatEvent } from '../enemy-wave.types';
import type { CurrencyReward } from '../wallet.types';

export function computeCurrencyRewards(
  events: EnemyWaveCombatEvent[],
): CurrencyReward[] {
  const rewards: CurrencyReward[] = [];

  for (const event of events) {
    switch (event.kind) {
      case 'group-defeated': {
        rewards.push({
          amount: 15,
          currencyId: 'shards',
        });
        break;
      }
      case 'enemy-group-damaged': {
        if (event.unitsKilled <= 0) break;

        rewards.push({
          amount: 5 * event.unitsKilled,
          currencyId: 'shards',
        });
      }
    }
  }

  return rewards;
}
