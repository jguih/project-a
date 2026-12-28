import { UPGRADES, type UpgradeId, type UpgradeTier } from '../upgrade.data';
import type { UpgradeController } from '../upgrade.types';
import type { WalletController } from '../wallet.types';
import type {
  GameController,
  GameControllerParams,
  UpgradeShopSnapshot,
} from './game-controller.types';
import { loadEnemiesForAllZones } from './zone-enemies-loader';

function normalizeTiers(tiers: UpgradeTier[] | UpgradeTier): readonly UpgradeTier[] {
  return Array.isArray(tiers) ? tiers : [tiers];
}

type GetUpgradeShotSnapshotArgs = {
  upgradeController: UpgradeController;
  walletController: WalletController;
  unlocked: Set<UpgradeId>;
};

function getUpgradeShopSnapshot({
  upgradeController,
  walletController,
  unlocked,
}: GetUpgradeShotSnapshotArgs): UpgradeShopSnapshot {
  const shop: UpgradeShopSnapshot = [];

  for (const id of Object.keys(UPGRADES) as UpgradeId[]) {
    const def = UPGRADES[id];

    if (!unlocked.has(id)) continue;

    const tiers = normalizeTiers(def.tiers);
    const boughtTier = upgradeController.getBoughtTier(id);
    const nextTier = tiers.at(boughtTier + 1) ?? null;

    if (nextTier === null) {
      shop.push({
        id,
        stat: def.stat,
        status: 'maxed',
        boughtTier,
        maxTier: tiers.length,
      });
      continue;
    }

    const affordable = walletController.canAfford(nextTier.price);
    shop.push({
      id,
      stat: def.stat,
      status: affordable ? 'affordable' : 'cant-afford',
      boughtTier,
      maxTier: tiers.length,
      price: { currencyId: nextTier.price.currencyId, amount: nextTier.price.amount },
      effect: {
        flat: nextTier.flat,
        mult: nextTier.mult,
      },
    });
  }

  return shop;
}

export function createGameController({
  gameLoopController,
  playerController,
  enemyWaveController,
  walletController,
  upgradeController,
}: GameControllerParams): GameController {
  const unlockedUpgrades = new Set<UpgradeId>();

  return {
    startSimulation() {
      loadEnemiesForAllZones({ enemyWaveController });
      gameLoopController.start();
    },
    stopSimulation() {
      gameLoopController.stop();
    },
    dispatchPlayerAction(payload) {
      playerController.processPlayerAction(payload);
    },
    buyUpgrade: () => {
      throw new Error('Not Implemented');
    },
    getUpgradeShotSnapshot: () =>
      getUpgradeShopSnapshot({
        walletController,
        upgradeController,
        unlocked: unlockedUpgrades,
      }),
  };
}
