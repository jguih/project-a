import type { PlayerAttributes } from '../common/player-attributes';
import type { EnemyWaveStateSnapshot } from '../enemy-wave.types';
import type { GameLoopControllerParams } from '../loop.types';
import type { PlayerStateSnapshot } from '../player-controller.type';
import type { VitalsStateSnapshot } from '../vitals.types';
import type { WalletStateSnapshot } from '../wallet.types';
import type { GameController, UpgradeShopSnapshot } from './game-controller.types';

export type GameStateSnapshot = Readonly<{
  vitals: VitalsStateSnapshot;
  enemyWave: EnemyWaveStateSnapshot;
  player: PlayerStateSnapshot;
  wallet: WalletStateSnapshot;
  upgradeShop: UpgradeShopSnapshot;
  playerAttributes: PlayerAttributes;
}>;

export type GameStateSnapshotChangeListener = (snapshot: GameStateSnapshot) => void;

export type GameSessionParams = Pick<
  GameLoopControllerParams,
  'requestFrame' | 'cancelFrame'
>;

export interface GameSession extends Readonly<{
  gameController: GameController;
  getGameStateSnapshot(): GameStateSnapshot;
  subscribe(listener: GameStateSnapshotChangeListener): () => void;
}> {}
