import type { ZoneId } from '../areas/zone-region.types';
import type { PlayerActionPayload } from '../common/player-input.types';
import type { EnemyWaveController } from '../enemy-wave.types';
import type { GameLoopController } from '../loop.types';
import type { GamePhaseController } from '../phase.types';
import type { PlayerController } from '../player-controller.type';
import type { VitalsController } from '../vitals.types';

export type NotifyGameStateChangeFn = () => void;

export type GameControllerParams = {
  vitalsController: VitalsController;
  gameLoopController: GameLoopController;
  enemyWaveController: EnemyWaveController;
  gamePhaseController: GamePhaseController;
  playerController: PlayerController;
  notifyGameStateChange: NotifyGameStateChangeFn;
};

export interface GameController {
  prepareCombat(zoneId: ZoneId): void;
  beginCombat(): void;
  dispatchPlayerAction(payload: PlayerActionPayload): void;
}
