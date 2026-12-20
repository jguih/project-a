import type { GameLoopController } from './loop.types';
import type { GamePhaseController } from './phase.types';
import type { VitalsController } from './vitals.types';

export type GameControllerParams = {
  vitalsController: VitalsController;
  gameLoopController: GameLoopController;
  roundController: GamePhaseController;
};
