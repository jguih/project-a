import { type ZoneId } from '../zone-region.meta';
import type { GameController, GameControllerParams } from './game-controller.types';
import { loadZoneEnemies } from './load-zone-enemies';

function prepareCombat(
  zoneId: ZoneId,
  { vitalsController, gamePhaseController, enemyWaveController }: GameControllerParams,
): void {
  gamePhaseController.prepareCombat();
  vitalsController.reset();
  loadZoneEnemies(zoneId, { enemyWaveController });
}

export function createGameController(params: GameControllerParams): GameController {
  return {
    prepareCombat: (zoneId) => prepareCombat(zoneId, params),
  };
}
