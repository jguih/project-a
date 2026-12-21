import type { EnemyWaveController } from '../enemy-wave.types';
import type { GameLoopController } from '../loop.types';
import type { GamePhaseController } from '../phase.types';
import type { VitalsController } from '../vitals.types';
import type { ZoneId } from '../zone-region.meta';

export type GameControllerParams = {
  vitalsController: VitalsController;
  gameLoopController: GameLoopController;
  enemyWaveController: EnemyWaveController;
  gamePhaseController: GamePhaseController;
  notifyGameStateChange: () => void;
};

export interface GameController {
  prepareCombat(zoneId: ZoneId): void;
  beginCombat(): void;
}
