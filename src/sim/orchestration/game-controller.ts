import type { GameController, GameControllerParams } from './game-controller.types';

export function createGameController({
  gameLoopController,
  playerController,
}: GameControllerParams): GameController {
  return {
    startSimulation() {
      gameLoopController.start();
    },
    stopSimulation() {
      gameLoopController.stop();
    },
    dispatchPlayerAction(payload) {
      playerController.processPlayerAction(payload);
    },
  };
}
