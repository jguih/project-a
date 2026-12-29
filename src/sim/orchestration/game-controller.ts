import { ZONES } from '../areas/zone';
import {
  UPGRADE_UNLOCK_CONDITIONS,
  UPGRADES,
  type UpgradeId,
  type UpgradeTier,
} from '../upgrade.data';
import type { UpgradeController } from '../upgrade.types';
import type { WalletController } from '../wallet.types';
import type {
  GameController,
  GameControllerContext,
  GameControllerParams,
  GameControllerState,
  UpgradeShopSnapshot,
} from './game-controller.types';
import { loadEnemiesForAllZones } from './zone-enemies-loader';

type GetUpgradeShotSnapshotArgs = {
  upgradeController: UpgradeController;
  walletController: WalletController;
};

function createGameControllerState(): GameControllerState {
  return {
    unlockedUpgrades: new Set(),
  };
}

function resolveUnlocks({ state, enemyWaveController }: GameControllerContext) {
  for (const key of Object.keys(UPGRADES)) {
    const upgradeId = key as UpgradeId;
    const condition = UPGRADE_UNLOCK_CONDITIONS[upgradeId];

    switch (condition.kind) {
      case 'none': {
        state.unlockedUpgrades.add(upgradeId);
        break;
      }
      case 'zone-reached': {
        const maxZoneIdReached = enemyWaveController.getMaxZoneReached();
        const maxZoneReached = ZONES[maxZoneIdReached];
        const conditionZone = ZONES[condition.zoneId];
        if (conditionZone.order <= maxZoneReached.order) {
          state.unlockedUpgrades.add(upgradeId);
        }
        break;
      }
      default: {
        break;
      }
    }
  }
}

function getUpgradeShopSnapshot(ctx: GameControllerContext): UpgradeShopSnapshot {
  const { state, upgradeController, walletController } = ctx;
  const shop: UpgradeShopSnapshot = [];

  for (const id of Object.keys(UPGRADES) as UpgradeId[]) {
    const def = UPGRADES[id];

    if (!state.unlockedUpgrades.has(id)) continue;

    const tiers: UpgradeTier[] = Array.isArray(def.tiers) ? def.tiers : [def.tiers];
    const boughtTier = upgradeController.getBoughtTier(id);
    const nextTier = tiers.at(boughtTier + 1) ?? null;
    const maxTier = tiers.length - 1;

    if (nextTier === null) {
      shop.push({
        id,
        accronym: def.accronym,
        status: 'maxed',
        boughtTier,
        maxTier,
      });
      continue;
    }

    const affordable = walletController.canAfford(nextTier.price);
    shop.push({
      id,
      accronym: def.accronym,
      status: affordable ? 'affordable' : 'cant-afford',
      boughtTier,
      maxTier,
      price: { currencyId: nextTier.price.currencyId, amount: nextTier.price.amount },
      effect: {
        flat: nextTier.flat,
        mult: nextTier.mult,
      },
    });
  }

  resolveUnlocks(ctx);

  return shop;
}

function buyUpgrade(
  upgradeId: UpgradeId,
  { upgradeController }: GameControllerContext,
) {
  upgradeController.advanceTier(upgradeId);
}

export function createGameController(params: GameControllerParams): GameController {
  const { gameLoopController, playerController, enemyWaveController } = params;
  const state = createGameControllerState();
  const ctx: GameControllerContext = {
    state,
    ...params,
  };

  return {
    startSimulation() {
      resolveUnlocks(ctx);
      loadEnemiesForAllZones({ enemyWaveController });
      gameLoopController.start();
    },
    stopSimulation() {
      gameLoopController.stop();
    },
    dispatchPlayerAction(payload) {
      playerController.processPlayerAction(payload);
    },
    buyUpgrade: (upgradeId) => buyUpgrade(upgradeId, ctx),
    getUpgradeShotSnapshot: () => getUpgradeShopSnapshot(ctx),
  };
}
