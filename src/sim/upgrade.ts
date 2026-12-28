import type { CurrencyId } from './common/currency';
import type { UnlockCondition } from './common/unlock-condition';

type UpgradeDefinitionTier = {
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
  stat: 'maxShield' | 'thorns';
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
  tiers: UpgradeDefinitionTier | UpgradeDefinitionTier[];
};

export const UPGRADES = {
  hardenedShield: {
    stat: 'maxShield',
    tiers: [{ price: { currencyId: 'shards', amount: 15 }, flat: 20 }],
  },
  thorns: {
    stat: 'thorns',
    tiers: [{ price: { currencyId: 'shards', amount: 25 }, mult: 1.15 }],
  },
} as const satisfies Record<string, UpgradeDefinition>;

export type UpgradeId = keyof typeof UPGRADES;

export const UPGRADE_UNLOCK_CONDITIONS = {
  hardenedShield: {
    kind: 'zone-reached',
    zoneId: 'zone2',
  },
  thorns: {
    kind: 'none',
  },
} as const satisfies Record<UpgradeId, UnlockCondition>;
