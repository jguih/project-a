import { createEnemyWaveController } from '../enemy-wave';
import { createGameLoopController } from '../loop';
import { createGamePhaseController } from '../phase';
import { createVitalsController } from '../vitals';
import { createEventBus } from './event-bus';
import { createGameController } from './game-controller';
import type { GameController } from './game-controller.types';

export function composeGameController(): GameController {
  const eventBus = createEventBus();
  const vitalsController = createVitalsController();
  const enemyWaveController = createEnemyWaveController();
  const gameLoopController = createGameLoopController({
    requestFrame: requestAnimationFrame,
    cancelFrame: cancelAnimationFrame,
    eventBus,
  });
  const gamePhaseController = createGamePhaseController();
  const gameController = createGameController({
    vitalsController,
    enemyWaveController,
    gameLoopController,
    gamePhaseController,
  });

  return gameController;
}
