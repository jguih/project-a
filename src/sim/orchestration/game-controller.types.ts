import type { PlayerActionPayload } from '../common/player-input.types';
import type { GameLoopController } from '../loop.types';
import type { PlayerController } from '../player-controller.type';

export type NotifyGameStateChangeFn = () => void;

export type GameControllerParams = {
  gameLoopController: GameLoopController;
  playerController: PlayerController;
  notifyGameStateChange: NotifyGameStateChangeFn;
};

export interface GameController {
  startSimulation(): void;
  stopSimulation(): void;
  dispatchPlayerAction(payload: PlayerActionPayload): void;
}
