import type { CurrencyId } from './common/currency';
import type { UnlockCondition } from './common/unlock-condition';

export type UpgradeStat = 'maxShield' | 'thorns' | 'passiveShieldCargeGain';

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
      { price: { currencyId: 'shards', amount: 10 }, flat: 100 },
      { price: { currencyId: 'shards', amount: 55 }, flat: 200 },
      { price: { currencyId: 'shards', amount: 140 }, flat: 350 },
      { price: { currencyId: 'shards', amount: 310 }, flat: 600 },
      { price: { currencyId: 'shards', amount: 630 }, flat: 1000 },
    ],
  },
  thorns: {
    name: 'Thorns',
    accronym: 'THN',
    stat: 'thorns',
    tiers: [
      { price: { currencyId: 'shards', amount: 5 }, mult: 1.15, flat: 1 },
      { price: { currencyId: 'shards', amount: 30 }, mult: 1.25, flat: 2 },
      { price: { currencyId: 'shards', amount: 95 }, mult: 1.4, flat: 3 },
      { price: { currencyId: 'shards', amount: 210 }, mult: 1.6, flat: 4 },
      { price: { currencyId: 'shards', amount: 420 }, mult: 1.8, flat: 6 },
    ],
  },
  passiveShieldCharge: {
    name: 'Passive Shield Charge Gain',
    accronym: 'PSC',
    stat: 'passiveShieldCargeGain',
    tiers: [
      { price: { currencyId: 'shards', amount: 520 }, flat: 0.5 },
      { price: { currencyId: 'shards', amount: 728 }, flat: 1 },
      { price: { currencyId: 'shards', amount: 1165 }, flat: 1.5 },
      { price: { currencyId: 'shards', amount: 1864 }, flat: 2 },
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
  passiveShieldCharge: {
    kind: 'none',
  },
} as const satisfies Record<UpgradeId, UnlockCondition>;
