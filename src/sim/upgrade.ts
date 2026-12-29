import { UPGRADES, type UpgradeId, type UpgradeTier } from './upgrade.data';
import type { UpgradeController, UpgradeState } from './upgrade.types';

function createUpgradeControllerState(): UpgradeState {
  const bought = {} as UpgradeState['bought'];

  for (const key of Object.keys(UPGRADES)) {
    bought[key as UpgradeId] = -1;
  }

  return {
    bought,
  };
}

function getBoughtTier(upgradeId: UpgradeId, state: UpgradeState): number {
  return state.bought[upgradeId];
}

function advanceTier(upgradeId: UpgradeId, state: UpgradeState): UpgradeTier {
  const maxTierIndex = UPGRADES[upgradeId].tiers.length - 1;
  const tentativeNextTierIndex = state.bought[upgradeId] + 1;
  const nextTierIndex = Math.min(maxTierIndex, tentativeNextTierIndex);

  state.bought[upgradeId] = nextTierIndex;
  return UPGRADES[upgradeId].tiers[nextTierIndex];
}

export function createUpgradeController(): UpgradeController {
  const state = createUpgradeControllerState();

  return {
    advanceTier: (upgradeId) => advanceTier(upgradeId, state),
    getNextTier: () => {
      throw new Error('Not Implemented');
    },
    getBoughtTier: (upgradeId) => getBoughtTier(upgradeId, state),
  };
}
