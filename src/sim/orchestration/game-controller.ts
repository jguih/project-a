import type { GameController, GameControllerParams } from './game-controller.types';
import { loadEnemiesForAllZones } from './zone-enemies-loader';

export function createGameController({
  gameLoopController,
  playerController,
  enemyWaveController,
}: GameControllerParams): GameController {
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
  };
}
