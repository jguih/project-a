import { ZONES } from '../areas/zone';
import {
  UPGRADE_UNLOCK_CONDITIONS,
  UPGRADES,
  type UpgradeId,
  type UpgradeTier,
} from '../upgrade.data';
import type { MaxVitalsMode, MaxVitalsUpdate } from '../vitals.types';
import type {
  GameController,
  GameControllerContext,
  GameControllerParams,
  GameControllerState,
  UpgradeShopSnapshot,
} from './game-controller.types';
import { loadEnemiesForAllZones } from './zone-enemies-loader';

function createGameControllerState(): GameControllerState {
  return {
    unlockedUpgrades: new Set(),
  };
}

function evaluateUnlocks({ state, enemyWaveController }: GameControllerContext) {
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
        ...(nextTier.flat !== undefined ? { flat: nextTier.flat } : {}),
        ...(nextTier.mult !== undefined ? { mult: nextTier.mult } : {}),
      },
    });
  }

  evaluateUnlocks(ctx);

  return shop;
}

function syncVitalsFromUpgrades(
  mode: MaxVitalsMode,
  { vitalsController, getPlayerAttributes }: GameControllerContext,
): void {
  const playerAttributes = getPlayerAttributes();
  const newMaxVitals: MaxVitalsUpdate = {
    maxHp: playerAttributes.maxHealth,
    maxShield: playerAttributes.maxShield,
  };
  vitalsController.setMaxVitals(newMaxVitals, mode);
}

function buyUpgrade(upgradeId: UpgradeId, ctx: GameControllerContext) {
  const { upgradeController, walletController, notifyGameStateChange, state } = ctx;

  if (!state.unlockedUpgrades.has(upgradeId)) {
    return { ok: false, reason: 'locked' };
  }

  const nextTier = upgradeController.getNextTier(upgradeId);
  if (nextTier === null) {
    return { ok: false, reason: 'maxed' };
  }

  const paid = walletController.remove(
    nextTier.price.currencyId,
    nextTier.price.amount,
  );
  if (!paid) {
    return { ok: false, reason: 'insufficient-funds' };
  }

  upgradeController.advanceTier(upgradeId);

  if (UPGRADES[upgradeId].stat === 'maxShield') {
    syncVitalsFromUpgrades('grant-delta', ctx);
  }

  evaluateUnlocks(ctx);
  notifyGameStateChange();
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
      evaluateUnlocks(ctx);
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
