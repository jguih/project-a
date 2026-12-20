import { ZONE, type ZoneId } from '../zone-region.meta';
import type { GameControllerParams } from './game.controller.types';

function prepareCombat(
  zoneId: ZoneId,
  { vitalsController, gamePhaseController, enemyWaveController }: GameControllerParams,
): void {
  const zoneRegion = ZONE[zoneId];
  gamePhaseController.prepareCombat();
  vitalsController.reset();
}

export function createGameController({
  gameLoopController: loop,
  vitalsController: vitals,
  enemyWaveController: enemyWave,
  gamePhaseController: gamePhase,
}: GameControllerParams) {}
