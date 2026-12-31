import type { UpgradeId, UpgradeStat, UpgradeTier } from './upgrade.data';

type TierIndex = number;

export type UpgradeState = {
  bought: Record<UpgradeId, TierIndex>;
};

export type TotalUpgradeStatModifiers = {
  flat: number;
  mult: number;
};

export type UpgradeController = {
  advanceTier: (upgradeId: UpgradeId) => UpgradeTier;
  getNextTier: (upgradeId: UpgradeId) => UpgradeTier | null;
  getBoughtTier: (upgradeId: UpgradeId) => number;
  getModifiers: (stat: UpgradeStat) => TotalUpgradeStatModifiers;
};
