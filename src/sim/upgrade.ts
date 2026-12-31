import {
  UPGRADES,
  type UpgradeId,
  type UpgradeStat,
  type UpgradeTier,
} from './upgrade.data';
import type {
  TotalUpgradeStatModifiers,
  UpgradeController,
  UpgradeState,
} from './upgrade.types';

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
  const upgradeTiers = UPGRADES[upgradeId].tiers;
  const maxTierIndex = upgradeTiers.length - 1;
  const tentativeNextTierIndex = state.bought[upgradeId] + 1;
  const nextTierIndex = Math.min(maxTierIndex, tentativeNextTierIndex);

  state.bought[upgradeId] = nextTierIndex;
  return upgradeTiers[nextTierIndex];
}

function getModifiers(
  stat: UpgradeStat,
  state: UpgradeState,
): TotalUpgradeStatModifiers {
  let flat: number = 0;
  let mult: number = 1;

  for (const [_key, upgrade] of Object.entries(UPGRADES)) {
    const upgradeId = _key as UpgradeId;

    if (upgrade.stat !== stat) continue;

    const boughtTierIndex = getBoughtTier(upgradeId, state);
    if (boughtTierIndex < 0) continue;

    const upgradeTiers: UpgradeTier[] = UPGRADES[upgradeId].tiers;
    const boughtTier = upgradeTiers[boughtTierIndex];

    flat += boughtTier.flat ?? 0;
    mult *= boughtTier.mult ?? 1;
  }

  return { flat, mult };
}

function getNextTier(upgradeId: UpgradeId, state: UpgradeState): UpgradeTier | null {
  const upgradeTiers = UPGRADES[upgradeId].tiers;
  const bought = getBoughtTier(upgradeId, state);
  const next = Math.min(bought + 1, upgradeTiers.length - 1);

  return upgradeTiers.at(next) ?? null;
}

export function createUpgradeController(): UpgradeController {
  const state = createUpgradeControllerState();

  return {
    advanceTier: (upgradeId) => advanceTier(upgradeId, state),
    getNextTier: (upgradeId) => getNextTier(upgradeId, state),
    getBoughtTier: (upgradeId) => getBoughtTier(upgradeId, state),
    getModifiers: (stat) => getModifiers(stat, state),
  };
}
