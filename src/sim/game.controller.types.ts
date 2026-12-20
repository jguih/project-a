import type { GameLoopController } from './loop.types';
import type { RoundController } from './round.types';
import type { VitalsController } from './vitals.types';

export type GameControllerParams = {
  vitalsController: VitalsController;
  gameLoopController: GameLoopController;
  roundController: RoundController;
};
