import type { UpgradeId, UpgradeStat, UpgradeTier } from './upgrade.data';

export type UpgradeState = {
  bought: Record<UpgradeId, { stat: UpgradeStat; tier: UpgradeTier }>;
};

export type UpgradeController = {
  commitTier: (upgradeId: UpgradeId) => UpgradeTier;
  getNextTier: (upgradeId: UpgradeId) => UpgradeTier;
  getBoughtTier: (upgradeId: UpgradeId) => number;
};
