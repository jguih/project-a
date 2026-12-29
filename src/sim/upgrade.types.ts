import type { UpgradeId, UpgradeTier } from './upgrade.data';

type TierIndex = number;

export type UpgradeState = {
  bought: Record<UpgradeId, TierIndex>;
};

export type UpgradeController = {
  advanceTier: (upgradeId: UpgradeId) => UpgradeTier;
  getNextTier: (upgradeId: UpgradeId) => UpgradeTier;
  getBoughtTier: (upgradeId: UpgradeId) => number;
};
