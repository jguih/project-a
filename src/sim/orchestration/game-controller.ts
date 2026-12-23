import { zoneRegistry } from '../areas/zone';
import type { GameController, GameControllerParams } from './game-controller.types';
import { loadZoneEnemies } from './zone-enemies-loader';

export function createGameController({
  gamePhaseController,
  vitalsController,
  enemyWaveController,
  gameLoopController,
  notifyGameStateChange,
}: GameControllerParams): GameController {
  return {
    prepareCombat(zoneId) {
      gamePhaseController.prepareCombat();
      vitalsController.reset();
      loadZoneEnemies(zoneId, { enemyWaveController, zoneRegistry });
      notifyGameStateChange();
    },
    beginCombat() {
      gamePhaseController.beginCombat();
      notifyGameStateChange();

      gameLoopController.start();
    },
  };
}
