import type { CurrencyId } from '../common/currency';
import type { PlayerActionPayload } from '../common/player-input.types';
import type { EnemyWaveController } from '../enemy-wave.types';
import type { GameLoopController } from '../loop.types';
import type { PlayerController } from '../player-controller.type';
import type { UpgradeId, UpgradeStat } from '../upgrade.data';
import type { UpgradeController } from '../upgrade.types';
import type { WalletController } from '../wallet.types';

export type UpgradeShopSnapshot = Array<
  | Readonly<{
      id: UpgradeId;
      stat: UpgradeStat;
      status: 'cant-afford' | 'affordable';
      boughtTier: number;
      maxTier: number;
      price: Readonly<{ currencyId: CurrencyId; amount: number }>;
      effect: Readonly<{ flat?: number; mult?: number }>;
    }>
  | Readonly<{
      id: UpgradeId;
      stat: UpgradeStat;
      status: 'maxed';
      boughtTier: number;
      maxTier: number;
    }>
>;

export type NotifyGameStateChangeFn = () => void;

export type GameControllerState = {
  unlockedUpgrades: Set<UpgradeId>;
};

export type GameControllerParams = {
  gameLoopController: GameLoopController;
  playerController: PlayerController;
  enemyWaveController: EnemyWaveController;
  upgradeController: UpgradeController;
  walletController: WalletController;
  notifyGameStateChange: NotifyGameStateChangeFn;
};

export type GameControllerContext = GameControllerParams & {
  state: GameControllerState;
};

export interface GameController {
  startSimulation(): void;
  stopSimulation(): void;
  dispatchPlayerAction(payload: PlayerActionPayload): void;

  buyUpgrade(upgradeId: UpgradeId): void;
  getUpgradeShotSnapshot(): UpgradeShopSnapshot;
}
