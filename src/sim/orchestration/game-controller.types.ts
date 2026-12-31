import type { CurrencyId } from '../common/currency';
import type { PlayerAttributesGetter } from '../common/player-attributes';
import type { PlayerActionPayload } from '../common/player-input.types';
import type { EnemyWaveController } from '../enemy-wave.types';
import type { GameLoopController } from '../loop.types';
import type { PlayerController } from '../player-controller.type';
import type { UpgradeId } from '../upgrade.data';
import type { UpgradeController } from '../upgrade.types';
import type { VitalsController } from '../vitals.types';
import type { WalletController } from '../wallet.types';

type UpgradeShopItemSnapshot = Readonly<{
  id: UpgradeId;
  accronym: string;
  boughtTier: number;
  maxTier: number;
}> &
  (
    | Readonly<{
        status: 'cant-afford' | 'affordable';
        price: Readonly<{ currencyId: CurrencyId; amount: number }>;
        effect: Readonly<{ flat?: number; mult?: number }>;
      }>
    | Readonly<{ status: 'maxed' }>
  );

export type UpgradeShopSnapshot = Array<UpgradeShopItemSnapshot>;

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
  vitalsController: VitalsController;
  getPlayerAttributes: PlayerAttributesGetter;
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
