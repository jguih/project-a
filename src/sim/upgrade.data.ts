import type { CurrencyId } from './common/currency';
import type { UnlockCondition } from './common/unlock-condition';

export type UpgradeStat = 'maxShield' | 'thorns';

export type UpgradeTier = {
  price: {
    currencyId: CurrencyId;
    amount: number;
  };
  /**
   * Flat value to add as a modifier. Should replace previous tiers values, not append to them.
   */
  flat?: number;
  /**
   * Multiplier value to add as a modifier. Should replace previous tiers values, not append to them.
   */
  mult?: number;
};

type UpgradeDefinition = {
  name: string;
  accronym: string;
  stat: UpgradeStat;
  /**
   * Upgrade's tier represented by the index of this array or 0 when a plain object
   *
   * @example
   * ```ts
   * upgrade.tiers[0] // first tier
   * upgrade.tiers[1] // second tier
   *
   * // if plain object
   * upgrade.tier // first and only tier
   * ```
   */
  tiers: UpgradeTier[];
};

export const UPGRADES = {
  hardenedShield: {
    name: 'Hardened Shield',
    accronym: 'HSH',
    stat: 'maxShield',
    tiers: [
      { price: { currencyId: 'shards', amount: 15 }, flat: 100 },
      { price: { currencyId: 'shards', amount: 50 }, flat: 200 },
      { price: { currencyId: 'shards', amount: 250 }, flat: 400 },
      { price: { currencyId: 'shards', amount: 500 }, flat: 1000 },
    ],
  },
  thorns: {
    name: 'Thorns',
    accronym: 'THN',
    stat: 'thorns',
    tiers: [
      { price: { currencyId: 'shards', amount: 25 }, mult: 1.15, flat: 1 },
      { price: { currencyId: 'shards', amount: 150 }, mult: 1.25, flat: 3 },
      { price: { currencyId: 'shards', amount: 250 }, mult: 1.5, flat: 5 },
      { price: { currencyId: 'shards', amount: 500 }, mult: 2, flat: 10 },
    ],
  },
} as const satisfies Record<string, UpgradeDefinition>;

export type UpgradeId = keyof typeof UPGRADES;

export const UPGRADE_UNLOCK_CONDITIONS = {
  hardenedShield: {
    kind: 'none',
  },
  thorns: {
    kind: 'none',
  },
} as const satisfies Record<UpgradeId, UnlockCondition>;
