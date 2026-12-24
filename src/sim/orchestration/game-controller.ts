import { zoneRegistry } from '../areas/zone';
import type { GameController, GameControllerParams } from './game-controller.types';
import { loadZoneEnemies } from './zone-enemies-loader';

export function createGameController({
  enemyWaveController,
  gameLoopController,
  gamePhaseController,
  notifyGameStateChange,
  playerController,
  vitalsController,
}: GameControllerParams): GameController {
  return {
    prepareCombat(zoneId) {
      gamePhaseController.prepareCombat();
      vitalsController.reset();
      playerController.reset();
      loadZoneEnemies(zoneId, { enemyWaveController, zoneRegistry });
      notifyGameStateChange();
    },

    beginCombat() {
      gamePhaseController.beginCombat();
      notifyGameStateChange();
      gameLoopController.start();
    },

    dispatchPlayerAction(payload) {
      playerController.processPlayerAction(payload);
    },
  };
}
