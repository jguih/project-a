import { zoneRegistry } from '../areas/zone';
import type { GameController, GameControllerParams } from './game-controller.types';
import { loadZoneEnemies } from './zone-enemies-loader';

export function createGameController({
  gameLoopController,
  playerController,
  enemyWaveController,
}: GameControllerParams): GameController {
  return {
    startSimulation() {
      // TODO: remove - zones should be loaded automatically
      loadZoneEnemies('zone1', { enemyWaveController, zoneRegistry });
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
